// Interfaz del Pomodoro. La lógica de tiempo y ciclos está en timer.js.
(() => {
  const SETTINGS_KEY = 'pomodoro:settings';
  const STATS_KEY = 'pomodoro:stats';
  const TASK_KEY = 'pomodoro:task';

  const LABELS = {
    focus: { title: 'Enfoque', message: 'Tiempo de enfocarse.' },
    shortBreak: { title: 'Descanso', message: 'Toma un respiro rápido.' },
    longBreak: { title: 'Descanso largo', message: 'Desconecta y relájate un rato.' },
  };

  const $ = (id) => document.getElementById(id);
  const timeDisplay = $('time-display');
  const ring = $('ring-progress');
  const startBtn = $('start-btn');
  const statusMessage = $('status-message');
  const statsText = $('stats');
  const cycleEl = $('cycle');
  const taskInput = $('task-input');
  const dialog = $('settings-dialog');
  const form = $('settings-form');
  const tabBtns = document.querySelectorAll('.tab-btn');

  const RING_LENGTH = 2 * Math.PI * 45; // r del círculo en index.html
  ring.style.strokeDasharray = RING_LENGTH;

  // --- Persistencia (localStorage puede no estar disponible en modo privado) ---
  function load(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // La app sigue funcionando, solo sin guardar
    }
  }

  function loadStats() {
    const today = dayKey(new Date());
    const saved = load(STATS_KEY);
    return saved && saved.day === today ? saved : { day: today, completed: 0, focusMinutes: 0 };
  }

  // --- Estado ---
  let settings = sanitizeSettings(load(SETTINGS_KEY));
  let stats = loadStats();
  let mode = 'focus';
  let remaining = durationSeconds(mode, settings);
  let endTime = null; // null = pausado
  let tickId = null;

  // --- Sonido y notificaciones ---
  let audioCtx = null;

  // El AudioContext se crea con el primer clic: los navegadores bloquean el audio sin interacción
  function unlockAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  function playChime() {
    if (!settings.sound || !audioCtx) return;
    const now = audioCtx.currentTime;
    [880, 1046.5, 1318.5].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const start = now + i * 0.18;
      osc.type = 'sine';
      osc.frequency.value = freq;
      // Envolvente suave para evitar el "clic" al empezar y terminar
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.5);
    });
  }

  function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }

  function notify(text) {
    if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('Pomodoro', { body: text, tag: 'pomodoro' });
    }
  }

  // --- Render ---
  function render() {
    const total = durationSeconds(mode, settings);
    const time = formatTime(remaining);

    timeDisplay.textContent = time;
    ring.style.strokeDashoffset = RING_LENGTH * (1 - remaining / total);
    document.title = `${time} · ${LABELS[mode].title}`;
    document.body.dataset.mode = mode;

    tabBtns.forEach((btn) => btn.setAttribute('aria-selected', String(btn.dataset.mode === mode)));

    if (endTime) startBtn.textContent = 'Pausar';
    else startBtn.textContent = remaining < total ? 'Reanudar' : 'Iniciar';

    const inCycle = stats.completed % settings.longBreakEvery;
    // Tras completar el ciclo (descanso largo) se muestran todos los puntos llenos
    const done = inCycle === 0 && stats.completed > 0 && mode === 'longBreak' ? settings.longBreakEvery : inCycle;
    cycleEl.innerHTML = '';
    for (let i = 0; i < settings.longBreakEvery; i++) {
      const dot = document.createElement('span');
      if (i < done) dot.className = 'done';
      cycleEl.append(dot);
    }
    cycleEl.setAttribute('aria-label', `${done} de ${settings.longBreakEvery} pomodoros del ciclo`);

    const n = stats.completed;
    statsText.textContent = `Hoy: ${n} ${n === 1 ? 'pomodoro' : 'pomodoros'} · ${stats.focusMinutes} min de enfoque`;
  }

  // --- Control del temporizador ---
  function tick() {
    remaining = remainingSeconds(endTime, Date.now());
    render();
    if (remaining === 0) complete();
  }

  function start() {
    if (endTime) return;
    if (remaining === 0) remaining = durationSeconds(mode, settings);
    unlockAudio();
    requestNotificationPermission();
    endTime = Date.now() + remaining * 1000;
    tickId = setInterval(tick, 250);
    statusMessage.textContent = LABELS[mode].message;
    render();
  }

  function pause() {
    if (!endTime) return;
    remaining = remainingSeconds(endTime, Date.now());
    clearInterval(tickId);
    endTime = null;
    render();
  }

  function toggle() {
    if (endTime) pause();
    else start();
  }

  function switchMode(newMode) {
    pause();
    mode = newMode;
    remaining = durationSeconds(mode, settings);
    statusMessage.textContent = LABELS[mode].message;
    render();
  }

  function reset() {
    switchMode(mode);
  }

  function complete() {
    clearInterval(tickId);
    endTime = null;

    let message;
    if (mode === 'focus') {
      // Si cambió el día durante la sesión, las estadísticas empiezan de cero
      const today = dayKey(new Date());
      if (stats.day !== today) stats = { day: today, completed: 0, focusMinutes: 0 };
      stats.completed += 1;
      stats.focusMinutes += settings.focus;
      save(STATS_KEY, stats);
      message = '¡Pomodoro completado! Hora de descansar.';
    } else {
      message = '¡Descanso terminado! A por el siguiente.';
    }

    playChime();
    notify(message);
    switchMode(nextMode(mode, stats.completed, settings));
    statusMessage.textContent = message;
    if (settings.autoStart) start();
  }

  function skip() {
    // Saltar no cuenta como pomodoro completado
    switchMode(nextMode(mode, mode === 'focus' ? stats.completed + 1 : stats.completed, settings));
  }

  // --- Ajustes ---
  function openSettings() {
    for (const [key, value] of Object.entries(settings)) {
      const input = form.elements[key];
      if (input.type === 'checkbox') input.checked = value;
      else input.value = value;
    }
    dialog.showModal();
  }

  form.addEventListener('submit', () => {
    const data = new FormData(form);
    settings = sanitizeSettings({
      focus: data.get('focus'),
      shortBreak: data.get('shortBreak'),
      longBreak: data.get('longBreak'),
      longBreakEvery: data.get('longBreakEvery'),
      autoStart: data.has('autoStart'),
      sound: data.has('sound'),
    });
    save(SETTINGS_KEY, settings);
    // Si no está en marcha, aplica la nueva duración al instante
    if (!endTime) remaining = durationSeconds(mode, settings);
    render();
  });

  $('reset-stats-btn').addEventListener('click', () => {
    if (!confirm('¿Borrar las estadísticas de hoy?')) return;
    stats = { day: dayKey(new Date()), completed: 0, focusMinutes: 0 };
    save(STATS_KEY, stats);
    render();
  });

  // --- Eventos ---
  startBtn.addEventListener('click', toggle);
  $('reset-btn').addEventListener('click', reset);
  $('skip-btn').addEventListener('click', skip);
  $('settings-btn').addEventListener('click', openSettings);
  tabBtns.forEach((btn) => btn.addEventListener('click', () => switchMode(btn.dataset.mode)));

  taskInput.value = load(TASK_KEY) ?? '';
  taskInput.addEventListener('input', () => save(TASK_KEY, taskInput.value));

  document.addEventListener('keydown', (e) => {
    // No interferir al escribir, con el diálogo abierto ni con botones enfocados (Espacio ya los pulsa)
    if (dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, button, summary')) return;

    const key = e.key.toLowerCase();
    if (key === ' ') {
      e.preventDefault();
      toggle();
    } else if (key === 'r') {
      reset();
    } else if (key === 's') {
      skip();
    }
  });

  render();
})();

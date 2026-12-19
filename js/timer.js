// Lógica pura del temporizador (sin DOM). Se usa en el navegador como script
// clásico (funciona abriendo index.html con doble clic) y en Node para los tests.

const DEFAULT_SETTINGS = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
  longBreakEvery: 4,
  autoStart: false,
  sound: true,
};

const LIMITS = {
  focus: [1, 120],
  shortBreak: [1, 60],
  longBreak: [1, 60],
  longBreakEvery: [2, 10],
};

/** Combina ajustes guardados con los valores por defecto, descartando valores no válidos. */
function sanitizeSettings(raw) {
  const settings = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== 'object') return settings;
  for (const [key, [min, max]] of Object.entries(LIMITS)) {
    const n = Math.round(Number(raw[key]));
    if (Number.isFinite(n) && n >= min && n <= max) settings[key] = n;
  }
  for (const key of ['autoStart', 'sound']) {
    if (typeof raw[key] === 'boolean') settings[key] = raw[key];
  }
  return settings;
}

function durationSeconds(mode, settings) {
  return settings[mode] * 60;
}

/**
 * Modo que sigue al terminar `mode`. `completedFocus` es el total de
 * pomodoros completados contando el que acaba de terminar.
 */
function nextMode(mode, completedFocus, settings) {
  if (mode !== 'focus') return 'focus';
  return completedFocus % settings.longBreakEvery === 0 ? 'longBreak' : 'shortBreak';
}

/**
 * Segundos restantes calculados a partir de la hora de fin. Así el tiempo es exacto
 * aunque el navegador ralentice setInterval en pestañas en segundo plano.
 */
function remainingSeconds(endTime, now) {
  return Math.max(0, Math.ceil((endTime - now) / 1000));
}

function formatTime(totalSeconds) {
  const s = Math.max(0, totalSeconds);
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** Clave del día local (YYYY-MM-DD) para reiniciar las estadísticas cada día. */
function dayKey(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

if (typeof module !== 'undefined') {
  module.exports = { DEFAULT_SETTINGS, sanitizeSettings, durationSeconds, nextMode, remainingSeconds, formatTime, dayKey };
}

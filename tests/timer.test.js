const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  DEFAULT_SETTINGS, sanitizeSettings, durationSeconds, nextMode, remainingSeconds, formatTime, dayKey,
} = require('../js/timer.js');

test('ciclo: tras 4 pomodoros toca descanso largo', () => {
  const s = DEFAULT_SETTINGS;
  assert.equal(nextMode('focus', 1, s), 'shortBreak');
  assert.equal(nextMode('focus', 3, s), 'shortBreak');
  assert.equal(nextMode('focus', 4, s), 'longBreak');
  assert.equal(nextMode('focus', 8, s), 'longBreak');
  assert.equal(nextMode('shortBreak', 1, s), 'focus');
  assert.equal(nextMode('longBreak', 4, s), 'focus');
  assert.equal(nextMode('focus', 2, { ...s, longBreakEvery: 2 }), 'longBreak');
});

test('remainingSeconds nunca es negativo y redondea hacia arriba', () => {
  assert.equal(remainingSeconds(10_000, 0), 10);
  assert.equal(remainingSeconds(10_000, 9_001), 1);
  assert.equal(remainingSeconds(10_000, 10_000), 0);
  assert.equal(remainingSeconds(10_000, 99_999), 0);
});

test('formatTime', () => {
  assert.equal(formatTime(25 * 60), '25:00');
  assert.equal(formatTime(65), '01:05');
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(-3), '00:00');
  assert.equal(formatTime(120 * 60), '120:00');
});

test('sanitizeSettings descarta valores fuera de rango o de otro tipo', () => {
  assert.deepEqual(sanitizeSettings(null), DEFAULT_SETTINGS);
  const s = sanitizeSettings({ focus: '50', shortBreak: 0, longBreak: 999, longBreakEvery: 3, sound: false, autoStart: 'sí' });
  assert.equal(s.focus, 50);
  assert.equal(s.shortBreak, DEFAULT_SETTINGS.shortBreak);
  assert.equal(s.longBreak, DEFAULT_SETTINGS.longBreak);
  assert.equal(s.longBreakEvery, 3);
  assert.equal(s.sound, false);
  assert.equal(s.autoStart, false);
  assert.equal(durationSeconds('focus', s), 3000);
});

test('dayKey usa la fecha local', () => {
  assert.equal(dayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

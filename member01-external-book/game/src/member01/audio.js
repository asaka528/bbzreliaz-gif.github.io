/**
 * Member 01 — 独立试玩用的占位音效
 * 正式运行时 Sound 音量与音频资源由 07 负责，01 只在工具栏发出 toolbarAction('sound')。
 */

let context;
let enabled = false;

export function chime(notes) {
  if (!enabled || !context) return;
  notes.forEach((frequency, index) => {
    const start = context.currentTime + index * 0.095;
    const voice = context.createOscillator();
    const gain = context.createGain();
    voice.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.05, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
    voice.connect(gain).connect(context.destination);
    voice.start(start);
    voice.stop(start + 0.5);
  });
}

export function toggleSound() {
  context ??= new (window.AudioContext || window.webkitAudioContext)();
  context.resume();
  enabled = !enabled;
  if (enabled) chime([523, 784]);
  return enabled;
}

export function isSoundOn() {
  return enabled;
}

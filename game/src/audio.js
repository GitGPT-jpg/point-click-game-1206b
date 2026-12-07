// audio.js — tiny synthesised sound. One job: answer actions with a cue.
// No audio files: every sound is made with the Web Audio API at play time.

export function makeSoundBox() {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type, gainPeak, slideTo) {
    const ac = ensureContext();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + start + dur);
    gain.gain.setValueAtTime(0.0001, ac.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, ac.currentTime + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + dur + 0.05);
  }

  function noise(start, dur, gainPeak, filterFreq) {
    const ac = ensureContext();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterFreq;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(gainPeak, ac.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(ac.currentTime + start);
  }

  const cues = {
    step() { noise(0, 0.07, 0.05, 700); },
    pickup() { tone(660, 0, 0.14, "sine", 0.16); tone(880, 0.08, 0.2, "sine", 0.14); },
    page() { noise(0, 0.22, 0.1, 2400); },
    talk() { tone(220, 0, 0.12, "triangle", 0.1, 180); tone(196, 0.13, 0.14, "triangle", 0.09, 165); },
    pour() { noise(0, 0.7, 0.12, 1200); tone(320, 0.1, 0.5, "sine", 0.05, 210); },
    light() { noise(0, 0.16, 0.16, 3200); tone(520, 0.12, 0.5, "sine", 0.12, 780); tone(1040, 0.3, 0.6, "sine", 0.07); },
    door() { tone(140, 0, 0.7, "sawtooth", 0.06, 90); noise(0.15, 0.5, 0.08, 500); tone(784, 0.55, 0.7, "sine", 0.12); tone(1046, 0.7, 0.9, "sine", 0.1); },
    deny() { tone(180, 0, 0.16, "square", 0.05, 140); },
  };

  return {
    play(name) {
      if (!enabled) return;
      const cue = cues[name];
      if (cue) cue();
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    isEnabled() {
      return enabled;
    },
  };
}

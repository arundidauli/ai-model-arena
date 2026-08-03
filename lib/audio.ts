let audioCtx: AudioContext | null = null;

function ctx(): AudioContext {
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    audioCtx = new Ctor();
  }
  return audioCtx;
}

type ToneOptions = {
  type: OscillatorType;
  freqFrom: number;
  freqTo?: number;
  duration: number;
  gain?: number;
};

function tone({ type, freqFrom, freqTo, duration, gain = 0.3 }: ToneOptions) {
  const c = ctx();
  const osc = c.createOscillator();
  const vol = c.createGain();
  const t0 = c.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  if (freqTo) osc.frequency.exponentialRampToValueAtTime(freqTo, t0 + duration);
  vol.gain.setValueAtTime(gain, t0);
  vol.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.connect(vol).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export function playBeep(freq: number) {
  tone({ type: "sine", freqFrom: freq, duration: 0.2, gain: 0.2 });
}

export function playPunch(power: number) {
  tone({ type: "square", freqFrom: 140 + power * 1.2, freqTo: 40, duration: 0.16, gain: 0.35 });
}

export function playWhoosh() {
  const c = ctx();
  const bufferSize = c.sampleRate * 0.15;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = c.createBufferSource();
  noise.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1200;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.25, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.15);
  noise.connect(filter).connect(gain).connect(c.destination);
  noise.start();
}

export function playKO() {
  tone({ type: "sawtooth", freqFrom: 220, freqTo: 60, duration: 0.7, gain: 0.3 });
}

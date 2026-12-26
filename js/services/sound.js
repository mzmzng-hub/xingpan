// 轻柔环境声：用 Web Audio 合成雨声、海浪、风铃，不依赖任何音频文件。
// 全部为用户主动点击后播放，音量很低，随时可停止。

let ctx = null;
let current = null;
let activeNodes = [];
let intervals = [];

function ensureContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function makeNoiseBuffer(audioCtx) {
  const length = audioCtx.sampleRate * 3;
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  return buffer;
}

function track(node) {
  activeNodes.push(node);
  return node;
}

function stopAll() {
  intervals.forEach((id) => clearInterval(id));
  intervals = [];
  activeNodes.forEach((node) => {
    try {
      if (typeof node.stop === 'function') node.stop();
    } catch {
      // already stopped
    }
    try {
      node.disconnect();
    } catch {
      // ignore
    }
  });
  activeNodes = [];
}

export function stopAmbient() {
  stopAll();
  current = null;
}

export function getAmbient() {
  return current;
}

export const AMBIENT_SOUNDS = [
  { id: 'quiet', label: '安静', icon: 'leaf', desc: '什么声音也不放' },
  { id: 'rain', label: '雨声', icon: 'cloudRain', desc: '很轻的雨' },
  { id: 'waves', label: '海浪', icon: 'waves', desc: '慢慢起伏' },
  { id: 'chimes', label: '风铃', icon: 'music', desc: '偶尔响一下' },
];

export function playAmbient(type) {
  stopAll();
  if (type === 'quiet' || !type) {
    current = 'quiet';
    return true;
  }
  const audioCtx = ensureContext();
  if (!audioCtx) {
    current = null;
    return false;
  }

  const master = track(audioCtx.createGain());
  master.gain.value = 1;
  master.connect(audioCtx.destination);

  if (type === 'rain') {
    const source = track(audioCtx.createBufferSource());
    source.buffer = makeNoiseBuffer(audioCtx);
    source.loop = true;
    const filter = track(audioCtx.createBiquadFilter());
    filter.type = 'lowpass';
    filter.frequency.value = 1600;
    const gain = track(audioCtx.createGain());
    gain.gain.value = 0.045;
    source.connect(filter).connect(gain).connect(master);
    source.start();
    current = 'rain';
    return true;
  }

  if (type === 'waves') {
    const source = track(audioCtx.createBufferSource());
    source.buffer = makeNoiseBuffer(audioCtx);
    source.loop = true;
    const filter = track(audioCtx.createBiquadFilter());
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    const gain = track(audioCtx.createGain());
    gain.gain.value = 0.035;
    const lfo = track(audioCtx.createOscillator());
    lfo.type = 'sine';
    lfo.frequency.value = 0.11;
    const lfoGain = track(audioCtx.createGain());
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain).connect(gain.gain);
    source.connect(filter).connect(gain).connect(master);
    source.start();
    lfo.start();
    current = 'waves';
    return true;
  }

  if (type === 'chimes') {
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const playTone = () => {
      const osc = track(audioCtx.createOscillator());
      const gain = track(audioCtx.createGain());
      osc.type = 'sine';
      osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
      const now = audioCtx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      osc.connect(gain).connect(master);
      osc.start(now);
      osc.stop(now + 2.4);
      osc.onended = () => {
        activeNodes = activeNodes.filter((node) => node !== osc && node !== gain);
      };
    };
    playTone();
    intervals.push(setInterval(() => {
      if (Math.random() > 0.35) playTone();
    }, 1700));
    current = 'chimes';
    return true;
  }

  current = null;
  return false;
}

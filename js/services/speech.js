// 朗读服务：当前使用浏览器 SpeechSynthesis（离线可用，取决于系统语音）。
// 后续可替换为机构采购的 TTS 服务：保持 speak / stopSpeaking 接口不变。

let voiceEnabled = true;
let lastUnsupportedToast = 0;

export function setSpeechEnabled(value) {
  voiceEnabled = Boolean(value);
}

export function isSpeechEnabled() {
  return voiceEnabled;
}

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

function pickChineseVoice() {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices?.() || [];
  if (!voices.length) return null;
  return (
    voices.find((v) => /^zh[-_]CN/i.test(v.lang) && /xiaoxiao|tingting|huihui|yaoyao|natural|neural/i.test(v.name)) ||
    voices.find((v) => /^zh[-_]CN/i.test(v.lang)) ||
    voices.find((v) => /^zh/i.test(v.lang)) ||
    null
  );
}

/**
 * 朗读一段中文文字。
 * @param {string} text
 * @param {{force?: boolean, rate?: number, pitch?: number, onStart?: Function, onEnd?: Function}} options
 * @returns {boolean} 是否已开始朗读
 */
export function speak(text, options = {}) {
  const clean = String(text || '').trim();
  if (!clean) return false;
  if (!isSpeechSupported()) {
    const now = Date.now();
    if (now - lastUnsupportedToast > 6000) {
      lastUnsupportedToast = now;
      window.dispatchEvent(
        new CustomEvent('xingpan:toast', { detail: { message: '当前浏览器暂不支持语音朗读，文字仍然会显示。', type: 'default' } }),
      );
    }
    options.onEnd?.();
    return false;
  }
  if (!voiceEnabled && !options.force) return false;

  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }

  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = 'zh-CN';
  utterance.rate = typeof options.rate === 'number' ? options.rate : 0.92;
  utterance.pitch = typeof options.pitch === 'number' ? options.pitch : 1;
  utterance.volume = 1;
  const voice = pickChineseVoice();
  if (voice) utterance.voice = voice;

  if (options.onStart) utterance.onstart = () => options.onStart();
  if (options.onEnd) {
    utterance.onend = () => options.onEnd();
    utterance.onerror = () => options.onEnd();
  }

  try {
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options.onEnd?.();
    return false;
  }
}

export function stopSpeaking() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

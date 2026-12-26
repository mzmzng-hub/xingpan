import { getAudio } from '../services/api.js';
import { toast } from './dom.js';

let currentAudio = null;
let currentUrl = null;

export function stopAudio() {
  if (currentAudio) {
    try {
      currentAudio.pause();
    } catch {
      // ignore
    }
    currentAudio = null;
  }
  if (currentUrl) {
    URL.revokeObjectURL(currentUrl);
    currentUrl = null;
  }
}

export async function playAudioById(id) {
  if (!id) {
    toast('这里还没有语音记录。', 'default');
    return;
  }
  stopAudio();
  const blob = await getAudio(id);
  if (!blob) {
    toast('这段语音在当前设备上找不到了，可能已被浏览器清理。', 'warn');
    return;
  }
  try {
    currentUrl = URL.createObjectURL(blob);
    currentAudio = new Audio(currentUrl);
    await currentAudio.play();
    currentAudio.onended = () => {
      stopAudio();
    };
  } catch {
    toast('语音没有播放成功，请再点一次试试。', 'warn');
    stopAudio();
  }
}

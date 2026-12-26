// 录音服务：使用浏览器 MediaRecorder 采集语音，返回 Blob 供 IndexedDB 保存。
// 后续接入真实语音转写时，可在此处增加 uploadAndTranscribe(blob) 并在返回结果中附带 transcript。

export function createRecorder({ onState, maxSeconds = 90 } = {}) {
  let state = 'idle';
  let recorder = null;
  let stream = null;
  let chunks = [];
  let timer = null;
  let seconds = 0;
  let cancelled = false;
  let blobUrl = null;
  let lastBlob = null;

  const emit = (patch = {}) => {
    onState?.({
      state,
      seconds,
      url: blobUrl,
      blob: state === 'done' ? lastBlob : null,
      ...patch,
    });
  };

  const clearTimer = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const stopStream = () => {
    if (stream) {
      try {
        stream.getTracks().forEach((track) => track.stop());
      } catch {
        // ignore
      }
      stream = null;
    }
  };

  const revokeUrl = () => {
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      blobUrl = null;
    }
  };

  async function start() {
    if (state === 'recording' || state === 'requesting') return;
    cancelled = false;
    lastBlob = null;
    revokeUrl();
    seconds = 0;

    if (!navigator.mediaDevices?.getUserMedia || typeof window.MediaRecorder === 'undefined') {
      state = 'unsupported';
      emit();
      return;
    }

    state = 'requesting';
    emit();

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      state = error?.name === 'NotAllowedError' || error?.name === 'SecurityError' ? 'denied' : 'unsupported';
      emit();
      return;
    }

    if (cancelled) {
      stopStream();
      state = 'idle';
      emit();
      return;
    }

    chunks = [];
    try {
      recorder = new MediaRecorder(stream);
    } catch {
      state = 'unsupported';
      stopStream();
      emit();
      return;
    }

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) chunks.push(event.data);
    };

    recorder.onstop = () => {
      clearTimer();
      stopStream();
      if (cancelled) {
        state = 'idle';
        emit();
        return;
      }
      const type = recorder?.mimeType || 'audio/webm';
      const blob = new Blob(chunks, { type });
      if (!blob.size) {
        state = 'idle';
        emit();
        return;
      }
      lastBlob = blob;
      blobUrl = URL.createObjectURL(blob);
      state = 'done';
      emit();
    };

    recorder.onerror = () => {
      clearTimer();
      stopStream();
      state = 'error';
      emit();
    };

    try {
      recorder.start();
    } catch {
      state = 'unsupported';
      stopStream();
      emit();
      return;
    }

    state = 'recording';
    emit();
    timer = setInterval(() => {
      seconds += 1;
      emit();
      if (seconds >= maxSeconds) stop();
    }, 1000);
  }

  function stop() {
    if (state !== 'recording' || !recorder) return;
    try {
      recorder.stop();
    } catch {
      // ignore
    }
  }

  function cancel() {
    cancelled = true;
    clearTimer();
    if (state === 'recording' && recorder) {
      try {
        recorder.stop();
      } catch {
        // ignore
      }
      return;
    }
    stopStream();
    revokeUrl();
    lastBlob = null;
    seconds = 0;
    state = 'idle';
    emit();
  }

  function reset() {
    if (state === 'recording') {
      cancel();
      return;
    }
    clearTimer();
    stopStream();
    revokeUrl();
    lastBlob = null;
    seconds = 0;
    state = 'idle';
    emit();
  }

  function destroy() {
    cancelled = true;
    clearTimer();
    if (state === 'recording' && recorder) {
      try {
        recorder.stop();
      } catch {
        // ignore
      }
    }
    stopStream();
    revokeUrl();
    lastBlob = null;
    state = 'idle';
  }

  return { start, stop, cancel, reset, destroy };
}

export function formatSeconds(total) {
  const n = Math.max(0, Math.floor(total || 0));
  const m = Math.floor(n / 60);
  const s = n % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function recorderStatusText(state) {
  switch (state) {
    case 'requesting':
      return '正在准备麦克风…';
    case 'recording':
      return '正在录音';
    case 'done':
      return '录好了';
    case 'denied':
      return '没有获得麦克风权限';
    case 'unsupported':
      return '当前浏览器不支持录音';
    case 'error':
      return '录音遇到了一点问题';
    default:
      return '';
  }
}

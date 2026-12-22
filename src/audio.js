// Âm thanh tương tác (Web Audio API) + Giọng đọc tiếng Việt (Web Speech API) + Thu âm giọng bé (MediaRecorder)

class PictureAudioHelper {
  constructor() {
    this.ctx = null;
    this.recorder = null;
    this.chunks = [];
    this.recordings = new Map(); // key: `${storyId}-${frameIdx}` -> blobUrl
    this.voiceEl = null;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.14, type = 'sine', gainVal = 0.16) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  sfxPop() {
    this.playTone(540, 0.09, 'triangle', 0.14);
    setTimeout(() => this.playTone(720, 0.1, 'sine', 0.12), 55);
  }

  sfxSuccess() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.18, 'triangle', 0.16), i * 95);
    });
  }

  sfxOops() {
    this.playTone(260, 0.16, 'sawtooth', 0.08);
    setTimeout(() => this.playTone(210, 0.2, 'sawtooth', 0.08), 120);
  }

  speak(text, onEnd, audioKey = null) {
    this.stopSpeak();

    const fallbackWebSpeech = () => {
      if (!('speechSynthesis' in window)) return false;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      utter.rate = 0.94;
      const voices = window.speechSynthesis.getVoices() || [];
      const vi = voices.find((v) => /^vi/i.test(v.lang));
      if (vi) utter.voice = vi;
      if (onEnd) utter.onend = onEnd;
      window.speechSynthesis.speak(utter);
      return true;
    };

    if (audioKey) {
      const el = new Audio(`./assets/audio/${audioKey}.mp3`);
      this.voiceEl = el;
      el.onended = () => {
        this.voiceEl = null;
        if (onEnd) onEnd();
      };
      el.onerror = () => {
        this.voiceEl = null;
        fallbackWebSpeech();
      };
      el.play().catch(() => {
        this.voiceEl = null;
        fallbackWebSpeech();
      });
      return true;
    }

    return fallbackWebSpeech();
  }

  stopSpeak() {
    if (this.voiceEl) {
      try {
        this.voiceEl.onended = null;
        this.voiceEl.onerror = null;
        this.voiceEl.pause();
        this.voiceEl.currentTime = 0;
      } catch { /* ignore */ }
      this.voiceEl = null;
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
  }

  async toggleRecord(key, onStatus) {
    if (this.recorder && this.recorder.state === 'recording') {
      this.recorder.stop();
      return false;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onStatus('Trình duyệt hiện tại không hỗ trợ micro thu âm.');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = [];
      const rec = new MediaRecorder(stream);
      this.recorder = rec;
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) this.chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(this.chunks, { type: 'audio/webm' });
        const prev = this.recordings.get(key);
        if (prev) URL.revokeObjectURL(prev);
        this.recordings.set(key, URL.createObjectURL(blob));
        onStatus('saved');
      };
      rec.start();
      onStatus('recording');
      return true;
    } catch {
      onStatus('Chưa cấp quyền micro để thu âm giọng bé.');
      return false;
    }
  }

  hasRecording(key) {
    return this.recordings.has(key);
  }

  playRecording(key) {
    const url = this.recordings.get(key);
    if (!url) return false;
    const audio = new Audio(url);
    audio.play().catch(() => {});
    return true;
  }
}

export const pictureAudio = new PictureAudioHelper();

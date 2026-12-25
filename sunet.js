'use strict';
// Sunetul trece printr-un element <audio>, nu prin WebAudio: pe iPhone, WebAudio tace pe modul silentios.
let audio;

function wav(freq, count, len) {
  const rate = 11025, gap = .15, n = Math.floor(rate * count * (len + gap)), b = new Uint8Array(44 + n), d = new DataView(b.buffer);
  const text = (at, s) => { for (let i = 0; i < s.length; i++) b[at + i] = s.charCodeAt(i); };
  text(0, 'RIFF'); d.setUint32(4, 36 + n, true); text(8, 'WAVEfmt '); d.setUint32(16, 16, true);
  d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, rate, true); d.setUint32(28, rate, true);
  d.setUint16(32, 1, true); d.setUint16(34, 8, true); text(36, 'data'); d.setUint32(40, n, true);
  for (let i = 0; i < n; i++) {
    const t = i / rate, on = freq && t % (len + gap) < len;
    b[44 + i] = 128 + (on ? (t * freq % 1 < .5 ? 100 : -100) : 0);
  }
  let s = ''; b.forEach(x => { s += String.fromCharCode(x); });
  return 'data:audio/wav;base64,' + btoa(s);
}

function play(src) {
  audio.src = src;
  const p = audio.play();
  if (p) p.catch(e => { if (e.name !== 'AbortError') log('Sunet blocat: ' + e.message); });
}

// Se cheama la apasarea unui buton: iPhone-ul permite sunet mai tarziu doar daca a pornit o data asa.
function unlockAudio() {
  if (audio) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  audio = new Audio();
  audio.resume = () => {};
  play(wav(0, 1, .1));
  if ('speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance('.'); u.volume = 0; u.lang = 'ro-RO';
    speechSynthesis.speak(u);
  }
}

function beeps(freq, count, len = .3) {
  if (audio) play(wav(freq, count, len));
}

function say(text) {
  if (!('speechSynthesis' in window)) return;
  setTimeout(() => {
    const u = new SpeechSynthesisUtterance(text); u.lang = 'ro-RO';
    u.onerror = e => log('Voce: ' + e.error);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }, 2200);
}

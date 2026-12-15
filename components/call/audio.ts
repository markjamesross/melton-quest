// Browser audio for the live practice call. Mic audio goes to the caller as 16 kHz mono 16-bit PCM;
// the caller's voice comes back as 24 kHz PCM. Nothing is recorded or stored (R32).

export const IN_RATE = 16000;

// Resamples the mic to 16 kHz and posts ~64 ms Int16 frames to the page.
export const WORKLET = `
class Mic extends AudioWorkletProcessor {
  constructor() { super(); this.buf = []; this.pos = 0; this.step = sampleRate / ${IN_RATE}; }
  process(inputs) {
    const ch = inputs[0][0];
    if (!ch) return true;
    while (this.pos < ch.length) { this.buf.push(ch[Math.floor(this.pos)]); this.pos += this.step; }
    this.pos -= ch.length;
    if (this.buf.length >= 1024) {
      const out = new Int16Array(this.buf.length);
      for (let i = 0; i < this.buf.length; i++) { const s = Math.max(-1, Math.min(1, this.buf[i])); out[i] = s < 0 ? s * 0x8000 : s * 0x7fff; }
      this.port.postMessage(out.buffer, [out.buffer]);
      this.buf = [];
    }
    return true;
  }
}
registerProcessor("mic", Mic);
`;

export function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Queues one chunk of the caller's voice so chunks play back to back. Returns the new play-head time. */
export function queueAudio(
  ac: AudioContext,
  b64: string,
  rate: number,
  playAt: number,
  sources: AudioBufferSourceNode[],
): number {
  const bin = atob(b64);
  const pcm = new Int16Array(bin.length / 2);
  for (let i = 0; i < pcm.length; i++) pcm[i] = (bin.charCodeAt(2 * i + 1) << 8) | bin.charCodeAt(2 * i);
  const buf = ac.createBuffer(1, pcm.length, rate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 0x8000;
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.connect(ac.destination);
  const at = Math.max(ac.currentTime + 0.05, playAt);
  src.start(at);
  sources.push(src);
  src.onended = () => {
    const i = sources.indexOf(src);
    if (i >= 0) sources.splice(i, 1);
  };
  return at + buf.duration;
}

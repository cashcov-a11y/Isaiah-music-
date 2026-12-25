const AUDIO_LIMIT = 6 * 1024 * 1024;
const COVER_LIMIT = 1.5 * 1024 * 1024;

export const limits = {
  audio: AUDIO_LIMIT,
  cover: COVER_LIMIT,
};

export function sniffAudio(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WAVE") return "audio/wav";
  if (ascii(bytes, 0, 3) === "ID3") return "audio/mpeg";
  if (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) return "audio/mpeg";
  if (ascii(bytes, 0, 4) === "OggS") return "audio/ogg";
  if (ascii(bytes, 0, 4) === "fLaC") return "audio/flac";
  if (ascii(bytes, 4, 8) === "ftyp") return "audio/mp4";
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return "audio/webm";
  return null;
}

export function sniffImage(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && ascii(bytes, 1, 4) === "PNG") return "image/png";
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") return "image/webp";
  return null;
}

export function wavDurationSeconds(bytes: Uint8Array): number | null {
  if (sniffAudio(bytes) !== "audio/wav" || bytes.length < 44) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 12;
  let byteRate = 0;
  let dataSize = 0;
  while (offset + 8 <= bytes.length) {
    const id = ascii(bytes, offset, offset + 4);
    const size = view.getUint32(offset + 4, true);
    if (id === "fmt " && offset + 16 <= bytes.length) {
      byteRate = view.getUint32(offset + 16, true);
    }
    if (id === "data") {
      dataSize = size;
      break;
    }
    offset += 8 + size + (size % 2);
  }
  if (byteRate <= 0 || dataSize <= 0) return null;
  return Math.max(1, Math.round(dataSize / byteRate));
}

export function asBytes(value: unknown): Uint8Array {
  if (value instanceof Uint8Array) return value;
  if (Buffer.isBuffer(value)) return new Uint8Array(value);
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  throw new Error("Expected audio or image bytes");
}

function ascii(bytes: Uint8Array, start: number, end: number): string {
  return String.fromCharCode(...bytes.subarray(start, end));
}

export function renderSampleWav(seed: number, seconds = 10): Buffer {
  const sampleRate = 22050;
  const frames = sampleRate * seconds;
  const data = Buffer.alloc(frames * 2);
  const roots = [196, 220, 174.61, 246.94];
  for (let i = 0; i < frames; i += 1) {
    const t = i / sampleRate;
    const bar = Math.floor(t / 2) % roots.length;
    const root = roots[(bar + seed) % roots.length];
    const env = Math.min(1, t * 3) * Math.min(1, (seconds - t) * 2);
    const pulse = 0.55 + 0.45 * Math.sin(2 * Math.PI * 1.5 * t);
    const tone =
      Math.sin(2 * Math.PI * root * t) * 0.28 +
      Math.sin(2 * Math.PI * root * 1.5 * t) * 0.16 +
      Math.sin(2 * Math.PI * root * 2 * t) * 0.08 +
      Math.sin(2 * Math.PI * (root / 2) * t) * 0.18;
    const sample = Math.max(-1, Math.min(1, tone * env * pulse));
    data.writeInt16LE(Math.round(sample * 28000), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

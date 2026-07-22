export type CodecOperation =
  | 'base64-encode'
  | 'base64-decode'
  | 'url-encode'
  | 'url-decode'
  | 'unicode-encode'
  | 'unicode-decode'
  | 'html-encode'
  | 'html-decode'
  | 'hex-encode'
  | 'hex-decode'
  | 'utf8-encode'
  | 'utf8-decode'
  | 'md5'
  | 'sha-1'
  | 'sha-256'
  | 'sha-384'
  | 'sha-512';

export interface CodecOption {
  value: CodecOperation;
  label: string;
  group: string;
  description: string;
}

export const CODEC_OPTIONS: CodecOption[] = [
  { value: 'base64-encode', label: 'Base64 编码', group: 'Base64', description: '将 UTF-8 文本转换为 Base64' },
  { value: 'base64-decode', label: 'Base64 解码', group: 'Base64', description: '将 Base64 还原为 UTF-8 文本' },
  { value: 'url-encode', label: 'URL 编码', group: 'URL', description: '使用 encodeURIComponent 编码' },
  { value: 'url-decode', label: 'URL 解码', group: 'URL', description: '使用 decodeURIComponent 解码' },
  { value: 'unicode-encode', label: 'Unicode 转义', group: 'Unicode', description: '将字符转换为 Unicode 转义序列' },
  { value: 'unicode-decode', label: 'Unicode 还原', group: 'Unicode', description: '还原 Unicode 转义序列' },
  { value: 'html-encode', label: 'HTML 实体编码', group: 'HTML', description: '转义 HTML 特殊字符' },
  { value: 'html-decode', label: 'HTML 实体解码', group: 'HTML', description: '还原常见 HTML 实体' },
  { value: 'hex-encode', label: 'Hex 编码', group: 'Hex', description: '将 UTF-8 字节转换为十六进制' },
  { value: 'hex-decode', label: 'Hex 解码', group: 'Hex', description: '将十六进制字节还原为文本' },
  { value: 'utf8-encode', label: 'UTF-8 字节', group: 'UTF-8', description: '输出十进制 UTF-8 字节' },
  { value: 'utf8-decode', label: 'UTF-8 字节还原', group: 'UTF-8', description: '将十进制字节还原为文本' },
  { value: 'md5', label: 'MD5', group: 'Hash', description: '生成兼容用途的 MD5 摘要' },
  { value: 'sha-1', label: 'SHA-1', group: 'Hash', description: '生成 SHA-1 摘要' },
  { value: 'sha-256', label: 'SHA-256', group: 'Hash', description: '生成 SHA-256 摘要' },
  { value: 'sha-384', label: 'SHA-384', group: 'Hash', description: '生成 SHA-384 摘要' },
  { value: 'sha-512', label: 'SHA-512', group: 'Hash', description: '生成 SHA-512 摘要' },
];

export async function transformText(operation: CodecOperation, input: string): Promise<string> {
  switch (operation) {
    case 'base64-encode':
      return bytesToBase64(new TextEncoder().encode(input));
    case 'base64-decode':
      return new TextDecoder('utf-8', { fatal: true }).decode(base64ToBytes(input));
    case 'url-encode':
      return encodeURIComponent(input);
    case 'url-decode':
      return decodeURIComponent(input);
    case 'unicode-encode':
      return encodeUnicode(input);
    case 'unicode-decode':
      return decodeUnicode(input);
    case 'html-encode':
      return encodeHtml(input);
    case 'html-decode':
      return decodeHtml(input);
    case 'hex-encode':
      return [...new TextEncoder().encode(input)].map((byte) => byte.toString(16).padStart(2, '0')).join(' ');
    case 'hex-decode':
      return new TextDecoder('utf-8', { fatal: true }).decode(parseHexBytes(input));
    case 'utf8-encode':
      return [...new TextEncoder().encode(input)].join(' ');
    case 'utf8-decode':
      return new TextDecoder('utf-8', { fatal: true }).decode(parseDecimalBytes(input));
    case 'md5':
      return md5(input);
    case 'sha-1':
      return digest(input, 'SHA-1');
    case 'sha-256':
      return digest(input, 'SHA-256');
    case 'sha-384':
      return digest(input, 'SHA-384');
    case 'sha-512':
      return digest(input, 'SHA-512');
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const normalized = value.replace(/\s/g, '');
  const binary = atob(normalized);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function encodeUnicode(value: string): string {
  return Array.from(value)
    .map((character) => {
      const codePoint = character.codePointAt(0) ?? 0;
      if (codePoint <= 0xffff) return `\\u${codePoint.toString(16).padStart(4, '0')}`;
      return `\\u{${codePoint.toString(16)}}`;
    })
    .join('');
}

function decodeUnicode(value: string): string {
  return value.replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})/g, (_match, longCode: string, shortCode: string) => {
    const codePoint = Number.parseInt(longCode || shortCode, 16);
    if (!Number.isFinite(codePoint) || codePoint > 0x10ffff) throw new Error('包含无效的 Unicode 码点。');
    return String.fromCodePoint(codePoint);
  });
}

function encodeHtml(value: string): string {
  const replacements: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (character) => replacements[character] ?? character);
}

function decodeHtml(value: string): string {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = value;
  return textarea.value;
}

function parseHexBytes(value: string): Uint8Array {
  const normalized = value.replace(/0x/gi, '').replace(/[\s,:-]/g, '');
  if (!normalized || normalized.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(normalized)) {
    throw new Error('Hex 内容应由偶数个十六进制字符组成。');
  }

  const bytes = normalized.match(/.{2}/g) ?? [];
  return Uint8Array.from(bytes, (item) => Number.parseInt(item, 16));
}

function parseDecimalBytes(value: string): Uint8Array {
  const values = value
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number);
  if (!values.length || values.some((item) => !Number.isInteger(item) || item < 0 || item > 255)) {
    throw new Error('UTF-8 字节必须是 0 到 255 之间的整数。');
  }
  return Uint8Array.from(values);
}

async function digest(value: string, algorithm: AlgorithmIdentifier): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const result = await crypto.subtle.digest(algorithm, bytes);
  return [...new Uint8Array(result)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function md5(value: string): string {
  const bytes = new TextEncoder().encode(value);
  const totalLength = Math.ceil((bytes.length + 9) / 64) * 64;
  const buffer = new Uint8Array(totalLength);
  buffer.set(bytes);
  buffer[bytes.length] = 0x80;

  const bitLength = bytes.length * 8;
  const view = new DataView(buffer.buffer);
  view.setUint32(totalLength - 8, bitLength >>> 0, true);
  view.setUint32(totalLength - 4, Math.floor(bitLength / 0x100000000), true);

  const shifts = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23,
    4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const constants = Array.from({ length: 64 }, (_, index) => Math.floor(Math.abs(Math.sin(index + 1)) * 0x100000000) >>> 0);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let offset = 0; offset < totalLength; offset += 64) {
    const words = Array.from({ length: 16 }, (_, index) => view.getUint32(offset + index * 4, true));
    let a = a0;
    let b = b0;
    let c = c0;
    let d = d0;

    for (let index = 0; index < 64; index += 1) {
      let mixed: number;
      let wordIndex: number;

      if (index < 16) {
        mixed = (b & c) | (~b & d);
        wordIndex = index;
      } else if (index < 32) {
        mixed = (d & b) | (~d & c);
        wordIndex = (5 * index + 1) % 16;
      } else if (index < 48) {
        mixed = b ^ c ^ d;
        wordIndex = (3 * index + 5) % 16;
      } else {
        mixed = c ^ (b | ~d);
        wordIndex = (7 * index) % 16;
      }

      const sum = (a + mixed + constants[index] + words[wordIndex]) >>> 0;
      const rotated = ((sum << shifts[index]) | (sum >>> (32 - shifts[index]))) >>> 0;
      a = d;
      d = c;
      c = b;
      b = (b + rotated) >>> 0;
    }

    a0 = (a0 + a) >>> 0;
    b0 = (b0 + b) >>> 0;
    c0 = (c0 + c) >>> 0;
    d0 = (d0 + d) >>> 0;
  }

  return [a0, b0, c0, d0].map((word) => [0, 8, 16, 24].map((shift) => ((word >>> shift) & 0xff).toString(16).padStart(2, '0')).join('')).join('');
}

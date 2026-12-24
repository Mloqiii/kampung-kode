// Writes the logo files in public/ from src/draw/logo.js. Run: node scripts/make-logo.mjs
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { full, icon, svg } from '../src/draw/logo.js';
const out = n => new URL('../public/' + n, import.meta.url);

function png({ w, h, rects }, scale, pad = 0, bg = null) {
  const W = (w + pad * 2) * scale, H = (h + pad * 2) * scale, px = Buffer.alloc(W * H * 4);
  const fill = (x, y, a, b, hex) => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); for (let j = y * scale; j < (y + b) * scale; j++) for (let i = x * scale; i < (x + a) * scale; i++) px.set([...c, 255], (j * W + i) * 4); };
  if (bg) fill(0, 0, w + pad * 2, h + pad * 2, bg);
  for (const [x, y, a, b, c] of rects) fill(x + pad, y + pad, a, b, c);
  const raw = Buffer.alloc(H * (W * 4 + 1));
  for (let y = 0; y < H; y++) px.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, c]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(W); head.writeUInt32BE(H, 4); head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
writeFileSync(out('logo.svg'), svg(full)); writeFileSync(out('icon.svg'), svg(icon));
writeFileSync(out('logo.png'), png(full, 14)); writeFileSync(out('icon.png'), png(icon, 16, 4, '#6ec6e8'));

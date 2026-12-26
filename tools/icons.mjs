// Minimalist calendar-sheet + annual leave accent icon for kr-annual-leave.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(nx, ny, x0, y0, x1, y1, r) {
  if (nx < x0 || nx > x1 || ny < y0 || ny > y1) return false;
  const cx = nx < x0 + r ? x0 + r : nx > x1 - r ? x1 - r : nx;
  const cy = ny < y0 + r ? y0 + r : ny > y1 - r ? y1 - r : ny;
  return (nx - cx) ** 2 + (ny - cy) ** 2 <= r * r;
}

function distSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const wx = px - ax, wy = py - ay;
  const c1 = wx * vx + wy * vy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;

      // Outer deep celadon card (#2f5d50), inner off-white calendar sheet (#f5f3ec)
      let color = 0x2f5d50;
      const outer = inRoundedRect(nx, ny, 0.22, 0.24, 0.78, 0.79, 0.08);
      const inner = inRoundedRect(nx, ny, 0.27, 0.37, 0.73, 0.74, 0.045);
      const pinLeft = inRoundedRect(nx, ny, 0.33, 0.17, 0.40, 0.29, 0.025);
      const pinRight = inRoundedRect(nx, ny, 0.60, 0.17, 0.67, 0.29, 0.025);

      if (outer || pinLeft || pinRight) color = 0xf5f3ec;
      if (inRoundedRect(nx, ny, 0.27, 0.37, 0.73, 0.74, 0.045)) {
        // Inside sheet: keep off-white? No, sheet is dark-bordered off-white with celadon header band!
        // Let's invert: outer sheet is #f5f3ec, header band is #2f5d50, body cutout has a clean checkmark in #2f5d50.
        color = 0xf5f3ec;
      }
      // Header bar inside calendar
      if (inRoundedRect(nx, ny, 0.27, 0.28, 0.73, 0.36, 0.02)) {
        color = 0x2f5d50;
      }
      // Minimalist checkmark inside calendar body
      if (inner) {
        const d1 = distSegment(nx, ny, 0.38, 0.56, 0.47, 0.65);
        const d2 = distSegment(nx, ny, 0.47, 0.65, 0.63, 0.47);
        if (Math.min(d1, d2) < 0.036) color = 0x2f5d50;
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}

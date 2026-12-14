const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Pure-JS high-res PNG + Windows ICO + Microsoft Store AppX Tiles generator
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodeRgbaToPng(width, height, rawScanlines) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(rawScanlines)),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

function sdRoundedBox(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r;
  const qy = Math.abs(py - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax, pay = py - ay;
  const bax = bx - ax, bay = by - ay;
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / (bax * bax + bay * bay)));
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function blend(dst, src, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  return [
    Math.round(dst[0] * (1 - a) + src[0] * a),
    Math.round(dst[1] * (1 - a) + src[1] * a),
    Math.round(dst[2] * (1 - a) + src[2] * a)
  ];
}

// Sample the 256x256 HMW <H> Camera emblem at normalized coords (px, py in [0..256])
function sampleEmblemPixel(px, py) {
  const dOuter = sdRoundedBox(px, py, 128, 128, 120, 120, 54);
  if (dOuter > 1.0) {
    return [0, 0, 0, 0];
  }

  const outerAlpha = Math.max(0, Math.min(1, 0.5 - dOuter));
  const tGrad = Math.max(0, Math.min(1, (px + py) / 512));
  let col = [
    Math.round(243 * (1 - tGrad) + 79 * tGrad),
    Math.round(160 * (1 - tGrad) + 179 * tGrad),
    Math.round(116 * (1 - tGrad) + 234 * tGrad)
  ];

  const dInner = sdRoundedBox(px, py, 128, 128, 108, 108, 44);
  if (dInner < 0.8) col = blend(col, [15, 23, 38], 0.5 - dInner);

  const dLeft = Math.min(
    sdSegment(px, py, 74, 68, 45, 102) - 9,
    sdSegment(px, py, 45, 102, 74, 136) - 9
  );
  if (dLeft < 0.8) col = blend(col, [41, 182, 246], 0.5 - dLeft);

  const dRight = Math.min(
    sdSegment(px, py, 182, 68, 211, 102) - 9,
    sdSegment(px, py, 211, 102, 182, 136) - 9
  );
  if (dRight < 0.8) col = blend(col, [245, 124, 0], 0.5 - dRight);

  const dHPillars = Math.min(
    sdRoundedBox(px, py, 106, 101, 11, 56, 11),
    sdRoundedBox(px, py, 150, 101, 11, 56, 11)
  );
  if (dHPillars < 0.8) col = blend(col, [248, 250, 252], 0.5 - dHPillars);

  const dCross = sdRoundedBox(px, py, 128, 101, 33, 12, 12);
  if (dCross < 0.8) col = blend(col, [245, 124, 0], 0.5 - dCross);

  const dDot = Math.hypot(px - 128, py - 101) - 7.5;
  if (dDot < 0.8) col = blend(col, [255, 247, 237], 0.5 - dDot);

  const dPill = sdRoundedBox(px, py, 128, 195, 88, 27, 20);
  if (dPill < 0.8) {
    const pillCol = py < 195 ? [232, 62, 62] : [188, 30, 30];
    col = blend(col, pillCol, 0.5 - dPill);
  }

  const dRecDot = Math.hypot(px - 86, py - 195) - 10;
  if (dRecDot < 0.8) col = blend(col, [255, 255, 255], 0.5 - dRecDot);

  const dCamBody = sdRoundedBox(px, py, 142, 195, 26, 14, 6);
  if (dCamBody < 0.8) col = blend(col, [255, 255, 255], 0.5 - dCamBody);

  const dCamLens = Math.min(
    sdSegment(px, py, 171, 195, 181, 186) - 4.5,
    sdSegment(px, py, 171, 195, 181, 204) - 4.5
  );
  if (dCamLens < 0.8) col = blend(col, [255, 255, 255], 0.5 - dCamLens);

  return [col[0], col[1], col[2], Math.round(outerAlpha * 255)];
}

function renderHmwIconPng(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const s = size / 256;

  for (let y = 0; y < size; y++) {
    const rowOff = y * (1 + size * 4);
    raw[rowOff] = 0;
    for (let x = 0; x < size; x++) {
      const px = (x + 0.5) / s;
      const py = (y + 0.5) / s;
      const off = rowOff + 1 + x * 4;
      const [r, g, b, a] = sampleEmblemPixel(px, py);
      raw[off] = r;
      raw[off + 1] = g;
      raw[off + 2] = b;
      raw[off + 3] = a;
    }
  }
  return encodeRgbaToPng(size, size, raw);
}

// Render centered emblem on transparent or soft pastel tile canvas for Microsoft Store AppX
function renderStoreTilePng(width, height, iconScaleRatio = 0.66, withPastelCard = false) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  const iconBox = Math.min(width, height) * iconScaleRatio;
  const startX = (width - iconBox) / 2;
  const startY = (height - iconBox) / 2;

  for (let y = 0; y < height; y++) {
    const rowOff = y * (1 + width * 4);
    raw[rowOff] = 0;
    for (let x = 0; x < width; x++) {
      const off = rowOff + 1 + x * 4;

      let baseR = 0, baseG = 0, baseB = 0, baseA = 0;
      if (withPastelCard) {
        // Soft pastel radial mesh backdrop matching HMW Glassmorphism theme
        const nx = x / width;
        const ny = y / height;
        const peachW = Math.max(0, 1 - Math.hypot(nx - 0.15, ny - 0.15) * 1.4);
        const skyW = Math.max(0, 1 - Math.hypot(nx - 0.85, ny - 0.2) * 1.4);
        const mintW = Math.max(0, 1 - Math.hypot(nx - 0.75, ny - 0.8) * 1.4);
        baseR = Math.min(255, Math.round(251 + peachW * 4 - skyW * 18 - mintW * 16));
        baseG = Math.min(255, Math.round(252 - peachW * 14 - skyW * 10 - mintW * 2));
        baseB = Math.min(255, Math.round(255 - peachW * 26 + skyW * 0 - mintW * 12));
        baseA = 255;
      }

      const lx = ((x + 0.5) - startX) / iconBox * 256;
      const ly = ((y + 0.5) - startY) / iconBox * 256;

      if (lx >= 0 && lx <= 256 && ly >= 0 && ly <= 256) {
        const [er, eg, eb, ea] = sampleEmblemPixel(lx, ly);
        if (baseA === 0) {
          raw[off] = er;
          raw[off + 1] = eg;
          raw[off + 2] = eb;
          raw[off + 3] = ea;
        } else {
          const alpha = ea / 255;
          raw[off] = Math.round(baseR * (1 - alpha) + er * alpha);
          raw[off + 1] = Math.round(baseG * (1 - alpha) + eg * alpha);
          raw[off + 2] = Math.round(baseB * (1 - alpha) + eb * alpha);
          raw[off + 3] = 255;
        }
      } else {
        raw[off] = baseR;
        raw[off + 1] = baseG;
        raw[off + 2] = baseB;
        raw[off + 3] = baseA;
      }
    }
  }

  return encodeRgbaToPng(width, height, raw);
}

function buildIcoFromPngs(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);

  const dirEntries = [];
  let offset = 6 + entries.length * 16;

  for (const { size, png } of entries) {
    const dir = Buffer.alloc(16);
    dir[0] = size === 256 ? 0 : size;
    dir[1] = size === 256 ? 0 : size;
    dir[2] = 0;
    dir[3] = 0;
    dir.writeUInt16LE(1, 4);
    dir.writeUInt16LE(32, 6);
    dir.writeUInt32LE(png.length, 8);
    dir.writeUInt32LE(offset, 12);
    dirEntries.push(dir);
    offset += png.length;
  }

  return Buffer.concat([header, ...dirEntries, ...entries.map((e) => e.png)]);
}

const rootDir = path.join(__dirname, '..');
const resDir = path.join(rootDir, 'resources');
const appxDir = path.join(resDir, 'appx');
const storeListingDir = path.join(rootDir, 'release', 'store-listing-assets');

fs.mkdirSync(appxDir, { recursive: true });
fs.mkdirSync(storeListingDir, { recursive: true });

const png512 = renderHmwIconPng(512);
const png256 = renderHmwIconPng(256);
const png64 = renderHmwIconPng(64);
const png32 = renderHmwIconPng(32);
const png16 = renderHmwIconPng(16);

fs.writeFileSync(path.join(resDir, 'icon.png'), png256);
fs.writeFileSync(path.join(rootDir, 'src', 'renderer', 'assets', 'hmw-icon.png'), png256);
fs.writeFileSync(path.join(storeListingDir, 'Icon-512x512.png'), png512);
fs.writeFileSync(
  path.join(resDir, 'icon.ico'),
  buildIcoFromPngs([
    { size: 256, png: png256 },
    { size: 64, png: png64 },
    { size: 32, png: png32 },
    { size: 16, png: png16 }
  ])
);

// Official Microsoft Store AppX Visual Assets (exact pixel sizes matching PDFReader)
fs.writeFileSync(path.join(appxDir, 'StoreLogo.png'), renderStoreTilePng(50, 50, 0.88, false));
fs.writeFileSync(path.join(appxDir, 'Square44x44Logo.png'), renderStoreTilePng(44, 44, 0.90, false));
fs.writeFileSync(path.join(appxDir, 'SmallTile.png'), renderStoreTilePng(71, 71, 0.78, false));
fs.writeFileSync(path.join(appxDir, 'Square150x150Logo.png'), renderStoreTilePng(150, 150, 0.68, false));
fs.writeFileSync(path.join(appxDir, 'LargeTile.png'), renderStoreTilePng(310, 310, 0.64, false));
fs.writeFileSync(path.join(appxDir, 'Wide310x150Logo.png'), renderStoreTilePng(310, 150, 0.72, true));
fs.writeFileSync(path.join(appxDir, 'SplashScreen.png'), renderStoreTilePng(620, 300, 0.56, true));

console.log('Generated icon.png, icon.ico, Icon-512x512.png, and all 7 resources/appx/*.png Store tiles!');

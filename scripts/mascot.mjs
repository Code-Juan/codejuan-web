//extract the mascot from the master logo: flood-fill the navy background to transparent
//from the image border (interior dark pixels stay), then crop to the opaque bounding box.
//usage: node scripts/mascot.mjs <in.png> <out.png> [cropRight]
import fs from 'node:fs';
import { PNG } from 'pngjs';

const [inPath, outPath, cropRight = '2900'] = process.argv.slice(2);
const png = PNG.sync.read(fs.readFileSync(inPath));
const { width, height, data } = png;

//background reference color sampled from the corner
const bg = [data[0], data[1], data[2]];
const TOL = 7; //tight: the black hair (#1a1a1a) borders the navy and must survive

const isBg = (i) =>
  Math.abs(data[i] - bg[0]) <= TOL && Math.abs(data[i + 1] - bg[1]) <= TOL && Math.abs(data[i + 2] - bg[2]) <= TOL;

//bfs from every border pixel
const visited = new Uint8Array(width * height);
const queue = [];
for (let x = 0; x < width; x++) {
  queue.push(x, (height - 1) * width + x);
}
for (let y = 0; y < height; y++) {
  queue.push(y * width, y * width + width - 1);
}

while (queue.length) {
  const p = queue.pop();
  if (visited[p]) continue;
  visited[p] = 1;
  const i = p * 4;
  if (!isBg(i)) continue;
  data[i + 3] = 0;
  const x = p % width;
  const y = (p / width) | 0;
  if (x > 0) queue.push(p - 1);
  if (x < width - 1) queue.push(p + 1);
  if (y > 0) queue.push(p - width);
  if (y < height - 1) queue.push(p + width);
}

const xLimit = Number(cropRight);

//erase any opaque component touching the crop boundary, so no symbol gets sliced in half
const eraseQueue = [];
for (let y = 0; y < height; y++) {
  const p = y * width + (xLimit - 1);
  if (data[p * 4 + 3] > 0) eraseQueue.push(p);
}
const erased = new Uint8Array(width * height);
while (eraseQueue.length) {
  const p = eraseQueue.pop();
  if (erased[p]) continue;
  erased[p] = 1;
  const i = p * 4;
  if (data[i + 3] === 0) continue;
  data[i + 3] = 0;
  const x = p % width;
  const y = (p / width) | 0;
  if (x > 0) eraseQueue.push(p - 1);
  if (x < xLimit - 1) eraseQueue.push(p + 1);
  if (y > 0) eraseQueue.push(p - width);
  if (y < height - 1) eraseQueue.push(p + width);
}

//bounding box of remaining opaque pixels, limited to the left part of the canvas
//(the wordmark text on the right is not part of the mascot)
let minX = width, minY = height, maxX = 0, maxY = 0;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < xLimit; x++) {
    if (data[(y * width + x) * 4 + 3] > 0) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
}

const pad = 24;
minX = Math.max(0, minX - pad);
minY = Math.max(0, minY - pad);
maxX = Math.min(xLimit - 1, maxX + pad);
maxY = Math.min(height - 1, maxY + pad);

const cw = maxX - minX + 1;
const ch = maxY - minY + 1;
const out = new PNG({ width: cw, height: ch });
PNG.bitblt(png, out, minX, minY, cw, ch, 0, 0);
fs.writeFileSync(outPath, PNG.sync.write(out));
console.log(`saved ${outPath} (${cw}x${ch}, crop ${minX},${minY})`);

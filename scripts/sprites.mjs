//generate the full-body mascot sprite sheet from pixel grids
//palette sampled from brand/logo/codeJuan-logo.png (red hoodie, navy hair, tan skin)
//frames are 20x30 logical px, exported at 4x. layout: one row, see ANIMS below.
//usage: node scripts/sprites.mjs
import fs from 'node:fs';
import { PNG } from 'pngjs';

const PALETTE = {
  '.': null, //transparent
  H: [24, 27, 46], //hair / outline dark navy
  S: [233, 193, 147], //skin
  s: [214, 168, 118], //skin shade
  R: [229, 42, 43], //hoodie red
  r: [178, 32, 33], //hoodie shade
  d: [140, 24, 25], //hoodie deep shade
  N: [35, 42, 82], //pants navy
  n: [24, 29, 61], //pants shade
  K: [21, 22, 31], //shoes / eyes
  W: [245, 245, 245], //hoodie string / highlight
};

//---- shared upper bodies (rows of 20 chars) ----

//front-facing head, eyes open (10 rows)
const HEAD = [
  '......HHHHHHH.......',
  '.....HHHHHHHHH......',
  '....HHHHHHHHHHH.....',
  '....HHSSSSSSSHH.....',
  '....HSSSSSSSSSH.....',
  '....HSKSSSKSSSH.....',
  '....HSSSSSSSSSH.....',
  '....HSSSKKSSSsH.....',
  '.....SSSSSSSss......',
  '......SSSSSss.......',
];

//front-facing head, eyes closed (blink)
const HEAD_BLINK = HEAD.map((row, i) =>
  i === 5 ? '....HSsSSSsSSSH.....' : row
);

//back-of-head for climbing (hair only)
const HEAD_BACK = [
  '......HHHHHHH.......',
  '.....HHHHHHHHH......',
  '....HHHHHHHHHHH.....',
  '....HHHHHHHHHHH.....',
  '....HHHHHHHHHHH.....',
  '....HHHHHHHHHHH.....',
  '....HHHHHHHHHHH.....',
  '....HHHHHHHHHHH.....',
  '.....HHHHHHHHH......',
  '......SSSSSss.......',
];

//torso variants (9 rows each): hoodie with arms
const TORSO_NEUTRAL = [
  '.....RRRRRRRRR......',
  '....RRRRWWRRRRR.....',
  '...RRRRRWWRRRRRR....',
  '...RRrRRRRRRRrRR....',
  '...RRrRRRRRRRrRR....',
  '...RRrRRRRRRRrRR....',
  '...rRrRRRRRRRrRr....',
  '...SSrrRRRRRrrSS....',
  '....rrrrrrrrrrr.....',
];

//left arm forward, right arm back (walk swing)
const TORSO_SWING_A = [
  '.....RRRRRRRRR......',
  '....RRRRWWRRRRR.....',
  '...RRRRRWWRRRRRR....',
  '...RrRRRRRRRRRrR....',
  '..RRrRRRRRRRRrRR....',
  '..RrRRRRRRRRRrR.....',
  '..rRrRRRRRRRrRr.....',
  '..SSrrRRRRRrrSS.....',
  '....rrrrrrrrrrr.....',
];

//right arm forward, left arm back
const TORSO_SWING_B = [
  '.....RRRRRRRRR......',
  '....RRRRWWRRRRR.....',
  '...RRRRRWWRRRRRR....',
  '...RrRRRRRRRRRrR....',
  '....RRrRRRRRRrRRR...',
  '.....RrRRRRRRRrR....',
  '.....rRrRRRRRrRr....',
  '.....SSrrRRRrrSS....',
  '....rrrrrrrrrrr.....',
];

//arms bent up (running)
const TORSO_RUN = [
  '.....RRRRRRRRR......',
  '....RRRRWWRRRRR.....',
  '...RRRRRWWRRRRRR....',
  '...RrRRRRRRRRRrR....',
  '..SSrRRRRRRRRrSS....',
  '..rrRRRRRRRRRRrr....',
  '...RrRRRRRRRRrR.....',
  '...RrrRRRRRRrrR.....',
  '....rrrrrrrrrrr.....',
];

//both arms raised (jump)
const TORSO_JUMP = [
  '..S..RRRRRRRRR..S...',
  '..SS.RRRWWRRRR.SS...',
  '..rR.RRRWWRRRR.Rr...',
  '..rRRRRRRRRRRRRRr...',
  '...RrRRRRRRRRRrR....',
  '...RrRRRRRRRRRrR....',
  '...rRrRRRRRRRrRr....',
  '...RRrrRRRRRrrRR....',
  '....rrrrrrrrrrr.....',
];

//back view, left arm up right arm down (climb A)
const TORSO_CLIMB_A = [
  '..SS.rRRRRRRRR......',
  '..rR.RRRRRRRRRR.....',
  '..rRRRRRRRRRRRRR....',
  '...RrRRRRRRRRrRR....',
  '...RrRRRRRRRRrRR....',
  '...RrRRRRRRRRrSS....',
  '...rRrRRRRRRrRrr....',
  '...RRrrRRRRRrrRR....',
  '....rrrrrrrrrrr.....',
];

//back view, right arm up left arm down (climb B)
const TORSO_CLIMB_B = [
  '......RRRRRRRRr.SS..',
  '.....RRRRRRRRRR.Rr..',
  '....RRRRRRRRRRRRRr..',
  '....RRrRRRRRRRrR....',
  '....RRrRRRRRRRrR....',
  '..SSrRRRRRRRRrR.....',
  '..rrRrRRRRRRrRr.....',
  '....RRrrRRRrrRR.....',
  '....rrrrrrrrrrr.....',
];

//leg variants (9 rows: 7 legs + 2 shoes), 20 wide
const LEGS_STAND = [
  '....NNNNN.NNNNN.....',
  '....NNNNN.NNNNN.....',
  '....nNNNN.NNNNn.....',
  '....nNNNN.NNNNn.....',
  '....nNNN...NNNn.....',
  '....nNNN...NNNn.....',
  '....nNNN...NNNn.....',
  '...KKKKK...KKKKK....',
  '...KKKKK...KKKKK....',
];

//left leg forward, right leg back
const LEGS_WALK_A = [
  '....NNNNNNNNNN......',
  '...NNNNN.NNNNN......',
  '...nNNN...NNNNn.....',
  '..nNNN.....NNNn.....',
  '..nNNN......NNNn....',
  '.nNNN.......NNNn....',
  '.nNNN........NNN....',
  'KKKKK........KKKKK..',
  'KKKK..........KKKK..',
];

//legs passing (mid stride)
const LEGS_PASS = [
  '....NNNNN.NNNNN.....',
  '....NNNNNNNNNNN.....',
  '....nNNNNNNNNn......',
  '....nNNNNNNNNn......',
  '.....NNNNNNNN.......',
  '.....nNNN.NNn.......',
  '.....nNNN.NNn.......',
  '....KKKKK.KKKK......',
  '....KKKKK.KKKK......',
];

//right leg forward, left leg back
const LEGS_WALK_B = [
  '......NNNNNNNNNN....',
  '......NNNNN.NNNNN...',
  '.....nNNNN...NNNn...',
  '.....nNNN.....NNNn..',
  '....nNNN......NNNn..',
  '....nNNN.......NNNn.',
  '....NNN........NNNn.',
  '..KKKKK........KKKKK',
  '..KKKK..........KKKK',
];

//run stride (wide, airborne feel)
const LEGS_RUN_A = [
  '...NNNNNNNNNNN......',
  '..NNNNN..NNNNNN.....',
  '..nNNN.....NNNNn....',
  '.nNNN........NNNn...',
  'nNNN..........NNNn..',
  'nNN............NNNn.',
  'NNN.............NNN.',
  'KKKK............KKKK',
  'KKK..............KKK',
];

//run gather (knees tucked)
const LEGS_RUN_B = [
  '....NNNNNNNNNN......',
  '....NNNNNNNNNN......',
  '.....nNNNNNNn.......',
  '.....NNNNNNNN.......',
  '.....nNNNNNNn.......',
  '......NNN.NNN.......',
  '......nNN.NNn.......',
  '....KKKKK.KKKK......',
  '......KKK.KKK.......',
];

//jump (knees bent up)
const LEGS_JUMP = [
  '....NNNNN.NNNNN.....',
  '....NNNNNNNNNNN.....',
  '.....NNNNNNNNN......',
  '.....nNNN.NNNn......',
  '....nNNN...NNNn.....',
  '...KKKK.....KKKK....',
  '...KKK.......KKK....',
  '....................',
  '....................',
];

//climb legs (one knee up, alternating)
const LEGS_CLIMB_A = [
  '....NNNNN.NNNNN.....',
  '....NNNNNNNNNNN.....',
  '....nNNNNNNNNn......',
  '...nNNN..NNNNn......',
  '..nNNN....NNNn......',
  '..KKKK.....NNNn.....',
  '..KKK......NNNn.....',
  '..........KKKKK.....',
  '..........KKKK......',
];

const LEGS_CLIMB_B = [
  '....NNNNN.NNNNN.....',
  '....NNNNNNNNNNN.....',
  '.....nNNNNNNNNn.....',
  '.....nNNNN..NNNn....',
  '.....nNNN....NNNn...',
  '.....nNNN.....KKKK..',
  '.....nNNN......KKK..',
  '....KKKKK...........',
  '.....KKKK...........',
];

//---- compose frames: head(10) + torso(9) + legs(9) + 2 padding rows = 30 ----
const PAD = ['....................', '....................'];

const frame = (head, torso, legs) => [...head, ...torso, ...legs, ...PAD];

const FRAMES = [
  frame(HEAD, TORSO_NEUTRAL, LEGS_STAND), //0 idle
  frame(HEAD_BLINK, TORSO_NEUTRAL, LEGS_STAND), //1 idle blink
  frame(HEAD, TORSO_SWING_A, LEGS_WALK_A), //2 walk
  frame(HEAD, TORSO_NEUTRAL, LEGS_PASS), //3 walk
  frame(HEAD, TORSO_SWING_B, LEGS_WALK_B), //4 walk
  frame(HEAD, TORSO_NEUTRAL, LEGS_PASS), //5 walk
  frame(HEAD, TORSO_RUN, LEGS_RUN_A), //6 run
  frame(HEAD, TORSO_RUN, LEGS_RUN_B), //7 run
  frame(HEAD, TORSO_JUMP, LEGS_JUMP), //8 jump
  frame(HEAD_BACK, TORSO_CLIMB_A, LEGS_CLIMB_A), //9 climb
  frame(HEAD_BACK, TORSO_CLIMB_B, LEGS_CLIMB_B), //10 climb
];

export const ANIMS = {
  idle: [0, 0, 0, 0, 0, 0, 0, 1],
  walk: [2, 3, 4, 5],
  run: [6, 7],
  jump: [8],
  climb: [9, 10],
};

const FW = 20;
const FH = 30;
const SCALE = 4;

const sheet = new PNG({ width: FRAMES.length * FW * SCALE, height: FH * SCALE });

FRAMES.forEach((grid, f) => {
  grid.forEach((row, y) => {
    for (let x = 0; x < FW; x++) {
      const c = PALETTE[row[x] ?? '.'];
      if (!c) continue;
      for (let dy = 0; dy < SCALE; dy++) {
        for (let dx = 0; dx < SCALE; dx++) {
          const px = (f * FW + x) * SCALE + dx;
          const py = y * SCALE + dy;
          const i = (py * sheet.width + px) * 4;
          sheet.data[i] = c[0];
          sheet.data[i + 1] = c[1];
          sheet.data[i + 2] = c[2];
          sheet.data[i + 3] = 255;
        }
      }
    }
  });
});

fs.writeFileSync('assets/mascot/mascot-sprites.png', PNG.sync.write(sheet));
fs.writeFileSync(
  'assets/mascot/mascot-sprites.json',
  JSON.stringify({ frameWidth: FW * SCALE, frameHeight: FH * SCALE, frames: FRAMES.length, anims: ANIMS }, null, 2)
);
console.log(`sheet: ${sheet.width}x${sheet.height}, ${FRAMES.length} frames`);

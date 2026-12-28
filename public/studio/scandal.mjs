/* Die Skandale: ganz seltene Sondernummern nach einer komplett hohlen Antwort. Der Server würfelt sie aus, höchstens eine pro Duell.
   revolt: Das Licht geht aus, das Publikum stürmt das Pult, Joachim Jürgen räumt mit Papp-Panzer und Schwimmnudeln auf.
   rocket: Ein Zuschauer hält es nicht mehr aus und verlässt den Planeten. Sein Stuhl bleibt leer, das Loch im Dach auch.
   Alles läuft nach der echten Uhr und lässt sich jederzeit mit clear() abbrechen. */
import { T, Kit, rig, wool, caster, clamp, mix, smooth, spring, disc, star, sin, cos, abs, max, min, PI, TAU, KNIT, FELT, KRAFT, CROCHET, YARN, CORR, PLAIN, PAPER, FOIL } from './wool.mjs';
import { Actor, buildPerson, JOACHIM, PART as B } from './figures.mjs';
import { glyph } from './set.mjs';
const RED = 0xd8432f, GOLD = 0xf2b632, CREAM = 0xfff1d6, INK = 0x1a1518, OLIVE = 0x6f7f45, MOSS = 0x55643a, STEEL = 0xd5dbe2, SKY = 0x4f9ab8, J = 9, RX = 3, RZ = 5, Y = 1;
export const LENGTH = { revolt: 18, rocket: 17.4 };
/* Alles, was jemand in der Hand hält, zeigt bei erhobenem Arm nach oben. */
const inHand = (k, b, fn) => k.group({ bone: b.prop, at: [.53, .47, .08], rot: [PI, 0, 0] }, () => fn(k)), stick = (k, l, c = 0xb8763a) => k.cyl(.04, .045, l, { color: c, mat: KRAFT, seg: 8, at: [0, l / 2 - .3, 0] });
const TOOLS = {
  fork: k => { stick(k, 1.7); k.tube([[-.24, 1.75, 0], [-.22, 1.42, 0], [0, 1.36, 0], [.22, 1.42, 0], [.24, 1.75, 0]], .035, { color: STEEL, mat: FOIL, steps: 14, seg: 6 }); k.tube([[0, 1.3, 0], [0, 1.8, 0]], .035, { color: STEEL, mat: FOIL, steps: 2, seg: 6 }); },
  torch: k => { stick(k, 1.15); k.lathe([[.06, 0], [.13, .16], [.14, .2], [0, .2]], { color: 0x5a3a22, mat: YARN, seg: 12, at: [0, .82, 0] }); k.lathe([[.1, 0], [.19, .14], [.15, .32], [.05, .52], [0, .58]], { color: 0xff7a1e, mat: YARN, glow: 1, seg: 12, at: [0, 1, 0] }); k.lathe([[.06, 0], [.12, .1], [.07, .26], [0, .36]], { color: 0xffe27a, mat: YARN, glow: 1, seg: 10, at: [0, 1.02, .09] }); },
  null: k => { stick(k, 1.3); for (const s of [1, -1]) k.group({ at: [0, 1.3, 0], rot: [0, s > 0 ? PI : 0, 0] }, () => { k.box(1.15, .62, .04, { color: 0xc99a63, mat: KRAFT, bevel: .03 }); glyph(k, '0', .72, 0xc22318, [-.18, 0, .05]); glyph(k, '!', .72, 0xc22318, [.25, 0, .05]); }); },
  pin: k => { k.cyl(.12, .12, .75, { color: 0xe2b070, mat: KRAFT, seg: 14, at: [0, .55, 0], bevel: .03 }); for (const y of [.08, 1.02]) k.cyl(.045, .045, .2, { color: 0xb8763a, mat: KRAFT, seg: 8, at: [0, y, 0] }); },
  noodle: c => k => { k.tube([[0, -.2, 0], [0, .5, .02], [.05, 1.2, .05], [.16, 1.85, .1]], .13, { color: c, mat: FELT, steps: 14, seg: 12 }); k.ball(.05, .02, .05, { color: INK, seg: 8, at: [.165, 1.9, .1] }); },
  case: k => { k.group({ at: [0, .34, 0] }, () => { k.box(.2, .5, .8, { color: 0x8a4a2b, mat: FELT, bevel: .05 }); for (const z of [-.22, .22]) k.box(.22, .52, .07, { color: GOLD, mat: FELT, at: [0, 0, z] }); k.tube([[0, -.24, -.13], [0, -.35, 0], [0, -.24, .13]], .03, { color: INK, mat: YARN, steps: 8, seg: 6 }); }); },
};
const FOLK = [
  { tool: 'fork', skin: 0xeab18a, hair: 0x8a4a2b, style: 'kurz', shirt: 0xb0532f, stripe: 0xf2d9a0, stripes: true, beard: 0x8a4a2b }, { tool: 'torch', skin: 0xf6c9a4, hair: 0xe7e0d2, style: 'dutt', shirt: 0x7a5fb0, stripes: false, glasses: true },
  { tool: 'null', skin: 0x9a6242, hair: 0x2f2430, style: 'afro', shirt: 0xf2b632, stripes: true, stripe: 0xd8432f }, { tool: 'pin', skin: 0xf9d8bd, hair: 0xc9543a, style: 'zoepfe', shirt: 0x4f8f7a, stripes: true, stripe: CREAM },
  { tool: 'torch', skin: 0xc98a5f, hair: 0x2f2430, style: 'beanie', shirt: 0x2f7fc4, stripes: true, stripe: 0xffffff, accent: RED }, { tool: 'fork', skin: 0x7d4c33, hair: 0x2f2430, style: 'iro', shirt: 0xd86a8a, stripes: false, accent: GOLD },
].map(l => ({ pants: 0x3a4258, accent: GOLD, accent2: CREAM, ...l, extra(k, b) { inHand(k, b, TOOLS[l.tool]); if (l.beard) k.ball(.42, .3, .26, { color: l.beard, mat: YARN, bone: b.head, at: [0, 1.46, .34], seg: 14 }); } }));
const SECURITY = c => ({ skin: c.skin, hair: 0x2f2430, style: 'glatze', shirt: 0x23263a, stripes: false, pants: 0x23263a, shoe: 0x111111, accent: 0x23263a, accent2: 0xffe14d, extra(k, b) {
  // Warnweste, Sonnenbrille, Knopf im Ohr und eine Schwimmnudel
  for (const s of [-1, 1]) k.patch(8, 10, (u, v) => { const y = .55 + v * .68, a = s * (.3 + u * 1.9), r = .5 * (1 - (v - .1) ** 2 * .42) + .015; return [sin(a) * r, y, cos(a) * r * .87]; }, { color: 0xffd91e, mat: FELT, bone: b.body, inside: s < 0, paint: (x, y) => y > .8 && y < .92 ? 0xe9eef5 : 0xffd91e });
  for (const s of [-1, 1]) k.box(.34, .2, .06, { color: INK, mat: FOIL, bevel: .06, bone: b.head, at: [s * .22, 1.94, .67], rot: [0, s * .25, 0] }); k.box(.16, .05, .05, { color: INK, mat: FOIL, bone: b.head, at: [0, 1.96, .72] });
  k.tube([[.69, 1.82, .05], [.62, 1.6, .16], [.5, 1.36, .2]], .02, { color: 0xffffff, mat: PLAIN, bone: b.head, steps: 8, seg: 5 }); inHand(k, b, TOOLS.noodle(c.noodle)); } });
const GUARDS = [{ skin: 0xc98a5f, noodle: 0xff5fa8 }, { skin: 0xf0c3a6, noodle: 0x4fd06a }];
/* Joachim Jürgen im Einsatz: Kochtopf auf dem Kopf, Fliegerbrille, Megafon */
const MAJOR = { ...JOACHIM, style: 'flach', shirt: OLIVE, cuff: MOSS, extra(k, b) {
  k.ring(.35, .09, { color: CREAM, mat: KNIT, bone: b.body, at: [0, 1.27, .02], steps: 24, seg: 8 }); for (const s of [-1, 1]) { k.tube([[0, 1.695, .64], [s * .13, 1.665, .635], [s * .27, 1.68, .56], [s * .35, 1.78, .5]], t => .068 - t * .04, { color: 0x3d231b, mat: YARN, st: .2, bone: b.head, steps: 14, seg: 9 }); k.box(.22, .1, .16, { color: GOLD, mat: YARN, bone: b.body, bevel: .03, at: [s * .36, 1.23, 0], rot: [0, 0, -s * .35] }); }
  for (let i = 0; i < 5; i++) { k.box(.075, .13, .02, { color: [RED, SKY, GOLD][i % 3], mat: FELT, bone: b.body, at: [-.3 + (i % 3) * .1, 1.02 - (i > 2) * .19, .41 + (i % 3) * .02] }); k.cyl(.045, .045, .03, { color: GOLD, mat: FOIL, bone: b.body, seg: 10, at: [-.3 + (i % 3) * .1, .93 - (i > 2) * .19, .425 + (i % 3) * .02], rot: [PI / 2, 0, 0] }); }
  k.group({ bone: b.top, at: [0, 2.12, -.02], rot: [-.1, 0, .07] }, () => { k.lathe([[.71, 0], [.73, .03], [.7, .06], [.69, .5], [.6, .58], [0, .6]], { color: STEEL, mat: FOIL, seg: 34 }); for (const s of [-1, 1]) k.tube([[s * .7, .3, -.12], [s * .9, .3, -.1], [s * .9, .3, .1], [s * .7, .3, .12]], .045, { color: INK, mat: YARN, steps: 12, seg: 7 }); k.cut(star(.17, .45), .04, { color: RED, mat: FELT, at: [0, .32, .7] }); });
  for (const s of [-1, 1]) k.group({ bone: b.top, at: [s * .22, 2.2, .7], rot: [-.25 + PI / 2, 0, 0] }, () => { k.cyl(.17, .17, .09, { color: 0x5a3a22, mat: FELT, seg: 18 }); k.cyl(.13, .13, .1, { color: 0x9fdcff, mat: FOIL, seg: 18, at: [0, .01, 0] }); });
  k.group({ bone: b.prop, at: [.45, .4, .02], rot: [-PI / 2, 0, 0] }, () => { k.lathe([[.06, -.3], [.08, -.26], [.1, 0], [.17, .3], [.36, .66], [.38, .68]], { color: RED, mat: FELT, seg: 24 }); k.cyl(.32, .32, .02, { color: INK, seg: 20, at: [0, .62, 0] }); k.ring(.37, .035, { color: CREAM, mat: YARN, at: [0, .68, 0], steps: 24, seg: 7 }); }); } };
const FUGITIVE = { skin: 0xf3b79a, hair: 0x5b3524, style: 'glatze', shirt: 0x3f6f8f, stripes: true, stripe: CREAM, pants: 0x4a3440, accent: GOLD, accent2: CREAM, glasses: true, extra(k, b) { inHand(k, b, TOOLS.case); k.tube([[-.2, 1.66, .54], [0, 1.71, .63], [.2, 1.66, .54]], .065, { color: 0x5b3524, bone: b.head, steps: 8, seg: 7 }); for (const s of [-1, 1]) k.ball(.16, .2, .3, { color: 0x5b3524, mat: YARN, bone: b.head, seg: 10, at: [s * .62, 1.95, -.12] }); } };

/* ---------- Requisiten: je höchstens 19 Teile an eigenen Knochen ---------- */
const puff = (k, c = 0xe9dfce, d = 0xfff6e6) => { k.ball(.62, .54, .56, { color: c, mat: YARN, st: .4, seg: 14 }); k.ball(.4, undefined, undefined, { color: d, mat: YARN, st: .4, seg: 11, at: [-.42, .2, .16] }); k.ball(.36, undefined, undefined, { color: d, mat: YARN, st: .4, seg: 11, at: [.4, .1, .22] }); };
const shoe = (k, c = RED) => { k.ball(.2, .17, .36, { color: c, mat: FELT, seg: 14, at: [0, 0, .1] }); k.cyl(.17, .2, .3, { color: c, mat: FELT, seg: 14, at: [0, .2, -.1] }); k.box(.38, .07, .7, { color: INK, mat: PLAIN, bevel: .03, at: [0, -.15, .07] }); k.ring(.17, .045, { color: CREAM, mat: KNIT, at: [0, .36, -.1], steps: 16, seg: 6 }); };
const fist = (k, c) => { k.tube([[0, -.75, 0], [0, -.2, 0]], .15, { color: c, mat: KNIT, steps: 4, seg: 10 }); k.ball(.24, .22, .22, { color: 0xeab18a, mat: CROCHET, st: .26, seg: 14 }); };
/* Prügelwolke wie im Comic: Wattebäusche, Fäuste, Schuhe, dazu Topf und Sterne für danach */
const BRAWL = [...Array.from({ length: 9 }, (_, i) => k => puff(k, i % 3 ? 0xe9dfce : 0xd9ccb8)), k => fist(k, RED), k => fist(k, SKY), k => shoe(k), k => shoe(k, 0x2f7fc4),
  k => { k.lathe([[.62, 0], [.66, .02], [.62, .06], [.6, .44], [.5, .5], [0, .52]], { color: 0xc4552f, mat: FOIL, seg: 28 }); k.cyl(.045, .05, .8, { color: INK, mat: KRAFT, seg: 9, at: [.98, .3, 0], rot: [0, 0, PI / 2 - .1] }); },
  ...Array.from({ length: 5 }, (_, i) => k => k.cut(star(.2, .45), .07, { color: i % 2 ? 0xffe27a : GOLD, mat: FELT, glow: .45 }))];
/* Panzer aus Pappe und Wolle, fährt nach +z. Knochen: Wanne, Turm, Rohr, Wollkugel, fünf Achsen, Qualm, Fähnchen */
const TANK = [
  k => { k.box(1.9, .55, 2.9, { color: OLIVE, mat: KNIT, st: .5, bevel: .12, at: [0, .88, 0] }); k.box(1.86, .1, 1.1, { color: MOSS, mat: FELT, at: [0, .92, 1.42], rot: [.75, 0, 0], bevel: .03 });
    for (const s of [-1, 1]) {
      k.tube([[s * 1.02, .1, 0], [s * 1.02, .12, 1.1], [s * 1.02, .46, 1.62], [s * 1.02, .84, 1.35], [s * 1.02, .88, 0], [s * 1.02, .84, -1.35], [s * 1.02, .46, -1.62], [s * 1.02, .12, -1.1]], .11, { color: 0x33302c, mat: YARN, steps: 48, seg: 8, loop: true });
      for (let i = 0; i < 26; i++) { const u = i / 26 * TAU, z = clamp(cos(u) * 1.75, -1.5, 1.5), y = .48 + clamp(sin(u) * .75, -.4, .42); k.box(.5, .1, .16, { color: i % 2 ? 0x4a453e : 0x33302c, mat: CORR, bevel: .02, at: [s * 1.04, y, z], rot: [-Math.atan2(sin(u) * .5, cos(u)) + PI / 2, 0, 0] }); }
      k.box(.56, .07, 3.1, { color: MOSS, mat: FELT, bevel: .03, at: [s * 1.03, 1.03, 0] }); k.ball(.15, .15, .08, { color: 0xfff3b0, glow: 1, mat: PLAIN, seg: 14, at: [s * .62, .9, 1.5] });
    }
    for (const [x, z, c] of [[-.7, -.9, RED], [.72, -.4, GOLD], [-.74, .7, SKY]]) k.cut(disc(.17, 12), .05, { color: c, mat: FELT, at: [x, 1.17, z], rot: [-PI / 2, 0, 0] }); k.box(.62, .3, .05, { color: CREAM, mat: PAPER, at: [0, .78, 1.52], bevel: .02 }); [...'007'].forEach((c, i) => glyph(k, c, .22, INK, [(i - 1) * .17, .78, 1.56])); },
  k => { k.lathe([[.92, 1.12], [.95, 1.2], [.86, 1.62], [.66, 1.74], [.62, 1.74]], { color: OLIVE, mat: KNIT, st: .5, seg: 34 }); k.ring(.64, .07, { color: MOSS, mat: YARN, at: [0, 1.75, 0], steps: 32, seg: 8 }); k.cut(star(.26, .45), .06, { color: GOLD, mat: FELT, at: [.86, 1.42, 0], rot: [0, PI / 2, .1] }); k.cut(star(.26, .45), .06, { color: GOLD, mat: FELT, at: [-.86, 1.42, 0], rot: [0, -PI / 2, .1] }); k.ball(.3, .27, .3, { color: MOSS, mat: CROCHET, seg: 16, at: [0, 1.4, .84] }); },
  k => { k.cyl(.17, .15, 1.5, { color: 0xc99a63, mat: CORR, seg: 20, at: [0, 1.4, 1.7], rot: [PI / 2, 0, 0] }); for (const [z, c] of [[1.25, RED], [1.8, CREAM], [2.42, RED]]) k.ring(.18, .055, { color: c, mat: YARN, at: [0, 1.4, z], rot: [PI / 2, 0, 0], steps: 20, seg: 7 }); k.cyl(.13, .13, .02, { color: INK, seg: 16, at: [0, 1.4, 2.46], rot: [PI / 2, 0, 0] }); },
  k => { k.ball(.46, undefined, undefined, { color: 0xe8567a, mat: YARN, st: .3, seg: 20 }); for (let i = 0; i < 6; i++) k.ring(.45, .035, { color: i % 2 ? 0xf6a0b6 : 0xc93a60, mat: YARN, steps: 28, seg: 6, rot: [i * .9, i * .5, i * 1.3] }); },
  ...[-1.1, -.55, 0, .55, 1.1].map(() => k => { for (const s of [-1, 1]) k.group({ at: [s * 1.24, 0, 0], rot: [0, 0, PI / 2] }, () => { k.cyl(.25, .25, .1, { color: 0xc99a63, mat: CORR, seg: 18 }); k.box(.44, .12, .07, { color: RED, mat: FELT }); k.box(.07, .12, .44, { color: RED, mat: FELT }); k.ball(.08, undefined, undefined, { color: GOLD, mat: YARN, seg: 9 }); }); }),
  ...Array.from({ length: 6 }, (_, i) => k => puff(k, i % 2 ? 0xf6c4d2 : 0xe9dfce)),
  k => { k.cyl(.02, .02, 1.5, { color: STEEL, mat: FOIL, seg: 6, at: [0, .75, 0] }); k.cut([[0, 0], [.75, .2], [0, .42]], .03, { color: RED, mat: FELT, at: [0, 1.05, 0] }); },
];
/* Die Rakete: rundlich, geringelt, drei Finnen. Knochen: Rumpf, Flammen, Qualm, Gesicht im Bullauge, Dachpappe, Schuh */
const ROCKET = [
  k => { k.lathe([[0, .42], [.46, .42], [.68, .62], [.82, 1.2], [.84, 2.2], [.78, 2.9], [.7, 3.2]], { color: CREAM, mat: KNIT, st: .5, seg: 36, paint: (x, y) => y > 1.05 && y < 1.3 || y > 2.95 && y < 3.12 ? SKY : CREAM }); k.lathe([[.72, 3.18], [.7, 3.3], [.56, 3.72], [.32, 4.06], [.1, 4.2], [0, 4.22]], { color: RED, mat: CROCHET, st: .4, seg: 34 }); k.ring(.73, .07, { color: GOLD, mat: YARN, at: [0, 3.2, 0], steps: 34, seg: 8 }); k.cyl(.025, .025, .4, { color: STEEL, mat: FOIL, seg: 6, at: [0, 4.38, 0] }); k.ball(.09, undefined, undefined, { color: GOLD, mat: YARN, glow: .5, seg: 10, at: [0, 4.62, 0] });
    k.lathe([[.3, .1], [.42, .16], [.36, .44]], { color: 0x4a453e, mat: FOIL, seg: 24 }); for (let i = 0; i < 3; i++) { const a = PI / 6 + i / 3 * TAU; k.group({ rot: [0, a, 0] }, () => k.cut([[.6, 1.5], [1.2, .75], [1.36, .02], [1.05, .1], [.62, .55]], .16, { color: RED, mat: FELT, edge: 0xa62c20 })); }
    k.group({ at: [0, 2.2, .8], rot: [PI / 2, 0, 0] }, () => { k.ring(.38, .09, { color: GOLD, mat: YARN, steps: 30, seg: 9 }); k.cyl(.37, .37, .1, { color: 0x223a5a, mat: FELT, seg: 26, at: [0, .05, 0] }); }); for (let i = 0; i < 5; i++) k.ball(.045, .045, .03, { color: GOLD, mat: PLAIN, seg: 8, at: [sin((i - 2) * .32) * .83, 1.62, cos((i - 2) * .32) * .83] }); },
  k => k.lathe([[.32, 0], [.5, -.35], [.4, -.95], [.16, -1.6], [0, -1.8]], { color: 0xff6a1e, mat: YARN, glow: 1, seg: 18, side: 2 }), k => k.lathe([[.2, 0], [.3, -.3], [.18, -.8], [0, -1.15]], { color: 0xffe27a, mat: YARN, glow: 1, seg: 14, at: [0, 0, .16] }),
  ...Array.from({ length: 8 }, (_, i) => k => puff(k, i % 2 ? 0xdcd6d0 : 0xf4efe6, 0xffffff)),
  k => { k.ball(.29, .29, .1, { color: 0xf3b79a, mat: CROCHET, st: .24, seg: 18 }); for (const s of [-1, 1]) { k.ball(.04, .05, .03, { color: INK, seg: 8, at: [s * .1, .06, .1] }); k.ring(.075, .012, { color: INK, at: [s * .1, .06, .11], rot: [PI / 2, 0, 0], steps: 14, seg: 5 }); } k.tube([[-.13, -.06, .1], [0, -.03, .13], [.13, -.06, .1]], .035, { color: 0x5b3524, mat: YARN, steps: 7, seg: 6 }); },
  ...Array.from({ length: 6 }, (_, i) => k => k.cut([[-.5, -.2], [-.1, -.36], [.45, -.22], [.52, .16], [.1, .34], [-.38, .26]].map(([x, y]) => [x * (.7 + i * .09), y * (1.2 - i * .06)]), .09, { color: i % 2 ? 0xc99a63 : 0x8a6238, mat: i % 2 ? CORR : KRAFT, edge: 0xe9c48a })), k => k.group({ scale: 1.25 }, () => shoe(k, 0x8a4a2b)),
];
const ROOF = [0, 21, -15], hash = n => { const v = sin(n * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); }, turnTo = (dx, dz) => Math.atan2(dx, dz);
const ANGRY = [0, 0, 1.25, -.06], OUCH = [0, 0, .7, -.05], COOL = [1, 0, 0, -.03];

/* o: players, host, crowd, x und z der Pulte, shake(kraft), play(klang, { gain, rate }), cut(einstellung, sekunden), focus(wer), mood(art, sekunden), confetti(sekunden) */
export function createScandal(scene, shadows, o) {
  const { players, host, crowd } = o, clock = () => performance.now() / 1000, props = {}, v = new T.Vector3(); let now = null, mob = null, guards, runner, major, banner, hole = null, saved = null, gone = null;
  function make(list) {
    const k = new Kit(), joints = [[-1, 0, 0, 0]], old = Kit.detail; Kit.detail = .8; try { list.forEach((fn, i) => { joints.push([0, 0, 0, 0]); k.group({ bone: i + 1 }, () => fn(k)); }); } finally { Kit.detail = old; }
    const bones = rig(joints), g = k.build(), mesh = new T.Mesh(g, wool({ rig: bones.out, side: 2 })), shade = new T.Mesh(g, caster(bones.out)); mesh.frustumCulled = shade.frustumCulled = false; mesh.visible = shade.visible = false; shade.matrixAutoUpdate = false; shade.matrixWorld = mesh.matrixWorld; scene.add(mesh); shadows.add(shade);
    return { bones, mesh, shade, n: list.length, put(i, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, sy = s, sz = s) { bones.pose.set([x, y, z, rx, ry, rz, s, sy, sz], (i + 1) * J); }, show(on) { mesh.visible = shade.visible = on; }, wipe() { for (let i = 1; i <= list.length; i++) bones.pose.fill(0, i * J + 6, i * J + 9); } };
  }
  const person = (look, size) => { const old = Kit.detail; Kit.detail = .62; let a; try { a = new Actor(look.isBufferGeometry ? look : buildPerson(look)); } finally { Kit.detail = old; } a.group.scale.setScalar(size); a.group.visible = a.caster.visible = false; scene.add(a.group); shadows.add(a.caster); return a; };
  const show = (a, on) => { a.group.visible = a.caster.visible = on; };
  /* Stellt eine Figur hin. Gedreht wird um die Hüfte, damit Purzelbäume rund aussehen. */
  function place(a, x, y, z, yaw, flip = 0) { const c = a.group.scale.y; a.group.rotation.set(flip, yaw, 0, 'YXZ'); a.group.position.set(x - sin(yaw) * sin(flip) * c, y + c * (1 - cos(flip)), z - cos(yaw) * sin(flip) * c); }
  // Haltungen
  const legs = (set, add, t, speed, k = 1) => { const w = sin(t * speed); set(B.legL, RX, w * k); set(B.legR, RX, -w * k); add(B.root, Y, abs(cos(t * speed)) * .16 * k); return w; };
  const POSES = {
    rage(t, set, add, arm, a) { arm(1, -2.7 + sin(t * 11 + a.seed) * .32, .16, -.2); arm(-1, -2.2 + sin(t * 13 + a.seed) * .5, .3, -.9); add(B.root, Y, abs(sin(t * 7 + a.seed)) * .3); add(B.head, RX, -.12); a.mood = ANGRY; },
    charge(t, set, add, arm, a) { const w = legs(set, add, t + a.seed, 14); arm(1, -2.6 + w * .15, .14, -.2); arm(-1, w * .9, .2, -1); add(B.body, RX, .24); a.mood = ANGRY; },
    hold(t, set, add, arm, a) { for (const s of [-1, 1]) arm(s, -2.85 + sin(t * 9 + a.seed) * .06, .1, -.1); add(B.root, Y, abs(sin(t * 7)) * .2); a.mood = ANGRY; },
    fly(t, set, add, arm, a) { for (const s of [-1, 1]) arm(s, -2.2 + sin(t * 19 + s) * .5, .8, -.2); set(B.legL, RX, sin(t * 17) * .9); set(B.legR, RX, -sin(t * 17) * .9); a.mood = OUCH; },
    sit(t, set, add, arm, a) { set(B.legL, RX, -1.45); set(B.legR, RX, -1.45); add(B.root, Y, -.36); arm(1, -2.1, -.3, -1.5); arm(-1, -2.1, -.3, -1.5); add(B.head, RZ, sin(t * 6 + a.seed) * .2); a.mood = OUCH; },
    flee(t, set, add, arm, a) { legs(set, add, t + a.seed, 17, 1.15); for (const s of [-1, 1]) arm(s, -2.75 + sin(t * 15 + s + a.seed) * .35, .35, -.2); add(B.body, RX, .12); a.mood = OUCH; },
    march(t, set, add, arm, a) { const w = legs(set, add, t + a.seed, 10, .8); arm(1, -2.3, .12, -.2); arm(-1, w * .8, .15, -.9); a.mood = COOL; },
    guard(t, set, add, arm, a) { arm(1, -1.3 + sin(t * 8) * .12, -.3, -.9); arm(-1, -.5, .5, -1.7); a.mood = COOL; },
    bonk(t, set, add, arm, a) { const b = abs(sin(t * 7 + a.seed)); legs(set, add, t, 12, .7); arm(1, -2.9 + b * 1.9, .1, -.15); arm(-1, -.8, .3, -1); add(B.body, RX, .1 + b * .22); a.mood = COOL; },
    suitcase(t, set, add, arm, a) { const w = legs(set, add, t, 13); arm(1, -.15 + w * .15, .22, -.1); arm(-1, -w, .2, -1.1); add(B.body, RX, .2); a.mood = ANGRY; },
    scold(t, set, add, arm, a) { arm(1, -.1, .22, -.1); arm(-1, -2.35 + sin(t * 12) * .28, .22, -.6); add(B.root, Y, .25 + abs(sin(t * 6)) * .12); add(B.head, RX, -.1); add(B.head, RZ, sin(t * 7) * .1); a.mood = [0, 0, .6 + .6 * abs(sin(t * 12)), -.06]; },
  };
  const wear = (a, pose) => { if (a.pose === pose) return; a.pose = pose; a.idle = (t, set, add, arm) => POSES[pose](t, set, add, arm, a); };
  function sheet() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 208; const g = c.getContext('2d'), map = new T.CanvasTexture(c), draw = () => { g.fillStyle = '#efe3c8'; g.fillRect(0, 0, 1024, 208); g.strokeStyle = '#c22318'; g.lineWidth = 9; g.setLineDash([30, 16]); g.strokeRect(12, 12, 1000, 184); g.fillStyle = '#b3221a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 92px Anybody, sans-serif'; g.fillText('WIR SIND DAS PUBLIKUM!', 512, 110, 940); map.needsUpdate = true; }; draw(); document.fonts?.load('900 92px Anybody').then(draw).catch(() => {});
    const m = new T.Mesh(new T.PlaneGeometry(4.3, .88), new T.MeshBasicMaterial({ map, side: 2, color: 0xb8b0a8 })); m.visible = false; scene.add(m); return m;
  }
  /* Baut nur, was gleich gebraucht wird. Der Umbau passiert, während es gerade dunkel wird. */
  function cast(kind) {
    if (kind === 'revolt' && !mob) { mob = FOLK.map(l => person(l, .84)); mob.push(person(mob[2].group.geometry, .84), person(mob[0].group.geometry, .84)); guards = GUARDS.map(c => person(SECURITY(c), .98)); major = buildPerson(MAJOR); banner = sheet(); props.brawl = make(BRAWL); props.tank = make(TANK); }
    if (kind === 'rocket' && !runner) { runner = person(FUGITIVE, .86); props.rocket = make(ROCKET); const k = new Kit(); k.cut(star(3.1, .8, 13), .1, { color: 0x8a6238, mat: KRAFT, glow: .35 }); k.cut(star(2.6, .8, 13, .2), .1, { color: 0x86d0f5, mat: FELT, glow: 1, at: [0, 0, .12] }); k.ball(.6, .6, .1, { color: 0xffdf6a, mat: YARN, glow: 1, seg: 20, at: [-.9, .8, .25] }); for (const [x, y, r] of [[.5, -.5, .5], [1, -.42, .4], [.05, -.55, .36]]) k.ball(r, r * .75, .12, { color: 0xffffff, mat: YARN, glow: .9, seg: 14, at: [x, y, .3] }); hole = new T.Mesh(k.build(), wool({ shadow: false, side: 2 })); hole.position.set(...ROOF); hole.visible = false; scene.add(hole); }
  }
  const seatsFor = side => { const own = crowd.seats.filter(s => s.side === side && s.row < 2 && abs(s.ang) < 1.34).sort((a, b) => abs(a.ang) - abs(b.ang)); return Array.from({ length: 8 }, (_, i) => own[Math.round((i + .5) / 8 * (own.length - 1))]).map(s => ({ id: s.id, x: s.x, y: s.y + .25, z: s.z, yaw: turnTo(-s.x, 1.5 - s.z) })); };
  const arc = (p, q, u, h) => [mix(p[0], q[0], u), mix(p[1], q[1], u) + 4 * h * u * (1 - u), mix(p[2], q[2], u)];
  const dress = on => { if (on) { host.plain ||= host.group.geometry; saved ||= host.group.geometry; host.group.geometry = host.caster.geometry = major; } else if (saved) { host.group.geometry = host.caster.geometry = host.iced ? saved : host.wear || host.plain; saved = null; } };

  const BANG = 12.7, LAND = [[.5, 2.2], [1.6, 3.6], [2.6, 4.6], [4.7, 4.5], [6.4, 3.3], [7.2, 1.3], [2, -1], [6.7, -1.3]];
  const PLAY = {
    revolt(a, t, dt, n) {
      const { side, by } = n, X = side * o.x, cx = X, cz = o.z + .5, p = players[by], hit = n.hit, tank = props.tank, brawl = props.brawl; brawl.wipe(); tank.wipe();
      hit('dark', 0, () => { o.play('lights-off', { gain: 1 }); o.focus('h'); o.cut('hostWide', .1); o.mood('gasp', 1.6); });
      hit('rage', 1.7, () => o.mood('rage', 11)); hit('crowd', 3.1, () => { const c = n.seats[3]; o.aim([side * 6.3, 3.1, .2], [mix(c.x, side * 8, .6), c.y + .9, mix(c.z, -6.6, .6)], 44, 3.1); o.focus(null); o.play('revolt-mob', { gain: .8 }); }); hit('storm', 4.25, () => { o.cut('riot' + by, .1); o.shake(.3); }); hit('brawl', 6.6, () => { o.play('revolt-brawl', { gain: .9 }); o.shake(.6); });
      hit('tank', 9.2, () => { o.cut('duel', .9); o.play('revolt-tank', { gain: 2.4 }); }); hit('major', 10.6, () => { o.focus('h'); o.cut('tank' + by, .1); }); hit('aim', 12.1, () => { o.focus(null); o.cut('riot' + by, .1); });
      hit('bang', BANG, () => { o.play('cannon', { gain: 1 }); o.play('revolt-boom', { gain: 1.6 }); o.shake(2.2); o.confetti(5.5); p.jolt = t; p.play('hit', t); }); hit('chase', 14.2, () => { o.cut('duel', .1); o.play('revolt-bonk', { gain: .9 }); o.mood('laugh', 3); }); hit('calm', 15.6, () => { o.focus('h'); o.cut('hostWide', 1); o.mood('clap', 3); });
      // Joachim Jürgen türmt vom Podest, kommt im Panzer wieder und hüpft am Ende zurück
      const drive = smooth(9.3, 11.7, a), leave = smooth(15.3, 17.4, a) ** 1.4, tx = side * mix(-13, -2.35, drive) - side * leave * 11, tz = 4.15, yaw = turnTo(side, 0), roll = a < 11.7 || leave > 0, kick = a > BANG ? Math.exp(-(a - BANG) * 5) : 0, bx = tx - side * kick * .5, by0 = roll ? abs(sin(t * 15)) * .035 : 0, aimYaw = smooth(11.6, 12.4, a) * side * .62, S = .98;
      if (a > 9.3 && a < 17.5) {
        // Alles in Panzermaßen, das Netz selbst wird gefahren und gedreht. F rechnet nach draußen, G nach drinnen.
        const c = cos(yaw), s = sin(yaw), F = (x, y, z) => [bx + (c * x + s * z) * S, by0 + y * S, tz + (c * z - s * x) * S], G = ([x, y, z]) => [(c * (x - bx) - s * (z - tz)) / S, (y - by0) / S, (s * (x - bx) + c * (z - tz)) / S], pitch = roll ? sin(t * 9) * .02 : -kick * .12;
        tank.mesh.position.set(bx, by0, tz); tank.mesh.rotation.set(pitch, yaw, 0, 'YXZ'); tank.mesh.scale.setScalar(S); tank.put(0, 0, 0, 0); tank.put(1, 0, 0, 0, 0, aimYaw, sin(t * 11) * .01); tank.put(2, sin(aimYaw) * -kick * .4, 0, cos(aimYaw) * -kick * .4, 0, aimYaw);
        [-1.1, -.55, 0, .55, 1.1].forEach((z, i) => tank.put(4 + i, 0, .42, z, roll ? (leave > 0 ? -7 : 7) * t : 0)); tank.put(15, -.7, 1.1, -1.3, 0, PI / 2 + sin(t * 8) * .3, sin(t * 6) * .08);
        for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; if (roll) tank.put(9 + i, sin(i * 3) * .4, .5 + u * .9, -1.7 - u * 1.2, 0, u * 2, i, (.15 + u * .45) * (1 - smooth(.6, 1, u))); }
        const tip = [sin(aimYaw) * 2.6, 1.4, cos(aimYaw) * 2.6], goal = G([cx, 1.3, cz]), f = a - BANG + .16; if (f > 0 && f < .3) tank.put(3, ...arc(tip, goal, f / .3, .35), t * 12, t * 9, 0, .9);
        if (f > 0 && f < 1.1) for (let i = 0; i < 3; i++) tank.put(12 + i, tip[0] + (goal[0] - tip[0]) * f * .3 + (i - 1) * f, tip[1] + f * (.4 + i * .3), tip[2] + f * (1.2 + i * .5), i, f * 2, 0, sin(clamp(f / 1.1) * PI) * (.45 + i * .12)); n.tank = F(0, .98, -.05); n.tankYaw = yaw + aimYaw * .8;
      }
      tank.show(a > 9.3 && a < 17.5);
      // Der Spieler sieht sie kommen
      if (a > 4 && a < 6.6) p.panic = smooth(4, 4.4, a); else if (a >= 6.6 && a < 7) p.panic = 0;
      // Der Mob
      const C = [cx, 1.2, cz];
      mob.forEach((m, i) => {
        const h = n.seats[i], H = [h.x, h.y, h.z], go = 3.7 + i * .14, E = [side * (6.9 + (i % 3) * .75), 0, .2 + (i * 5 % 8) * .5], ring = i / 6 * TAU, R = i < 6 ? [cx + sin(ring) * 1.3, 0, cz + cos(ring) * 1.1] : [cx + (i === 6 ? -2.1 : 2.1), 0, -.55], L = [side * LAND[i][0], 0, LAND[i][1]], up = BANG + .02 + (i % 3) * .05, air = 1 + (i % 4) * .09, run = BANG + 1.75 + i * .08;
        let on = a > .5, P = H, face = h.yaw, flip = 0, pose = 'rage'; const j1 = clamp((a - go) / .8), j2 = clamp((a - go - .8) / 1.15);
        if (a > go) { if (j1 < 1) { P = arc(H, E, j1, 2.4); face = turnTo(-side, .5); pose = 'fly'; } else if (j2 < 1) { P = [mix(E[0], R[0], j2), 0, mix(E[2], R[2], j2)]; face = turnTo(R[0] - E[0], R[2] - E[2]); pose = 'charge'; } else if (a < up) { P = R; if (i < 6) on = false; else { pose = 'hold'; face = 0; } } }
        if (a >= up) { const u = clamp((a - up) / air), from = i < 6 ? C : [R[0], .4, R[2]]; on = true; face = turnTo(L[0] - from[0] || .1, L[2] - from[2]); if (u < 1) { P = arc(from, L, u, 2.6 + hash(i) * 1.5); flip = -u * TAU * (i % 2 ? 1 : 2); pose = 'fly'; } else if (a < run) { P = L; pose = 'sit'; hit('plumps' + i, up + air, () => { if (i % 2 === 0) o.play('hit', { gain: .35, rate: 1.1 + i * .06 }); o.shake(.2); }); }
          else { const f1 = clamp((a - run) / 1.05), f2 = clamp((a - run - 1.05) / .5); pose = 'flee'; P = f1 < 1 ? [mix(L[0], E[0], f1), 0, mix(L[2], E[2], f1)] : arc(E, H, f2, 1.2); face = f1 < 1 ? turnTo(E[0] - L[0], E[2] - L[2]) : turnTo(H[0] - E[0], H[2] - E[2]); if (f2 >= 1) { on = false; crowd.leave(h.id, false); } } }
        if (on && a < BANG) crowd.leave(h.id); show(m, on); if (!on) return; wear(m, pose); place(m, ...P, face, flip); m.update(t, dt, false);
      });
      const roll2 = smooth(5.9, 6.5, a) * (1 - smooth(BANG, BANG + .25, a)); banner.visible = roll2 > .01; if (banner.visible) { banner.position.set(cx, 4.3 + abs(sin(t * 7)) * .14, -.5); banner.rotation.set(0, 0, sin(t * 6) * .03); banner.scale.set(1, max(.02, roll2), 1); }
      // Security: marschiert neben dem Panzer, verteilt danach Klapse mit der Schwimmnudel
      guards.forEach((g, i) => { const on = a > 9.5 && a < 17.4; show(g, on); if (!on) return; const x0 = side * (-4.7 - i * .2), z0 = i ? 5.3 : 2.75, come = smooth(9.5, 11.9, a), chase = smooth(BANG + .9 + i * .2, BANG + 2.2, a), off = smooth(15.6, 17.4, a), q = i ? [side * 3.4, 3.9] : [side * 5.6, 2.9], x = mix(mix(x0 - side * 9, x0 + side * 1.4, come), q[0], chase) + side * off * 13, z = mix(z0, q[1], chase); wear(g, off > 0 || come < 1 ? 'march' : chase > .8 ? 'bonk' : chase > 0 ? 'march' : 'guard'); place(g, x, 0, z, off > 0 ? turnTo(side, 0) : turnTo(side, chase > .8 ? -.3 + i * .5 : .25)); g.update(t, dt, false); });
      // Prügelwolke
      const grow = spring(clamp((a - 5.9) / .8)), blow = a > BANG ? clamp((a - BANG) / .55) : 0, live = a > 5.9 && a < BANG + .55;
      if (live) { if (a < BANG && a > 6.4 && a - (n.jolt || 0) > .42) { n.jolt = a; p.jolt = t; p.joltSide = -p.joltSide; if (p.act !== 'hit') p.play('hit', t); o.shake(.16); }
        for (let i = 0; i < 9; i++) { const w = i / 9 * TAU + t * (i % 2 ? 1.7 : -1.3), r = (.75 + .28 * sin(t * 9 + i * 2)) * grow * (1 + blow * 2.4), y = 1.95 + sin(i * 2.4 + t * 5) * .85; brawl.put(i, cx + cos(w) * r * 1.45, y + blow * .8, cz + .45 + sin(w) * r * .75, t + i, i, t * 2 + i, grow * (1.32 + .2 * sin(t * 13 + i)) * (1 - blow)); }
        for (let i = 0; i < 4; i++) { const q = (t * 2.3 + i * .27) % 1, w = Math.floor(t * 2.3 + i * .27) * 2.4 + i * 1.7, r = sin(q * PI) * 1.15 + .85; if (a > 6.5 && a < BANG) brawl.put(9 + i, cx + cos(w) * r * 1.25, 2 + sin(w) * r * 1.05, cz + 1.1, 0, 0, w - PI / 2, sin(q * PI) * 1.35); }
        for (let i = 0; i < 5; i++) { const q = (t * 1.5 + i / 5) % 1, w = i * 2.6 + Math.floor(t * 1.5 + i / 5); if (a > 6.5 && a < BANG) brawl.put(14 + i, cx + cos(w) * q * 2.6, 2.2 + q * 1.9 - q * q * .6, cz + 1.1, 0, 0, t * 4 + i, sin(q * PI) * 1.2); } }
      if (a >= BANG) { // Danach: Topf auf dem Kopf, Sterne drumherum
        p.group.updateMatrixWorld(); v.set(...p.rig.point(2, 0, 2.38, 0)).applyMatrix4(p.group.matrixWorld); const d = a - BANG - .9, fade = 1 - smooth(17.2, 17.9, a), dizzy = spring(clamp(d / .6)) * fade; if (d < 0) brawl.put(13, v.x, v.y + d * d * 9, v.z, 0, t * 9, 0, 1); else { brawl.put(13, v.x, v.y - .02, v.z, .1, p.group.rotation.y + .6, .12 + p.rig.pose[2 * J + 5] + Math.exp(-d * 4) * sin(d * 20) * .2, fade); hit('topf', BANG + .9, () => { p.jolt = t; o.play('blank-fisch', { gain: .8, rate: 1.5 }); }); }
        for (let i = 0; i < 5; i++) { const w = t * 4 + i / 5 * TAU; brawl.put(14 + i, v.x + cos(w) * 1.05, v.y + .55 + sin(w * 2) * .08, v.z + sin(w) * 1.05, 0, -w, 0, dizzy); } }
      brawl.show(live || a >= BANG); dress(a > 8.8 && a < 16.2);
      n.dark = (a < .5 ? hash(Math.floor(a * 18)) > .45 ? 1 : .25 : 1) * (1 - smooth(BANG, BANG + 1.6, a)); n.siren = smooth(9.2, 9.6, a) * (1 - smooth(14.8, 15.6, a));
      // Fackelschein: erst auf den Rängen, dann am Pult
      { const q = smooth(4.2, 5.6, a); n.lamp = [mix(side * 7.6, cx, q), mix(-6.2, cz, q), mix(4.4, 3.4, q), (.5 + .12 * sin(t * 17) + .08 * sin(t * 29)) * smooth(1.7, 2.6, a)]; }
    },
    rocket(a, t, dt, n) {
      const { side, by } = n, hit = n.hit, r = props.rocket, p = players[by], h = n.seats[0], H = [h.x, h.y + .35, h.z], pad = [side * 2.15, 0, .5], roof = ROOF, E = [mix(h.x, pad[0], .45), 0, mix(h.z, pad[2], .55)], GO = 11.2, HIT = GO + 1.85; r.wipe();
      hit('dark', 0, () => { o.play('lights-off', { gain: .8 }); o.focus('h'); o.cut('hostWide', .1); o.mood('gasp', 2); }); hit('stand', 2.3, () => { const l = Math.hypot(h.x, 1.5 - h.z), f = 5.4 / l; o.aim([mix(h.x, 0, f), h.y + 1.9, mix(h.z, 1.5, f)], [h.x, h.y + 1.35, h.z], 32, 1.7); o.focus(null); o.mood('gasp', 3); });
      hit('rise', 4.7, () => { o.cut('rocket' + by, .1); o.play('rocket-rise', { gain: .9 }); o.shake(.5); o.mood('tense', 6); }); hit('in', 7.05, () => { o.play('hit', { gain: .5, rate: .8 }); o.shake(.2); }); hit('host', 7.5, () => { o.focus('h'); host.gesture('think', 3, t); }); hit('fire', GO - .75, () => { o.play('rocket-go', { gain: 1 }); o.shake(.8); o.focus(null); });
      hit('look', GO + .85, () => o.cut('rocketUp' + by, .1)); hit('roof', HIT, () => { o.play('rocket-roof', { gain: 1 }); o.shake(2.4); o.mood('gasp', 2.4); gone = h.id; }); hit('back', HIT + 1.05, () => { o.cut('blank' + by, .1); o.focus(by); });
      hit('schuh', HIT + 2, () => { p.jolt = t; p.play('hit', t); o.shake(.5); o.play('blank-fisch', { gain: 1, rate: 1.2 }); o.mood('laugh', 3.4); });
      // Der Flüchtende: schimpfen, rennen, ins Bullauge hechten
      const j = clamp((a - 4.7) / .6), run = clamp((a - 5.3) / 1.15), dive = clamp((a - 6.45) / .6), on = a > .4 && dive < 1; if (a > .4) crowd.leave(h.id); show(runner, on);
      if (on) { let P = H, face = h.yaw, pose = 'scold', flip = 0, s = .86; if (dive > 0) { P = arc([pad[0], 0, pad[2] + 1.7], [pad[0], 1.9, pad[2] + .7], dive, .9); face = PI; pose = 'fly'; flip = dive * 1.3; s = .86 * (1 - dive * .75); } else if (run > 0) { const q = [pad[0], 0, pad[2] + 1.7]; P = [mix(E[0], q[0], run) + sin(run * PI) * side * .9, 0, mix(E[2], q[2], run)]; face = turnTo(q[0] - E[0], q[2] - E[2]); pose = 'suitcase'; } else if (j > 0) { P = arc(H, E, j, 1.5); face = turnTo(E[0] - H[0], E[2] - H[2]); pose = 'fly'; } runner.group.scale.setScalar(s); wear(runner, pose); place(runner, ...P, face, flip); runner.update(t, dt, false); }
      // Rakete: fährt aus dem Boden hoch, rüttelt, hebt ab, bricht durchs Dach
      const path = u => { const s = clamp(u / 1.85) ** 2.3; return [mix(pad[0], roof[0], s ** 1.4), mix(0, roof[1], s), mix(pad[2], roof[2], s ** 1.5), -smooth(0, 1, s) * .85]; }, u = a - GO, rise = (1 - spring(clamp((a - 4.7) / 1.1))) * -5.2, burn = smooth(GO - .75, GO - .2, a), wob = u < 0 ? burn * .035 : .02, [x, y, z, lean] = path(max(0, u)), live = a > 4.7 && a < HIT + .1, X = x + sin(t * 61) * wob, squat = u > -.5 && u < 0 ? sin((u + .5) * 2 * PI) * .1 : 0;
      if (live) { r.put(0, X, y + rise, z, lean, 0, sin(t * 43) * wob, 1 + squat * .6, 1 - squat, 1 + squat * .6); if (a > 7.05) { const q = spring(clamp((a - 7.05) / .4)), c = cos(lean), s = sin(lean); r.put(11, X + sin(t * 2.3) * .03, y + 2.2 * c - .92 * s, z + 2.2 * s + .92 * c, lean, 0, sin(t * 5) * .12, q); } const f = burn * (.55 + smooth(-.1, .5, u) * .8); if (f > 0) for (const i of [1, 2]) r.put(i, X, y + .2, z, lean, t * 3, 0, f, f * (1 + .25 * sin(t * 47 + i * 2)), f); }
      if (a > GO - .75 && a < HIT + 1.4) for (let i = 0; i < 8; i++) { if (i < 5) { const q = (a - GO + .75 - i * .07) / 2.6, w = i / 5 * TAU + .3; if (q > 0 && q < 1) r.put(3 + i, pad[0] + cos(w) * (1 - (1 - q) ** 3) * 3.1, .45 + q * .7, pad[2] + sin(w) * (1 - (1 - q) ** 3) * 1.9, q, w, q * 3, sin(min(1, q * 1.15) * PI) * 1.35); } else { const e = u - (i - 4) * .3; if (u > 0 && e > 0) { const [px, py, pz] = path(e), q = (u - e) / .9; r.put(3 + i, px, py - .8, pz, q * 3, i, 0, (.7 + q * .9) * (1 - smooth(1.6, 2.6, u))); } } }
      if (a > HIT) { hole.visible = true; hole.lookAt(0, 8, -5); const q = spring(clamp((a - HIT) / .5)); hole.scale.setScalar(max(.01, q * 1.45)); }
      // Dachpappe rieselt, dann kommt noch ein Schuh hinterher
      for (let i = 0; i < 6; i++) { const e = a - HIT - .1 - i * .22, fall = 1.5 + hash(i) * .5, u2 = clamp(e / fall); if (e < 0) continue; const X2 = side * (1.2 + hash(i + 3) * 5.4), Z2 = 1.8 + hash(i + 7) * 2.6; r.put(12 + i, X2 + sin(e * 5 + i) * .7 * (1 - u2), mix(12, .06, u2 ** 1.3), Z2, u2 < 1 ? e * 4 : -PI / 2, u2 < 1 ? e * 3 : i, u2 < 1 ? e * 2 : 0, 1); }
      const e = a - HIT - 2, s0 = .7; if (e > -s0) { p.group.updateMatrixWorld(); v.set(...p.rig.point(2, 0, 2.45, 0)).applyMatrix4(p.group.matrixWorld); if (e < 0) r.put(18, v.x, v.y + (e / s0) ** 2 * 7, v.z, e * 9, 0, 0, 1); else { const q = clamp(e / .75), f = e - .75, hop = f > 0 ? abs(cos(f * 6)) * Math.exp(-f * 3) * .5 : 0; r.put(18, v.x - side * q * 2.3, mix(v.y, .2, q * q) + sin(q * PI) * 1.1 + (f > 0 ? hop : 0), mix(v.z, 3.1, q), q * 8.2, q * 2, 0, 1); } }
      r.show(true); n.dark = (a < .4 ? hash(Math.floor(a * 18)) > .45 ? .9 : .2 : .9) * (1 - .45 * smooth(4.5, 5.2, a)) * (1 - smooth(HIT, HIT + .8, a)); n.siren = 0; { const g = runner.group.position, q = dive >= 1 ? 1 : 0; n.lamp = [q ? pad[0] : g.x, q ? pad[2] : g.z, q ? 2 : 1.5, smooth(1.2, 2, a)]; }
      if (a > LENGTH.rocket - .4) { const k = clamp((LENGTH.rocket - a) / .4); for (let i = 12; i < 19; i++) for (const c of [6, 7, 8]) r.bones.pose[(i + 1) * J + c] *= k; }
    },
  };
  return {
    get on() { return Boolean(now); }, get dark() { return now?.dark || 0; }, get siren() { return now?.siren || 0; }, get lamp() { return now?.lamp || [0, 0, 1, 0]; },
    /* Wohin die Sprechblase gehört: zum Flüchtenden, sonst zur Meute. */
    point(camera, w, h) { if (!now || now.a > (now.kind === 'revolt' ? 10.4 : 7)) return null; const m = now.kind === 'rocket' ? runner : mob[now.a < 3.9 ? 3 : 7]; if (!m.group.visible) return null; v.copy(m.group.position); v.y += 2.6 * m.group.scale.y; v.project(camera); return v.z > 1 ? null : { x: (v.x * .5 + .5) * w, y: (.5 - v.y * .5) * h }; },
    play(kind, by, { calm = false } = {}) {
      this.clear(); if (calm || !PLAY[kind]) return; cast(kind); const side = by ? 1 : -1, done = {}, seats = kind === 'rocket' ? seatsFor(side).slice(3, 4) : seatsFor(side);
      now = { kind, by, side, seats, from: clock(), a: 0, dark: 0, siren: 0, hit(id, at, fn) { if (this.a >= at && !done[id]) { done[id] = true; if (this.a < at + .5) fn(); } } }; now.hit = now.hit.bind(now);
    },
    /* Bricht ab und räumt auf. Mit fresh sitzt auch der Geflüchtete wieder da, und das Dach ist dicht. */
    clear(fresh = false) {
      if (now) { for (const a of [...mob || [], ...guards || [], ...runner ? [runner] : []]) show(a, false); for (const p of Object.values(props)) p.show(false); if (banner) banner.visible = false; dress(false); host.group.rotation.y = 0; host.panic = players[now.by].panic = 0; if (now.kind === 'rocket' && now.a > 4) { gone = now.seats[0].id; hole.visible = true; hole.lookAt(0, 8, -5); hole.scale.setScalar(1.45); } now = null; }
      crowd.leave(); if (fresh) { gone = null; if (hole) hole.visible = false; } if (gone !== null) crowd.leave(gone);
    },
    /* Setzt Joachim Jürgen dorthin, wo er in der Nummer gerade steckt. */
    steer() {
      if (now?.kind !== 'revolt') return; const { a, side } = now; if (a < 6.7) return; const g = host.group;
      if (a < 9.2) { const u = clamp((a - 6.7) / 1.7); g.position.set(-side * u * 12, mix(.37, 0, clamp(u * 6)) + abs(sin(a * 13)) * .2, mix(-.75, 2.4, clamp(u * 2))); g.rotation.y = turnTo(-side, .2); host.panic = 1; }
      else if (a < 15.3 && now.tank) { host.panic = 0; g.position.set(...now.tank); g.rotation.y = mix(now.tankYaw, 0, .45); }
      else { host.panic = 0; const u = clamp((a - 15.3) / .75), q = now.tank || [0, .37, -.75]; now.leap ||= [...q]; g.position.set(mix(now.leap[0], 0, u), mix(now.leap[1], .37, u) + sin(u * PI) * 1.9, mix(now.leap[2], -.75, u)); g.rotation.y = u < 1 ? u * TAU : 0; }
    },
    update(t, dt) { if (!now) return; const a = now.a = clock() - now.from; if (a > LENGTH[now.kind]) return this.clear(); PLAY[now.kind](a, t, dt, now); for (const p of Object.values(props)) if (p.mesh.visible) p.bones.solve(); },
  };
}

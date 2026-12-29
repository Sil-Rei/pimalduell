/* Der Kostümfundus. Reim dich!: Im Hinterhof heißt Joachim Jürgen MC JJ. Kappe verkehrt rum, Riesenbrille, Goldkette mit Pi und ein Mikro aus Gold. */
import { KNIT, FELT, CROCHET, YARN, PLAIN, FOIL, PAPER, disc, sin, cos, PI } from './wool.mjs';
import { buildPerson, JOACHIM, CY, face } from './figures.mjs';
import { glyph } from './set.mjs';
const GOLD = 0xf2b632, LILA = 0x7a4ab8, CREAM = 0xfff1d6, INK = 0x1d1a24, BEARD = 0x3d231b;
const RAPPER = { ...JOACHIM, shirt: LILA, stripes: true, stripe: GOLD, cuff: GOLD, pants: 0x2f2a4a, shoe: CREAM,
  extra(k, B) {
    // Schnauzer bleibt, Jacke mit Reißverschluss
    for (const s of [-1, 1]) { k.tube([[0, 1.695, .64], [s * .13, 1.665, .635], [s * .27, 1.68, .56], [s * .35, 1.78, .5]], t => .068 - t * .04, { color: BEARD, mat: YARN, st: .2, bone: B.head, steps: 14, seg: 9 }); k.tube([[s * .06, 1.3, .3], [s * .2, 1.33, .2], [s * .27, 1.36, 0]], .075, { color: GOLD, mat: KNIT, bone: B.body, steps: 8, seg: 8 }); }
    k.tube([[0, 1.24, .32], [0, 1.0, .41], [0, .6, .42]], .02, { color: CREAM, mat: YARN, bone: B.body, steps: 10, seg: 6 });
    // Goldkette, dick wie ein Abschleppseil
    for (let i = 0; i < 17; i++) { const w = (i / 16 * 1.16 - .08) * PI, y = 1.29 - sin(w) * .4; k.ring(.058, .024, { color: i % 2 ? GOLD : 0xffdc6a, mat: FOIL, bone: B.body, at: [-cos(w) * .33, y, .17 + sin(w) * .29], rot: [i % 2 ? PI / 2 : .4, 0, i % 2 ? 0 : PI / 2], steps: 12, seg: 6 }); }
    k.cut(disc(.2, 26), .05, { color: GOLD, mat: FOIL, bone: B.body, at: [0, .76, .5], rot: [-.08, 0, 0] }); k.group({ bone: B.body, at: [0, .77, .54] }, () => glyph(k, 'π', .3, 0xc4202f, [0, 0, 0]));
    // Strickbrille mit Goldrand
    for (const s of [-1, 1]) { k.group({ bone: B.head, at: [s * .24, CY + .04, face(.24, CY + .04, .085)], rot: [-.04, s * .38, 0] }, () => { k.box(.4, .27, .05, { color: GOLD, mat: FOIL, bevel: .05 }); k.box(.34, .21, .06, { color: INK, mat: KNIT, st: .16, at: [0, 0, .012], bevel: .04 }); k.box(.09, .035, .07, { color: 0xffffff, mat: PLAIN, at: [-.08, .05, .016], rot: [0, 0, .5], bevel: .01 }); }); k.tube([[s * .42, CY + .06, .5], [s * .62, CY + .05, .26], [s * .69, CY + .02, .02]], .028, { color: GOLD, mat: FOIL, bone: B.head, steps: 8, seg: 6 }); }
    k.tube([[-.07, CY + .07, .69], [0, CY + .09, .7], [.07, CY + .07, .69]], .028, { color: GOLD, mat: FOIL, bone: B.head, steps: 6, seg: 6 });
    // Kappe, Schirm nach hinten
    k.group({ at: [0, 2.12, -.04], rot: [-.16, 0, .05], bone: B.top }, () => { k.lathe([[.665, 0], [.675, .1], [.62, .32], [.42, .5], [.16, .57], [0, .58]], { color: 0xd8432f, mat: KNIT, st: .34, seg: 32 }); k.ring(.665, .04, { color: 0x9c2a1c, mat: YARN, at: [0, .02, 0], steps: 34, seg: 7 }); k.ball(.06, .045, .06, { color: GOLD, mat: YARN, at: [0, .59, 0], seg: 10 }); k.ball(.46, .05, .46, { color: 0xd8432f, mat: FELT, seg: 24, at: [0, -.02, -.74], rot: [.18, 0, 0] }); k.box(.34, .14, .04, { color: GOLD, mat: FELT, at: [0, .14, .655], rot: [-.1, 0, 0], bevel: .02 }); });
    k.group({ bone: B.prop, at: [.52, .44, .12], rot: [.35, 0, .1] }, () => { k.cyl(.05, .06, .34, { color: GOLD, mat: FOIL, seg: 12 }); k.ball(.15, undefined, undefined, { color: 0xffdc6a, mat: CROCHET, st: .18, seg: 16, at: [0, .27, 0] }); k.ring(.125, .025, { color: CREAM, mat: PLAIN, at: [0, .19, 0], steps: 18, seg: 6 }); });
    for (let i = 0; i < 2; i++) k.ring(.06, .025, { color: GOLD, mat: FOIL, bone: B.foreL, at: [-.5 - i * .07, .44, .17], rot: [PI / 2, 0, 0], steps: 12, seg: 6 });
  } };
/* IQ-Test: Prof. Dr. Jürgen. Weißer Kittel, Haare wie nach dem Griff in die Steckdose, Brille aus Flaschenböden und ein Kolben als Mikro. */
const HAAR = 0xf4f1ea, PROF = { ...JOACHIM, hair: HAAR, brow: HAAR, accent: HAAR, style: 'glatze', shirt: 0xf3efe4, cuff: 0xffffff, pants: 0x5a4a3a, shoe: 0x4a2e1a,
  extra(k, B) {
    k.hull([[0, .5], [.2, .6], [.2, 1.1], [.1, 1.3]], { color: 0x9ccbd8, mat: KNIT, bone: B.body, seg: 14, at: [0, .02, .23], squash: .78 });
    for (const s of [-1, 1]) {
      // Kragen, Fliege, Schnauzer in Weiß
      k.tube([[s * .22, 1.3, .24], [s * .25, 1.05, .4], [s * .1, .68, .46], [s * .12, .42, .42]], .055, { color: 0xffffff, mat: YARN, bone: B.body, steps: 12, seg: 7 }); k.ball(.2, .13, .07, { color: 0x3f9a5c, mat: KNIT, st: .2, bone: B.body, seg: 14, at: [s * .16, 1.23, .39], rot: [0, 0, s * .3] });
      for (let i = 0; i < 3; i++) k.tube([[s * .02, 1.71 - i * .012, .64], [s * (.16 + i * .03), 1.69 - i * .035, .64], [s * (.32 + i * .02), 1.65 - i * .07, .54 - i * .02]], t => .062 - t * .03, { color: HAAR, mat: YARN, st: .2, bone: B.head, steps: 12, seg: 8 });
      // Die Haare stehen ab, als hätte es gerade geblitzt
      for (const [x, y, z, r] of [[.66, 1.78, -.02, .25], [.76, 2.02, -.06, .29], [.68, 2.27, -.1, .27], [.46, 2.44, -.16, .23], [.52, 1.92, -.38, .34], [.4, 2.24, -.42, .32], [.2, 2.0, -.55, .3]]) k.ball(r, r * .92, r * .9, { color: HAAR, mat: CROCHET, st: .3, bone: B.head, seg: 15, at: [s * x, y, z] });
      for (let i = 0; i < 12; i++) { const u = i / 11, w = -.75 + u * 2.15, z = .06 - (i % 4) * .13, l = .3 + (i * 7 % 5) * .055, x = .74 - u * .26, y = 1.72 + u * .7, q = i % 2 ? .7 : -.6; k.tube([[s * x, y, z], [s * (x + cos(w) * l), y + sin(w) * l, z], [s * (x + cos(w + q) * l * 1.5), y + sin(w + q) * l * 1.5, z + .04], [s * (x + cos(w + q * 2) * l * 1.35), y + sin(w + q * 2) * l * 1.35, z + .06]], t => .125 - t * .07, { color: i % 3 ? HAAR : 0xe4dfd4, mat: YARN, st: .24, bone: B.head, steps: 13, seg: 8 }); }
      // Dicke runde Brille
      k.group({ bone: B.head, at: [s * .24, CY + .03, face(.24, CY + .03, .1)], rot: [-.04, s * .34, 0] }, () => { k.ring(.2, .038, { color: 0x2b2338, mat: PLAIN, rot: [PI / 2, 0, 0], steps: 28, seg: 8 }); k.tube([[-.1, .06, .02], [-.03, .12, .03]], .018, { color: 0xffffff, mat: PLAIN, steps: 3, seg: 5 }); }); k.tube([[s * .43, CY + .05, .52], [s * .62, CY + .05, .28], [s * .69, CY + .02, .02]], .026, { color: 0x2b2338, mat: PLAIN, bone: B.head, steps: 8, seg: 6 });
    }
    k.tube([[-.06, CY + .05, .73], [0, CY + .08, .74], [.06, CY + .05, .73]], .028, { color: 0x2b2338, mat: PLAIN, bone: B.head, steps: 6, seg: 6 });
    k.tube([[-.02, 2.36, .12], [.06, 2.62, .16], [-.08, 2.82, .1], [.08, 2.98, .14]], t => .075 - t * .04, { color: HAAR, mat: YARN, bone: B.head, steps: 14, seg: 7 });
    // Kitteltasche mit Stiften und Namensschild
    k.box(.24, .22, .04, { color: 0xe2dccd, mat: FELT, bone: B.body, at: [.27, .86, .37], rot: [-.1, .5, 0], bevel: .02 }); [0xd8432f, 0x2f7fc4, 0x3f9a5c].forEach((c, i) => k.cyl(.02, .02, .2, { color: c, mat: FELT, bone: B.body, seg: 7, at: [.21 + i * .06, 1.0, .42 - i * .035] })); k.box(.24, .13, .03, { color: GOLD, mat: PAPER, bone: B.body, at: [-.27, .92, .38], rot: [-.1, -.5, 0], bevel: .01 });
    // Der Kolben blubbert grün, reingesprochen wird trotzdem
    k.group({ bone: B.prop, at: [.52, .4, .12], rot: [.35, 0, .1] }, () => { k.hull([[0, 0], [.17, .02], [.18, .07], [.1, .24], [.055, .36]], { color: 0x7ad84a, mat: CROCHET, st: .16, glow: .35, seg: 18 }); k.cyl(.055, .055, .12, { color: 0xe4f4f0, mat: FELT, seg: 12, at: [0, .4, 0] }); k.ring(.06, .02, { color: 0xffffff, mat: PLAIN, at: [0, .47, 0], steps: 16, seg: 6 }); for (const [x, y, r] of [[0, .5, .05], [.05, .57, .035], [-.03, .6, .03]]) k.ball(r, undefined, undefined, { color: 0xb8f08a, mat: PLAIN, glow: .3, seg: 8, at: [x, y, 0] }); });
    k.box(.3, .4, .03, { color: 0xfff4e0, mat: PAPER, bone: B.foreL, at: [-.55, .42, .2], rot: [-.5, 0, .1], paint: (x, y) => Math.abs(y % .1) < .02 ? 0xd8432f : 0xfff4e0 });
  } };
const LOOKS = { rhyme: RAPPER, lab: PROF }, made = {};
/* Zieht ihn um, sobald die Verwandlung alles verdeckt. Den Eisverkäufer lässt er vor, danach trägt er wieder das Kostüm der Welt. */
export function createWardrobe(host) {
  let on = null;
  return { update(id) { const want = LOOKS[id] ? id : null; if (on === want) return; on = want; const old = host.plain ||= host.group.geometry; host.wear = on ? made[on] ||= buildPerson(LOOKS[on]) : old; if (!host.iced) host.group.geometry = host.caster.geometry = host.wear; } };
}

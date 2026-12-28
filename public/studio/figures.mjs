/* Häkelfiguren: Aussehen, Knochen und Schauspiel für Pulte, Moderator, Katze und Störenfriede. */
import { T, Kit, rig, wool, fur, caster, dice, clamp, mix, smooth, tint, sin, cos, abs, max, min, PI, TAU, sqrt, KNIT, FELT, CROCHET, YARN, PLAIN, PAPER, FOIL } from './wool.mjs';
import { SLOTS, item, complete } from './wardrobe.mjs';
import { costume, pattern, rainbow, under } from './costume.mjs';
export const HX = .66, HY = .58, HZ = .6, CY = 1.86;
export const face = (x, y, out = 0) => HZ * sqrt(max(0, 1 - (x / HX) ** 2 - ((y - CY) / HY) ** 2)) + out;
export const PART = { root: 0, body: 1, head: 2, armL: 3, foreL: 4, armR: 5, foreR: 6, legL: 7, legR: 8, eyes: 9, mouth: 10, browL: 11, browR: 12, top: 13, prop: 14, smile: 15, frown: 16, lids: 17, tail: 18 };
const JOINTS = [[-1, 0, 0, 0], [0, 0, .5, 0], [1, 0, 1.34, 0], [1, -.42, 1.2, 0], [3, -.5, .84, .02], [1, .42, 1.2, 0], [5, .5, .84, .02], [0, -.2, .52, 0], [0, .2, .52, 0], [2, 0, CY + .03, .5], [2, 0, 1.62, .53], [2, -.23, 2.07, .5], [2, .23, 2.07, .5], [2, 0, 2.3, 0], [6, .52, .5, .08], [2, 0, 1.63, .55], [2, 0, 1.6, .55], [2, 0, CY + .03, .5], [1, 0, .7, -.4]];

/* Frisuren und Mützen. P liefert Farbe und Knochen, q die Feinheit. */
export const HAIR = ['kurz', 'bob', 'locken', 'dutt', 'zoepfe', 'iro', 'beanie', 'glatze', 'afro', 'cap'];
/* Unter einem Hut (covered) fällt alles weg, was sonst durch ihn hindurchstechen würde. */
export function hair(k, style, P, q = 1, covered = false) {
  const h = P('hair'), a = P('accent'), S = n => max(q < .3 ? 4 : q < .7 ? 5 : 6, Math.round(n * q)), cap = (r = 1.09, tilt = -.34, from = .47) => k.ball(HX * r, HY * r, HZ * r, { ...h, mat: YARN, st: .42, seg: S(22), from, at: [0, CY + .02, -.015], rot: [tilt, 0, 0] });
  const strand = (pts, r = .07, o = {}) => covered && ['bob', 'zoepfe'].includes(style) ? 0 : k.tube(pts, r, { ...h, seg: S(7), steps: S(10), st: .26, ...o });
  if (style === 'kurz') { cap(); for (const x of [-.2, .02, .24]) strand([[x - .1, 2.4, .1], [x, 2.5, .3], [x + .14, 2.36, .47]], .085); for (const s of [-1, 1]) strand([[s * .67, 2.0, .06], [s * .7, 1.84, .1], [s * .66, 1.72, .1]], .07); }
  if (style === 'flach') { cap(1.05, -.3); for (const s of [-1, 1]) strand([[s * .66, 2.0, .08], [s * .69, 1.84, .1], [s * .65, 1.7, .1]], .07); }
  if (style === 'vokuhila') { cap(covered ? 1.05 : 1.09); if (!covered) for (const x of [-.34, -.12, .1, .32]) strand([[x * .7, 2.42, .2], [x, 2.4, .42], [x * 1.15, 2.2, .54]], .085); k.ball(.56, .5, .24, { ...h, mat: YARN, seg: S(18), at: [0, 1.62, -.44] }); for (const x of [-.6, -.36, -.12, .12, .36, .6]) strand([[x, 1.6, -.4 + abs(x) * .3], [x * 1.12, 1.24, -.44 + abs(x) * .34], [x * 1.3, .98, -.36 + abs(x) * .36]], t => .11 - t * .05); }
  if (style === 'palme') { cap(1.07, -.36); k.ring(.13, .06, { ...a, bone: P('top').bone, mat: YARN, steps: S(18), seg: S(6), at: [0, 2.5, -.04] }); for (let i = 0; i < 9; i++) { const w = i / 9 * TAU, r = i % 2 ? .5 : .36; strand([[0, 2.48, -.04], [cos(w) * r * .4, 2.86, sin(w) * r * .4 - .04], [cos(w) * r, 2.8 - (i % 2) * .12, sin(w) * r - .04]], t => .09 - t * .05, { bone: P('top').bone }); } }
  if (style === 'bob') { cap(1.11, -.3); for (const s of [-1, 1]) { k.ball(.2, .46, .36, { ...h, mat: YARN, seg: S(14), st: .4, at: [s * .62, 1.72, -.06] }); strand([[s * .1, 2.42, .3], [s * .34, 2.3, .5], [s * .6, 2.02, .38]], .09); } k.ball(.6, .46, .26, { ...h, mat: YARN, seg: S(16), at: [0, 1.74, -.42] }); }
  if (style === 'locken') { const r = dice(8), n = q < .3 ? 8 : q < .7 ? 11 : 30; if (q < .7 || covered) cap(1.06); for (let i = 0; i < n; i++) { const b = i / n, w = i * 2.4, up = mix(1.02, -.18, b), rr = sqrt(max(0, 1 - up * up)), z = sin(w) * rr; if (z > .55 && up < .72 || covered && up > .3) continue; k.ball(.15 + r() * .07, undefined, undefined, { ...h, mat: CROCHET, st: .3, seg: S(9), at: [cos(w) * rr * .68, CY + .08 + up * .6, z * .6 - .03] }); } }
  if (style === 'dutt') { cap(1.08, -.36); k.ball(.27, .25, .27, { ...h, mat: YARN, st: .3, seg: S(14), at: [0, 2.6, -.12], bone: P('top').bone }); k.ring(.16, .055, { ...a, bone: P('top').bone, mat: YARN, steps: S(18), seg: S(6), at: [0, 2.42, -.1] }); for (const s of [-1, 1]) strand([[s * .06, 2.42, .34], [s * .34, 2.32, .46], [s * .62, 1.98, .3]], .06); }
  if (style === 'zoepfe') { cap(1.09, -.3); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) k.ball(.135 - i * .012, .12, .13, { ...h, mat: YARN, st: .26, seg: S(9), at: [s * (.72 + i * .03), 1.8 - i * .19, .02 + i * .02] }); k.ball(.07, .1, .07, { ...a, mat: YARN, seg: S(7), at: [s * .82, 1.06, .08] }); strand([[0, 2.44, .32], [s * .26, 2.36, .48], [s * .58, 2.04, .36]], .075); } }
  if (style === 'iro') { k.ball(HX * 1.03, HY * 1.03, HZ * 1.03, { ...h, mat: FELT, seg: S(20), from: .55, at: [0, CY + .02, -.02], rot: [-.4, 0, 0] }); for (let i = 0; i < 7; i++) { const w = mix(.95, -1.05, i / 6); strand([[0, CY + cos(w) * .55, sin(w) * .56], [0, CY + cos(w) * .84, sin(w) * .82], [0, CY + cos(w - .2) * 1.0, sin(w - .2) * .96]], .1, { ...(i % 2 ? a : h), bone: P('top').bone }); } }
  if (style === 'beanie') { k.ball(HX * 1.12, HY * 1.2, HZ * 1.12, { ...a, mat: KNIT, st: .4, seg: S(24), from: .5, at: [0, CY + .06, -.02], rot: [-.2, 0, 0] }); k.tube(Array.from({ length: 10 }, (_, i) => { const w = i / 10 * TAU; return [cos(w) * .69, CY + .2 + sin(w) * -.12, sin(w) * .65]; }), .105, { ...a, mat: KNIT, st: .36, seg: S(8), steps: S(30), loop: true, color: P('accent2').color, slot: P('accent2').slot }); k.ball(.19, undefined, undefined, { ...P('accent2'), mat: YARN, st: .22, seg: S(12), at: [0, 2.68, -.14], bone: P('top').bone }); for (const s of [-1, 1]) strand([[s * .5, 2.1, .4], [s * .62, 1.92, .3], [s * .64, 1.72, .22]], .075); }
  if (style === 'glatze') { k.ring(.62, .05, { ...a, mat: KNIT, steps: S(28), seg: S(7), at: [0, 2.08, .01], rot: [.1, 0, 0], scale: [1, 2, .95] }); }
  if (style === 'afro') { k.ball(.92, .8, .8, { ...h, mat: CROCHET, st: .5, seg: S(26), at: [0, 2.16, -.26] }); for (const s of [-1, 1]) k.ball(.2, .3, .24, { ...h, mat: CROCHET, seg: S(10), at: [s * .68, 1.84, .06] }); }
  if (style === 'cap') { cap(1.06, -.2, .45); k.ball(HX * 1.12, HY * 1.12, HZ * 1.12, { ...a, mat: FELT, st: .7, seg: S(22), from: .56, at: [0, CY + .03, -.02], rot: [-.12, 0, 0] }); k.ball(.46, .05, .36, { ...P('accent2'), mat: FELT, seg: S(16), at: [0, 2.12, .66], rot: [.16, 0, 0] }); k.ball(.07, .05, .07, { ...P('accent2'), mat: FELT, seg: S(8), at: [0, 2.53, -.1] }); }
}
export function ears(k, kind, P, q = 1) {
  const h = P('skin'), a = P('accent'), S = n => max(q < .4 ? 4 : q < .7 ? 5 : 6, Math.round(n * q));
  for (const s of [-1, 1]) {
    if (kind === 'baer') { k.ball(.23, .23, .12, { ...h, mat: CROCHET, seg: S(12), at: [s * .5, 2.34, 0] }); k.ball(.13, .13, .07, { ...a, mat: FELT, seg: S(9), at: [s * .5, 2.34, .09] }); }
    if (kind === 'hase') { k.ball(.15, .46, .09, { ...h, mat: CROCHET, seg: S(12), at: [s * .27, 2.72, -.05], rot: [-.1, 0, -s * .2], bone: P('top').bone }); k.ball(.08, .34, .05, { ...a, mat: FELT, seg: S(9), at: [s * .27, 2.72, .02], rot: [-.1, 0, -s * .2], bone: P('top').bone }); }
    if (kind === 'fuchs' || kind === 'katze') { k.lathe([[.21, 0], [.17, .12], [.08, .32], [0, .42]], { ...h, mat: CROCHET, seg: S(10), at: [s * .42, 2.24, 0], rot: [0, 0, -s * .32], squash: .55 }); k.lathe([[.12, 0], [.09, .1], [0, .28]], { ...a, mat: FELT, seg: S(8), at: [s * .42, 2.26, .07], rot: [0, 0, -s * .32], squash: .5 }); }
    if (kind === 'frosch') k.ball(.23, .23, .21, { ...h, mat: CROCHET, seg: S(12), at: [s * .33, 2.36, .16] });
    if (kind === 'schaf') { k.ball(.11, .2, .09, { ...h, mat: FELT, seg: S(9), at: [s * .74, 1.94, .02], rot: [0, 0, s * 1.05] }); }
  }
  if (kind === 'schaf') for (let i = 0; i < (q < .4 ? 7 : q < .7 ? 9 : 18); i++) { const w = i * 2.4, up = 1 - i * (q < .7 ? .09 : .045), r = sqrt(max(0, 1 - up * up)); if (sin(w) * r > .6 && up < .75) continue; k.ball(.19, undefined, undefined, { ...a, mat: CROCHET, st: .3, seg: S(9), at: [cos(w) * r * .62, CY + .14 + up * .54, sin(w) * r * .54 - .04] }); }
}
const LOOKS = {
  skin: SLOTS.skin.slice(0, 7).map(o => o[0]), hair: SLOTS.hair.slice(0, 8).map(o => o[0]), styles: ['kurz', 'bob', 'locken', 'dutt', 'zoepfe', 'iro', 'beanie', 'cap', 'afro'],
};
/* Aus der Auswahl in der Garderobe wird ein Aussehen. Pulli, Hose und Akzente bleiben in der Farbe des Pults. */
export function wear(choice, side) {
  const ids = complete(choice), wild = ids.hair === 'regenbogen';
  return { ids, side, skin: item('skin', ids.skin)[3], hair: item('hair', ids.hair)[3], hairPaint: wild ? rainbow : null, style: ids.style, hat: ids.hat, eyes: ids.eyes, mark: ids.mark, pattern: ids.shirt, glasses: ids.eyes === 'brille', freckles: ids.mark === 'sommer', stripes: ids.shirt === 'streifen', shirt: side ? 0x2f7fc4 : 0xdf4a35, stripe: side ? 0xbfe0f2 : 0xffd9a8, accent: 0xf2b632, accent2: side ? 0x1f5488 : 0xa62c20, pants: side ? 0x25405e : 0x5a2a2c, gear: ids.gear, oops: ids.mark };
}
/* Derselbe Name ergibt immer dieselbe Figur. */
export function lookFor(name, side) {
  let seed = 7 + side * 13; for (const c of String(name || '')) seed = Math.imul(seed ^ c.codePointAt(0), 16777619) >>> 0; const r = dice(seed), pick = a => a[r() * a.length | 0];
  const skin = pick(LOOKS.skin), hair = pick(LOOKS.hair), style = pick(LOOKS.styles), eyes = r() < .34 ? 'brille' : 'nix', freckles = r() < .3, shirt = r() < .6 ? 'streifen' : 'uni', gear = pick(['schal', 'hoerer', 'fliege', 'kette', 'hosentraeger', 'schal', 'hoerer']);
  return wear({ skin, hair, style, eyes, shirt, gear, hat: 'nix', mark: pick(['pflaster', 'zahn', '', 'knutschfleck', '']) || (freckles ? 'sommer' : 'nix') }, side);
}
export function buildPerson(look) {
  const k = new Kit(), B = PART, P = part => ({ hair: { color: look.hair, bone: B.head, ...(look.hairPaint ? { paint: look.hairPaint } : {}) }, accent: { color: look.accent, bone: B.head }, accent2: { color: look.accent2 ?? 0xfff1d6, bone: B.head }, skin: { color: look.skin, bone: B.head }, top: { bone: B.top } }[part]);
  const shirt = look.shirt, band = look.stripes ? (x, y) => y > .74 && y < .85 || y > .98 && y < 1.09 ? look.stripe : shirt : pattern(look), fine = ['punkte', 'karo', 'kuh', 'herz'].includes(look.pattern), cloth = look.pattern === 'disco' ? FOIL : KNIT;
  // Körper, Hose, Schuhe
  k.hull([[0, .42], [.36, .44], [.47, .62], [.45, .86], [.37, 1.12], [.25, 1.32], [0, 1.37]], { color: shirt, mat: cloth, st: .4, seg: fine ? 96 : 26, steps: fine ? 90 : 46, bone: B.body, squash: .86, paint: band });
  k.ring(.43, .05, { color: tint(shirt, -.22), mat: KNIT, bone: B.body, at: [0, .52, 0], scale: [1, 1.3, .87], steps: 32 });
  for (const s of [-1, 1]) {
    const leg = s < 0 ? B.legL : B.legR; k.tube([[s * .2, .52, 0], [s * .21, .3, 0], [s * .22, .14, .02]], .155, { color: look.pants, mat: KNIT, bone: leg, steps: 6, seg: 12 }); k.ball(.17, .13, .25, { color: look.shoe ?? 0xfff1d6, mat: FELT, bone: leg, seg: 14, at: [s * .23, .1, .08] }); k.ball(.18, .05, .26, { color: look.sole ?? 0x4a3440, mat: PLAIN, bone: leg, seg: 14, at: [s * .23, .04, .08] });
    const up = s < 0 ? B.armL : B.armR, low = s < 0 ? B.foreL : B.foreR, bend = (x, y) => [up, low, smooth(.98, .7, y)];
    k.tube([[s * .36, 1.2, 0], [s * .46, 1.04, 0], [s * .5, .84, .02], [s * .52, .6, .05]], t => .155 - t * .025, { color: shirt, mat: cloth, st: .34, skin: bend, steps: 14, seg: 12, paint: null });
    k.ring(.125, .04, { color: look.cuff ?? tint(shirt, -.2), mat: KNIT, bone: low, at: [s * .52, .6, .05], steps: 18, seg: 8 }); k.ball(.15, .16, .14, { color: look.skin, mat: CROCHET, st: .3, bone: low, seg: 14, at: [s * .53, .47, .06] }); k.ball(.055, .085, .055, { color: look.skin, mat: CROCHET, bone: low, seg: 8, at: [s * .42, .5, .13], rot: [0, 0, s * .5] });
  }
  // Kopf und Gesicht
  k.ball(HX, HY, HZ, { color: look.skin, mat: CROCHET, st: .34, seg: 32, bone: B.head, at: [0, CY, 0] });
  for (const s of [-1, 1]) {
    if (!look.noEars) k.ball(.1, .13, .08, { color: tint(look.skin, -.06), mat: CROCHET, seg: 10, bone: B.head, at: [s * .67, 1.82, .02] });
    k.ball(.088, .112, .05, { color: 0x1d1a24, bone: B.eyes, seg: 16, at: [s * .235, CY + .03, face(.235, CY + .03, .01)], rot: [0, s * .36, 0] }); k.ball(.03, .034, .015, { color: 0xffffff, glow: 1, bone: B.eyes, seg: 8, at: [s * .235 - .03, CY + .075, face(.235, CY + .05, .058)] }); k.ball(.014, .016, .01, { color: 0xffffff, glow: .8, bone: B.eyes, seg: 6, at: [s * .235 + .035, CY - .015, face(.235, CY, .058)] });
    k.tube([[s * .235 - .085, CY + .04, face(.235, CY, .035)], [s * .235, CY - .015, face(.235, CY, .055)], [s * .235 + .085, CY + .04, face(.235, CY, .02)]], .018, { color: 0x3a2430, mat: PLAIN, bone: B.lids, steps: 8, seg: 6 });
    k.ball(.12, .075, .03, { color: 0xf0846c, mat: FELT, seg: 14, bone: B.head, at: [s * .41, 1.7, face(.41, 1.7, -.002)], rot: [.2, s * .72, 0] });
    k.tube([[s * .13, 2.06, face(.13, 2.06, .02)], [s * .23, 2.1, face(.23, 2.1, .03)], [s * .34, 2.06, face(.34, 2.06, .02)]], .032, { color: look.brow ?? tint(look.hair, -.25), mat: YARN, st: .14, bone: s < 0 ? B.browL : B.browR, steps: 8, seg: 7 });
    if (look.freckles) for (const [x, y] of [[.3, 1.77], [.38, 1.8], [.45, 1.76]]) k.ball(.015, .015, .008, { color: tint(look.skin, -.35), bone: B.head, seg: 6, at: [s * x, y, face(x, y, .004)] });
    if (look.glasses) { k.ring(.16, .02, { color: 0x2b2430, mat: PLAIN, bone: B.head, at: [s * .235, CY + .03, face(.235, CY, .075)], rot: [PI / 2, 0, -s * .12], steps: 26, seg: 7 }); k.tube([[s * .39, CY + .05, .5], [s * .62, CY + .06, .3], [s * .69, CY + .04, .05]], .018, { color: 0x2b2430, mat: PLAIN, bone: B.head, steps: 8, seg: 6 }); }
  }
  if (look.glasses) k.tube([[-.08, CY + .05, .64], [0, CY + .075, .66], [.08, CY + .05, .64]], .017, { color: 0x2b2430, mat: PLAIN, bone: B.head, steps: 6, seg: 6 });
  k.ball(.075, .062, .06, { color: tint(look.skin, -.12), mat: CROCHET, st: .2, bone: B.head, seg: 12, at: [0, 1.76, face(0, 1.76, .02)] });
  const lip = 0x5e2230; k.tube([[-.13, 1.635, face(.13, 1.64, .008)], [-.05, 1.592, face(.05, 1.59, .014)], [.05, 1.592, face(.05, 1.59, .014)], [.13, 1.635, face(.13, 1.64, .008)]], .021, { color: lip, mat: YARN, st: .12, bone: B.smile, steps: 12, seg: 6 });
  k.tube([[-.12, 1.575, face(.12, 1.58, .008)], [0, 1.632, face(0, 1.63, .014)], [.12, 1.575, face(.12, 1.58, .008)]], .021, { color: lip, mat: YARN, st: .12, bone: B.frown, steps: 12, seg: 6 });
  k.ball(.13, .1, .035, { color: 0x4a1624, bone: B.mouth, seg: 18, at: [0, 1.61, face(0, 1.61, .004)], rot: [.22, 0, 0] }); k.ball(.075, .045, .02, { color: 0xf07a76, mat: FELT, bone: B.mouth, seg: 12, at: [0, 1.565, face(0, 1.565, .03)], rot: [.3, 0, 0] });
  // Kragen, Brusttasche und persönlicher Kram
  if (look.gear) {
    const a = look.accent, b = tint(shirt, -.22), front = y => .86 * mix(.45, .3, smooth(.8, 1.28, y)) + .02;
    k.ring(.27, .075, { color: b, mat: KNIT, st: .26, bone: B.body, at: [0, 1.3, 0], scale: [1, 1, .9], steps: 26, seg: 9 });
    if (!['hosentraeger', 'krawatte', 'schwimmring'].includes(look.gear) && look.pattern !== 'herz') { k.box(.19, .19, .03, { color: b, mat: KNIT, st: .24, bevel: .02, bone: B.body, at: [.2, .93, front(.93) - .035], rot: [-.16, .42, 0] }); k.cyl(.022, .022, .2, { color: 0xffd257, mat: PAPER, seg: 7, bone: B.body, at: [.17, 1.05, front(1.02) - .01], rot: [-.1, .4, .12] }); k.lathe([[.022, 0], [0, .05]], { color: 0xf3cf9e, mat: PAPER, seg: 7, bone: B.body, at: [.158, 1.15, front(1.1) + .005], rot: [-.1, .4, .12] }); }
    if (look.gear === 'schal') { k.ring(.31, .115, { color: a, mat: KNIT, st: .3, bone: B.body, at: [0, 1.29, .02], scale: [1, .95, 1], steps: 26, seg: 11 }); k.tube([[-.14, 1.24, .3], [-.19, 1.02, .42], [-.17, .76, .46]], t => .085 + t * .025, { color: a, mat: KNIT, st: .3, bone: B.body, steps: 9, seg: 10, squash: 1 }); for (let i = 0; i < 5; i++) k.tube([[-.25 + i * .04, .76, .45], [-.26 + i * .045, .64, .46]], .017, { color: look.accent2, mat: YARN, bone: B.body, steps: 3, seg: 5 }); k.ring(.1, .03, { color: look.accent2, mat: YARN, bone: B.body, at: [-.18, .86, .45], steps: 16, seg: 6 }); }
    if (look.gear === 'hoerer') { k.tube(Array.from({ length: 11 }, (_, i) => { const w = mix(-.12, 1.12, i / 10) * PI; return [-cos(w) * .8, CY + .02 + sin(w) * .86, -.05]; }), .055, { color: 0x2b3047, mat: PLAIN, bone: B.head, steps: 26, seg: 8 }); for (const s of [-1, 1]) { k.cyl(.23, .21, .14, { color: a, mat: FELT, bone: B.head, seg: 18, at: [s * .77, 1.83, .02], rot: [0, 0, PI / 2] }); k.cyl(.13, .13, .17, { color: 0xd8dde6, mat: FOIL, bone: B.head, seg: 14, at: [s * .79, 1.83, .02], rot: [0, 0, PI / 2] }); } }
    if (look.gear === 'fliege') { for (const s of [-1, 1]) k.ball(.18, .11, .07, { color: a, mat: FELT, bone: B.body, seg: 14, at: [s * .15, 1.24, .37], rot: [0, 0, s * .25] }); k.ball(.065, .075, .06, { color: look.accent2, mat: FELT, bone: B.body, seg: 10, at: [0, 1.24, .41] }); }
    if (look.gear === 'kette') { for (let i = 0; i < 13; i++) { const w = mix(-.08, 1.08, i / 12) * PI, y = 1.27 - sin(w) * .3; k.ball(.042, undefined, undefined, { color: 0xffcf3e, mat: FOIL, seg: 8, bone: B.body, at: [-cos(w) * .29, y, .16 + sin(w) * .27] }); } k.cyl(.12, .12, .05, { color: 0xffcf3e, mat: FOIL, seg: 18, bone: B.body, at: [0, .92, .45], rot: [PI / 2 - .12, 0, 0] }); k.tube([[-.05, .95, .485], [.05, .95, .485]], .014, { color: 0x8a5a10, bone: B.body, steps: 2, seg: 5 }); for (const s of [-.025, .03]) k.tube([[s, .95, .485], [s, .88, .482]], .012, { color: 0x8a5a10, bone: B.body, steps: 2, seg: 5 }); }
    if (look.gear === 'hosentraeger') for (const s of [-1, 1]) { k.tube([[s * .2, 1.3, .2], [s * .23, 1.05, .37], [s * .24, .8, .4], [s * .24, .56, .39]], .045, { color: a, mat: KNIT, st: .2, bone: B.body, steps: 12, seg: 7 }); k.ball(.05, .05, .025, { color: 0xfff1d6, mat: PLAIN, bone: B.body, seg: 10, at: [s * .24, .6, .435] }); }
    if (look.oops === 'pflaster') { k.box(.24, .085, .015, { color: 0xf3c79c, mat: FELT, bevel: .03, bone: B.head, at: [.3, 2.2, face(.3, 2.2, .012)], rot: [-.55, .45, .5] }); k.box(.08, .075, .02, { color: 0xfff1e2, mat: PAPER, bevel: .01, bone: B.head, at: [.3, 2.2, face(.3, 2.2, .016)], rot: [-.55, .45, .5] }); }
    if (look.oops === 'zahn') k.box(.05, .055, .02, { color: 0xfffdf4, mat: PLAIN, bevel: .01, bone: B.smile, at: [.02, 1.572, face(0, 1.57, .022)] });
    if (look.oops === 'knutschfleck') for (const [x, y] of [[.47, 1.66], [.5, 1.62]]) k.tube([[x - .07, y + .02, face(x - .07, y, .012)], [x, y - .012, face(x, y, .016)], [x + .06, y + .02, face(x + .06, y, .012)]], .017, { color: 0xc0203c, mat: FELT, bone: B.head, steps: 6, seg: 5 });
  }
  const covered = Boolean(look.hat) && look.hat !== 'nix' && look.hat !== 'schein'; hair(k, covered ? under(look.style) : look.style, P, 1, covered); costume(k, look); look.extra?.(k, B); return k.build();
}
/* Joachim Jürgen, der Moderator: senfgelbes Sakko, Schnauzer, Zylinder und ein Mikro aus Garnrolle. */
export const JOACHIM = { side: null, skin: 0xf2bd95, hair: 0x4a2b20, style: 'kurz', shirt: 0xf0ab2c, stripes: false, stripe: 0xffffff, pants: 0x31405f, accent: 0xd8432f, accent2: 0xffe9c0, cuff: 0xfff1d6, brow: 0x3d231b, shoe: 0xd8432f,
  extra(k, B) {
    k.hull([[0, .5], [.2, .6], [.2, 1.1], [.1, 1.3]], { color: 0xfff4e0, mat: KNIT, bone: B.body, seg: 14, at: [0, .02, .23], squash: .78 }); for (const s of [-1, 1]) { k.ball(.19, .11, .07, { color: 0xd8432f, mat: FELT, bone: B.body, seg: 14, at: [s * .15, 1.24, .37], rot: [0, 0, s * .25] }); k.tube([[s * .22, 1.3, .24], [s * .24, 1.05, .4], [s * .1, .72, .45]], .05, { color: 0xc77f16, mat: YARN, bone: B.body, steps: 10, seg: 7 }); k.tube([[0, 1.695, .64], [s * .13, 1.665, .635], [s * .27, 1.68, .56], [s * .35, 1.78, .5]], t => .068 - t * .04, { color: 0x3d231b, mat: YARN, st: .2, bone: B.head, steps: 14, seg: 9 }); }
    k.ball(.07, .08, .06, { color: 0xb93222, mat: FELT, bone: B.body, seg: 10, at: [0, 1.24, .41] }); for (const y of [.72, .9]) k.ball(.036, .036, .02, { color: 0x31405f, bone: B.body, seg: 10, at: [0, y, .425] });
    k.group({ at: [.03, 2.34, -.06], rot: [-.1, 0, -.12], bone: B.top }, () => { k.cyl(.62, .62, .06, { color: 0x31405f, mat: FELT, seg: 34 }); k.lathe([[.4, 0], [.385, .2], [.39, .4], [.43, .58], [.42, .62], [0, .63]], { color: 0x31405f, mat: FELT, seg: 30, st: .7 }); k.lathe([[.408, .03], [.402, .2]], { color: 0xd8432f, mat: KNIT, seg: 30 }); k.cut([[0, .13], [.05, .03], [.14, .02], [.07, -.05], [.09, -.15], [0, -.09], [-.09, -.15], [-.07, -.05], [-.14, .02], [-.05, .03]], .03, { color: 0xffd257, mat: FELT, at: [.12, .17, .42], rot: [0, .2, .2] }); });
    k.group({ bone: B.prop, at: [.52, .44, .12], rot: [.35, 0, .1] }, () => { k.cyl(.045, .055, .3, { color: 0x2b2430, mat: YARN, seg: 10 }); k.ball(.12, undefined, undefined, { color: 0xd9d3c6, mat: CROCHET, st: .18, seg: 14, at: [0, .24, 0] }); k.ring(.1, .022, { color: 0xffd257, mat: PLAIN, at: [0, .17, 0], steps: 18, seg: 6 }); });
    k.box(.3, .4, .03, { color: 0xfff4e0, mat: PAPER, bone: B.foreL, at: [-.55, .42, .2], rot: [-.5, 0, .1], paint: (x, y) => abs(y % .1) < .02 ? 0xb9c6d6 : 0xfff4e0 });
  } };

// ---------- Schauspiel ----------
const J = 9, X = 0, Y = 1, Z = 2, RX = 3, RY = 4, RZ = 5, SX = 6, SY = 7, SZ = 8;
const FACES = { neutral: [1, 0, 0, 0], happy: [1, 0, .25, .02], joy: [0, 0, 1, .05], sad: [0, 1, 0, -.05], worry: [0, 1, 0, -.02], shock: [0, 0, 1.1, .07], smug: [1, 0, 0, -.03], pain: [0, 0, .7, -.05] };   // Lächeln, Mundwinkel unten, offen, Brauen
const CALM = ['idle', 'think', 'locked', 'read', 'point0', 'point1'];   // stören einen laufenden Emote nicht
export class Actor {
  constructor(geometry, { shadow = true } = {}) {
    this.rig = rig(JOINTS); this.mud = { value: 0 }; this.goal = new Float32Array(this.rig.pose.length); this.group = new T.Mesh(geometry, wool({ rig: this.rig.out, shadow, mud: this.mud })); this.group.frustumCulled = false; this.caster = new T.Mesh(geometry, caster(this.rig.out)); this.caster.frustumCulled = false; this.caster.matrixAutoUpdate = false; this.caster.matrixWorld = this.group.matrixWorld;
    this.act = 'idle'; this.since = 0; this.press = -9; this.jolt = -9; this.joltSide = 1; this.seed = Math.random() * 9; this.blink = 2; this.gaze = [0, 0]; this.look = [0, 0]; this.talk = 0; this.busy = null; this.emote = null; this.hop = 0;
  }
  /* Flaum nur dort, wo die Kamera nah genug ist */
  fluffy(v) { if (!this.fuzz) { if (!v) return; this.fuzz = fur(this.group, this.rig.out, this.mud); } if (this.fluff !== v || this.furOf !== this.group.geometry) { this.fluff = v; this.furOf = this.group.geometry; this.fuzz.show(v); } }
  swap(geometry) { this.group.geometry.dispose(); this.group.geometry = this.caster.geometry = geometry; }
  play(name, t) { if (this.act === name && name !== 'point' && name !== 'hit') return; if (!CALM.includes(name)) this.emote = null; this.act = name; this.since = t; }
  gesture(kind, seconds, t) { this.busy = { kind, from: t, until: t + seconds }; }
  /* Schreibt die gewünschte Haltung nach goal, die Knochen laufen weich hinterher. */
  update(t, dt, calm) {
    const g = this.goal, p = this.rig.pose, a = t - this.since, s = this.seed, B = PART, breathe = sin(t * 1.9 + s), set = (b, k, v) => { g[b * J + k] = v; }, add = (b, k, v) => { g[b * J + k] += v; };
    g.fill(0); for (let i = 0; i < JOINTS.length; i++) g[i * J + 6] = g[i * J + 7] = g[i * J + 8] = 1;
    let mood = FACES.neutral, talk = this.talk, fast = 13; const arm = (side, pitch, roll, elbow, twist = 0) => { const u = side < 0 ? B.armL : B.armR, f = side < 0 ? B.foreL : B.foreR; set(u, RX, pitch); set(u, RZ, roll * side); set(u, RY, twist * side); set(f, RX, elbow); set(f, RZ, 0); };
    set(B.body, SY, 1 + breathe * .012); set(B.body, SX, 1 - breathe * .006); set(B.head, Y, breathe * .008); set(B.body, RZ, sin(t * .7 + s) * .022);
    set(B.head, RY, this.gaze[0] * .5 + sin(t * .43 + s * 3) * .09); set(B.head, RX, this.gaze[1] * .3 + sin(t * .61 + s) * .035); set(B.head, RZ, sin(t * .52 + s * 2) * .045); set(B.tail, RY, sin(t * 2.1 + s) * .3);
    const at = this.desk ? -.86 : -.12, el = this.desk ? -.5 : -.42; arm(-1, at + sin(t * 1.1 + s) * .03, .16, el); arm(1, at + sin(t * 1.3 + s) * .03, .16, el);
    if (this.emote && t >= this.emote.until) this.emote = null; const show = this.emote, act = show ? 'emote' : this.busy && t < this.busy.until ? this.busy.kind : this.act, b = this.busy && t < this.busy.until ? t - this.busy.from : a, beat = v => abs(sin(b * v));
    if (act === 'think') { const other = (b + s) % 9 > 6.2; arm(1, -1.22, -.34, -1.95 + sin(t * 2.4) * .05); arm(-1, -.86 + (sin(t * 9) > .55 ? .09 : 0), -.05, -.75); add(B.head, RZ, other ? -.16 : .13); add(B.head, RX, other ? .1 : -.13); set(B.browL, Y, .035); set(B.browR, Y, -.012); mood = [.4, 0, 0, 0]; add(B.body, RX, .05); }
    if (act === 'point') { const k = min(1, b / .3), e = Math.exp(-b * .7); arm(1, -2.5 * k + sin(b * 15) * .5 * e, .16, -1.15 + sin(b * 15) * .45 * e); add(B.root, Y, beat(7.5) * .16 * e); mood = FACES.joy; add(B.head, RX, -.14); if (b > 2.4) this.play('idle', t); }
    if (act === 'win' || act === 'cheer') { const j = beat(6.2); add(B.root, Y, j * (this.desk ? .34 : .22)); set(B.body, SY, 1 + (j - .5) * .09); set(B.body, SX, 1 - (j - .5) * .06); for (const q of [-1, 1]) arm(q, -2.75 + sin(b * 9 + q) * .26, .34 + sin(b * 6.2) * .16, -.34 + sin(b * 11 + q) * .2); add(B.head, RX, -.2); add(B.head, RZ, sin(b * 6.2) * .13); mood = FACES.joy; set(B.top, Y, (1 - j) * .05); set(B.legL, RX, -j * .5); set(B.legR, RX, j * .4); }
    if (act === 'facepalm') { arm(1, -1.72, -.42, -1.9); arm(-1, -.55, -.12, -.6); add(B.head, RX, .34); add(B.head, RY, sin(b * 5) * .13 * (b < 2.4 ? 1 : .15)); add(B.body, RX, .12); mood = FACES.sad; set(B.eyes, SY, .05); }
    if (act === 'sad') { arm(-1, -.5, .02, -.3); arm(1, -.5, .02, -.3); add(B.head, RX, .4); add(B.body, RX, .16); add(B.body, Y, -.05); add(B.head, RZ, sin(t * .9) * .07); mood = FACES.sad; }
    if (act === 'locked') { arm(1, -.98, -.62, -1.62, -.2); arm(-1, -.92, -.66, -1.66, -.2); add(B.head, RX, -.08 + beat(2.1) * .1 * (b < 1.8 ? 1 : 0)); add(B.head, RZ, .1); mood = FACES.smug; set(B.browR, Y, .05); add(B.root, Y, abs(sin(t * 3.2)) * .018); }
    if (act === 'hit') { const e = max(0, 1 - b / 5.2); arm(1, -2.0 + sin(b * 21) * .2 * e, -.3, -1.5); arm(-1, -2.0 + cos(b * 19) * .2 * e, -.3, -1.5); add(B.body, RX, -.1); add(B.head, RX, .16); add(B.head, RY, sin(b * 13) * .2 * e); mood = FACES.pain; set(B.eyes, SY, .08); }
    if (act === 'read') { arm(-1, -.95, -.1, -1.05); arm(1, -1.2, -.12, -1.62); add(B.head, RX, sin(b * 1.4) > .35 ? .26 : .02); add(B.head, RY, sin(b * .9) * .22); }
    if (act === 'shrug') { const k = smooth(0, .25, b) * (1 - smooth(.7, 1, b / 3)); arm(-1, -.7, .5 * k + .1, -1.5 * k - .3, .7 * k); arm(1, -.7, .5 * k + .1, -1.5 * k - .3, .7 * k); set(B.armL, Y, .1 * k); set(B.armR, Y, .1 * k); add(B.head, RZ, .2 * k); mood = FACES.worry; set(B.browL, Y, .05); set(B.browR, Y, .05); }
    if (act === 'point0' || act === 'point1') { const q = act === 'point0' ? -1 : 1; arm(q, -1.42 + sin(b * 6) * .05, .95, -.1); arm(-q, -1.1, -.12, -1.6); add(B.body, RY, q * .3); add(B.head, RY, q * .42); add(B.body, RZ, -q * .07); mood = FACES.happy; }
    if (act === 'six') { const w = sin(t * 7.4); for (const q of [-1, 1]) arm(q, -1.15 - .4 * q * w, .42, -.6); add(B.root, Y, abs(w) * .1); add(B.body, RZ, w * .12); add(B.head, RZ, -w * .2); mood = FACES.joy; }
    // Eisverkäufer: der Spieß schwingt von links nach rechts, die andere Hand bimmelt, dazwischen wird angetäuscht
    // Ruft durchs Megafon und winkt dabei
    if (act === 'ruf') { arm(1, -1.5, -.34, -1.5 + sin(b * 9) * .05); arm(-1, -2.45 + sin(b * 7) * .28, .32, -.5 - beat(7) * .4); add(B.head, RX, -.08); add(B.body, RX, .1 + sin(b * 6) * .03); add(B.root, Y, beat(6) * .05); mood = FACES.joy; }
    if (act === 'dondurma') {
      const c = b % 4.2, w = sin(b * 2.6), jab = smooth(2.5, 2.75, c) * (1 - smooth(3.0, 3.25, c)); set(B.prop, SX, 1);
      arm(1, -2.35 + cos(b * 5.2) * .22 + jab * .95, -.42 + w * .72 * (1 - jab), -.28 - jab * .1); arm(-1, -1.15 + sin(b * 17) * .12, .42, -1.1 + sin(b * 17 + 1) * .34); add(B.body, RZ, -w * .13); add(B.body, RY, -w * .2); add(B.head, RZ, w * .16); add(B.head, RY, w * .34); add(B.root, Y, abs(sin(b * 5.2)) * .09); add(B.body, RX, jab * .2); mood = jab > .3 ? FACES.joy : FACES.happy; set(B.browL, Y, .05 * jab); set(B.browR, Y, .05); fast = 18;
    }
    // Joachim Jürgen am Glücksrad: hochgreifen, mit Schwung runterreißen, mitfiebern
    if (act === 'spin') {
      const up = smooth(.1, .42, b) * (1 - smooth(.62, .76, b)), down = smooth(.62, .76, b) * (1 - smooth(1.15, 1.5, b)), wait = smooth(1.2, 1.55, b), j = beat(7) * wait; set(B.prop, SX, 0); set(B.prop, SY, 0); set(B.prop, SZ, 0);
      arm(1, -.35 - 2.3 * up - .35 * down - 1.75 * wait + sin(b * 14) * .12 * wait, .2 + .75 * up + .55 * down - .1 * wait, -.4 + .25 * up - 1.25 * wait); arm(-1, -.35 - .5 * up + .5 * down - 1.75 * wait - sin(b * 14) * .12 * wait, .2 + .3 * down - .1 * wait, -.4 - 1.25 * wait);
      add(B.body, RY, .3 * up + .12 * down + .16 * wait); add(B.body, RZ, .1 * up - .2 * down); add(B.body, RX, -.08 * up + .24 * down); add(B.root, Y, .14 * up + j * .09); add(B.head, RY, .75 - .35 * down); add(B.head, RX, -.12 * up); mood = b < .62 ? FACES.shock : FACES.joy; fast = 24;
    }
    if (show) { mood = show.pose(t - show.from, { set, add, arm }); fast = 22; } else if (this.idle && !(this.busy && t < this.busy.until)) this.idle(t, set, add, arm, B, b); if (this.mood && !show) mood = this.mood;
    // Es kommt etwas Großes auf die Bühne zu: Arme hoch, Kopf wackeln, schreien
    if (this.panic > .05) { const k = min(1, this.panic * 1.4), w = sin(t * 23 + s * 5); for (const q of [-1, 1]) arm(q, mix(at, -2.65 + sin(t * 17 + q + s) * .28, k), .3 * k, -.3 - sin(t * 21 + q) * .3 * k); add(B.head, RY, w * .22 * k); add(B.head, RX, -.12 * k); add(B.root, Y, abs(sin(t * 13 + s)) * .14 * k); add(B.body, RZ, w * .05 * k); mood = [1 - k, 0, 1.25 * k, .08 * k]; talk = 0; }
    // Buzzer: ausholen, draufhauen, zurück
    const h = t - this.press; if (h < .62) { const up = smooth(0, .1, h) * (1 - smooth(.1, .17, h)), down = smooth(.1, .17, h) * (1 - smooth(.36, .62, h)); arm(1, -1.05 * down - 2.35 * up - .5 * (1 - up - down), -.2 * down, -.18 * down - .7 * up); add(B.body, RX, .2 * down - .1 * up); add(B.root, Y, .12 * up); add(B.head, RX, .15 * down); fast = 34; }
    const z = t - this.jolt; if (z < .5) { const k = Math.exp(-z * 7) * cos(z * 16); add(B.head, RZ, this.joltSide * .55 * k); add(B.head, RX, -.4 * k); add(B.body, RX, -.22 * k); fast = 30; }
    // Gesicht
    if (talk > .05 && !show) { mood = [.55 - talk * .4, 0, .16 + talk * .95, mood[3] + talk * .02]; add(B.head, RX, -talk * .07); add(B.head, RZ, sin(t * 3.7) * .05); }
    set(B.smile, SX, mood[0]); set(B.smile, SY, mood[0]); set(B.frown, SX, mood[1]); set(B.frown, SY, mood[1]); set(B.mouth, SY, mood[2]); set(B.mouth, SX, mood[2] < .02 ? 0 : .72 + mood[2] * .34); add(B.browL, Y, mood[3]); add(B.browR, Y, mood[3]); if (mood === FACES.sad || mood === FACES.worry || mood === FACES.pain) { set(B.browL, RZ, .36); set(B.browR, RZ, -.36); }
    this.blink -= dt; if (this.blink < 0) this.blink = 1.6 + Math.random() * 3.6; const shut = this.blink < .13 || g[B.eyes * J + SY] < .1 || mood === FACES.joy && this.act === 'win' ? 1 : 0; set(B.eyes, SY, shut ? .02 : 1); set(B.eyes, SX, 1); set(B.eyes, X, this.look[0] * .035); set(B.eyes, Y, this.look[1] * .03); set(B.lids, SX, shut); set(B.lids, SY, shut * (mood === FACES.joy ? -1 : 1));
    const k = calm ? 1 : 1 - Math.exp(-dt * fast), quick = 1 - Math.exp(-dt * 30); for (let i = 0; i < g.length; i++) { const bone = i / J | 0; p[i] += (g[i] - p[i]) * (bone === B.eyes || bone === B.lids || bone === B.mouth || bone === B.smile || bone === B.frown ? quick : k); }
    // Hut und Zopf schwingen dem Kopf hinterher
    this.lag = mix(this.lag ?? 0, p[B.head * J + RZ] + p[B.root * J + Y] * .4, 1 - Math.exp(-dt * 7)); p[B.top * J + RZ] = (this.lag - p[B.head * J + RZ]) * .7;
    this.rig.solve();
  }
}
/* Geometrie der Studiokatze: dreifarbig, sitzt auf der Tafel und hält sich für die Chefin. */
export function buildCat() {
  const k = new Kit(), cream = 0xfff0d8, ginger = 0xe58a35, dark = 0x43313a, coat = (x, y, z) => sin(x * 6 + 1) + sin(y * 5.3 + 2.2) + sin(z * 5 + x * 3) > 1.05 ? ginger : sin(x * 5 - 2) + cos(y * 6.1) + sin(z * 7) > 1.35 ? dark : cream;
  k.hull([[0, 0], [.4, .04], [.44, .3], [.33, .7], [.2, .95], [0, 1.02]], { mat: CROCHET, st: .34, seg: 24, paint: coat, bone: 1, squash: 1.05 });
  k.ball(.44, .38, .38, { mat: CROCHET, st: .32, seg: 24, paint: coat, bone: 2, at: [0, 1.2, .1] });
  for (const s of [-1, 1]) { k.lathe([[.15, 0], [.1, .14], [0, .3]], { color: s < 0 ? ginger : dark, mat: CROCHET, seg: 10, bone: 2, at: [s * .26, 1.44, .08], rot: [0, 0, -s * .3], squash: .55 }); k.ball(.06, .085, .035, { color: 0x24202a, bone: 3, seg: 12, at: [s * .16, 1.23, .435], rot: [0, s * .3, 0] }); k.ball(.02, .024, .012, { color: 0xffffff, glow: 1, bone: 3, seg: 6, at: [s * .16 - .02, 1.26, .47] }); k.ball(.13, .1, .19, { color: cream, mat: CROCHET, bone: s < 0 ? 4 : 5, seg: 12, at: [s * .2, .08, .38] }); for (const y of [0, .06]) k.tube([[s * .1, 1.1 + y, .47], [s * .36, 1.09 + y * 2, .46], [s * .56, 1.05 + y * 3, .36]], .008, { color: 0xffffff, mat: PLAIN, bone: 2, steps: 5, seg: 4, caps: false }); }
  k.ball(.14, .085, .07, { color: cream, mat: FELT, bone: 2, seg: 12, at: [0, 1.1, .44] }); k.ball(.04, .03, .03, { color: 0xe76f73, bone: 2, seg: 8, at: [0, 1.145, .505] });
  k.tube([[0, .12, -.36], [.3, .1, -.5], [.62, .16, -.36], [.74, .42, -.24], [.66, .66, -.22]], t => .1 - t * .02, { color: ginger, mat: YARN, seg: 9, steps: 22, skin: x => [1, 6, smooth(.05, .5, x)] }); k.ring(.24, .035, { color: 0xd8432f, mat: KNIT, bone: 2, at: [0, .93, .04], steps: 22, seg: 7 }); k.ball(.055, undefined, undefined, { color: 0xffd257, bone: 2, seg: 10, at: [0, .87, .3] });
  return k.build();
}
export const CAT_JOINTS = [[-1, 0, 0, 0], [0, 0, 0, 0], [1, 0, .95, 0], [2, 0, 1.23, .42], [0, -.2, .1, .2], [0, .2, .1, .2], [1, .2, .12, -.45]];

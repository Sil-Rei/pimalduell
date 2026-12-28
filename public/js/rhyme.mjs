/* Reim dich!: Rap-Battle mit Strickmikrofon. Die Karte steht die ganze Runde über, nur Reime, Hinweis und Urteil wechseln. */
import { $, esc } from './ui.mjs';
import { card, duelHead, later, calm, sounding } from './games.mjs';
import * as audio from './audio.mjs';

const mic = `<svg viewBox="0 0 60 140" aria-hidden="true"><path d="M30 62v66" stroke="#4b3f47" stroke-width="15" stroke-linecap="round"/><path d="M30 118c0 16 14 18 24 18" fill="none" stroke="#33292b" stroke-width="5" stroke-linecap="round"/><path d="M22 74h16" stroke="#edae48" stroke-width="7" stroke-linecap="round"/><circle cx="30" cy="34" r="27" fill="var(--c)"/><path d="M7 24c14-9 32-9 46 0M4 36c16-7 36-7 52 0M8 49c14-5 30-5 44 0M20 9c-7 15-7 35 0 50M40 9c7 15 7 35 0 50" fill="none" stroke="#fff6e6" stroke-width="3" opacity=".6" stroke-linecap="round"/><path d="M4 41c15 8 37 8 52 0" fill="none" stroke="#33292b" stroke-width="6"/></svg>`;
/* Was sich reimt, wird farbig. So sieht man den Reim auch, wenn man ihn nicht hört. */
export function tail(word, start) {
  const a = [...word], b = [...start], same = (x, y) => x.toLowerCase() === y.toLowerCase(); let n = 0;
  while (n < a.length && n < b.length && same(a.at(-1 - n), b.at(-1 - n))) n++;
  return n > 1 ? `${esc(a.slice(0, -n).join(''))}<u>${esc(a.slice(-n).join(''))}</u>` : esc(word);
}
const blankOut = (line, word) => { const at = line.toLowerCase().lastIndexOf(word.toLowerCase()); return `${esc(line.slice(0, at))}<b class="gap">${esc(line.slice(at, at + word.length))}</b>${esc(line.slice(at + word.length))}`; };
function why(d, s) {
  const j = d.reject; if (!j) return ''; const w = `„${esc(j.text)}“`, mine = j.by === s.me;
  return `${{ same: j.base ? `${w}? Da steckt bloß wieder „${esc(j.base)}“ drin.` : `${w} ist das Startwort. Netter Versuch.`, taken: j.base ? `${w} zählt als „${esc(j.base)}“, und das ist schon weg.` : `${w} war schon dran.`, no: `${w} reimt sich nicht. Auch nicht nach drei Bier.`, veto: `${esc(s.players[1 - j.by].name)} lässt ${w} nicht gelten.` }[j.why]}${mine ? ' Schnell was anderes!' : ''}`;
}
export function rhymeView(s, act) {
  const me = s.me, app = $('app'), d0 = s.desk, name = i => esc(s.players[i].name), head = duelHead(s, '<b class="tally" id="rh0">0</b>', '<b class="tally" id="rh1">0</b>');
  if (d0.stage === 'poem') {
    const long = d0.deadline - d0.since, at = part => `animation-delay:${Math.round(calm() ? 0 : long * part - (s.now - d0.since))}ms`;
    app.innerHTML = card('rhyme', `${head}<div class="poem side${d0.turn}">${mic}<blockquote><p style="${at(.03)}">${esc(d0.verse[0])}</p><p style="${at(.29)}">${blankOut(d0.verse[1], d0.word)}</p></blockquote></div><div class="rhyme-word" style="${at(.64)}"><small>Reim dich auf</small><h1>${esc(d0.word)}</h1></div><p class="waiting">${d0.turn === me ? 'Du fängst an. Überleg dir schon mal was!' : `${name(d0.turn)} fängt an, danach du.`}</p>`, 'at-poem');
    app.querySelector('.gap').style.cssText = at(.54); sounding({ syncStudio() {}, destroy() {} }); return;
  }
  app.innerHTML = card('rhyme', `${head}<div class="battle-top"><div class="rhyme-word small"><small>Reim dich auf</small><h1>${tail(d0.word, d0.word)}</h1></div><p class="turn" id="turn"></p></div>
    <ol class="battle" id="battle" aria-live="polite" aria-label="Bisherige Reime"></ol>
    <div class="fuse" id="fuse" aria-hidden="true"><i></i></div>
    <form class="reply side${me}" id="reply" autocomplete="off"><input id="field" maxlength="40" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="Dein Reim" aria-label="Dein Reim"><button class="go" id="send">Raus damit</button></form>
    <p class="readback" id="read" aria-live="polite"></p><div class="verdict" id="verdict" hidden></div>`, 'at-battle');
  let now = s, sent = null, sig = '', step = 0;
  const field = $('field'), list = $('battle'), fine = matchMedia('(pointer:fine)').matches, mineNow = () => now.desk.stage === 'play' && now.desk.turn === me && !now.frozen;
  field.oninput = () => audio.detent(.9 + Math.random() * .4, 'tock', .12);
  // Tippen geht auch vorher schon, abschicken erst, wenn man dran ist.
  $('reply').onsubmit = e => { e.preventDefault(); const text = field.value.trim(); if (!text) return; if (!mineNow()) { $('reply').classList.remove('early'); void field.offsetWidth; $('reply').classList.add('early'); return; } sent = text; act('play', { move: 'say', text, round: now.round }); };
  function judge(d) {
    const box = $('verdict'), c = d.stage === 'judge' ? d.claim : null; box.hidden = !c; $('reply').hidden = Boolean(c); list.classList.toggle('short', Boolean(c)); list.scrollTop = list.scrollHeight; if (!c) { box.innerHTML = ''; return; } const mine = c.by !== me;
    box.className = `verdict side${c.by}`; box.innerHTML = `<p class="claimed">${tail(c.text, d.word)}</p><p>${c.why === 'word' ? 'Das Wort kennt hier keiner. Gibt es das wirklich?' : `Reimt sich das auf „${esc(d.word)}“, oder ist das nur Wunschdenken?`}</p>${mine ? `<div class="judge"><button type="button" class="go wave" data-ok="1" data-key="1">Lass ich gelten</button><button type="button" class="go tear" data-ok="" data-key="2">Nie im Leben!</button></div>` : `<p class="waiting">${name(1 - me)} entscheidet. Guck möglichst seriös.</p>`}`;
    box.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { box.querySelectorAll('button').forEach(x => { x.disabled = true; }); b.classList.add('mine'); act('play', { move: 'verdict', ok: Boolean(b.dataset.ok), step: now.desk.step, round: now.round }); later(() => box.querySelectorAll('button').forEach(x => { x.disabled = Boolean(now.frozen); }), 1800); });
  }
  function paint(n) {
    const d = n.desk; if (d?.kind !== 'rhyme' || d.stage === 'poem') return; now = n; const mine = d.turn === me, next = [d.step, Boolean(n.frozen)].join();
    if (next === sig) return; sig = next; const grown = d.said.length > list.children.length;
    while (list.children.length < d.said.length) { const x = d.said[list.children.length], li = document.createElement('li'); li.className = `side${x.by}${x.wild ? ' wild' : ''}`; li.innerHTML = `<span>${tail(x.text, d.word)}</span>${x.wild ? '<small>durchgewinkt</small>' : ''}`; list.append(li); if (x.by === me && sent !== null && (field.value.trim() === sent)) { field.value = ''; } if (x.by === me) sent = null; }
    if (grown) list.scrollTop = list.scrollHeight; [0, 1].forEach(i => { $('rh' + i).textContent = d.said.filter(x => x.by === i).length; });
    $('turn').className = 'turn side' + d.turn; $('turn').innerHTML = mine ? 'Du bist dran' : name(d.turn) + ' ist dran';
    judge(d); $('send').disabled = !mine || Boolean(n.frozen); $('reply').classList.toggle('waiting-turn', !mine); field.placeholder = mine ? 'Dein Reim' : 'Schon mal vortippen';
    if (mine && d.reject?.by === me && step !== d.step && d.stage === 'play') { sent = null; if (fine || document.activeElement === field) field.select(); }
    if (d.stage === 'play' && fine && !n.frozen) field.focus({ preventScroll: true });
    // Die Lunte brennt mit der echten Uhr ab.
    const fuse = $('fuse'), all = Math.max(1, d.deadline - d.since), gone = Math.max(0, n.now - d.since); fuse.hidden = d.stage !== 'play'; fuse.className = `fuse side${d.turn}`; const i = fuse.firstElementChild, burn = i.cloneNode(); burn.style.cssText = `animation-duration:${all}ms;animation-delay:${-gone}ms;${n.frozen ? 'animation-play-state:paused' : ''}`; i.replaceWith(burn);
    const text = why(d, n), read = $('read'); read.classList.toggle('bad', Boolean(text)); read.innerHTML = text || (d.stage === 'judge' ? '' : d.said.length ? `${Math.round(d.time / 1000)} Sekunden pro Reim. Es wird immer knapper.` : 'Zusammengesetztes gilt: „Fledermaus“ zählt als „Maus“.');
    step = d.step;
  }
  paint(s); sounding({ syncStudio: paint, destroy() {} });
}
/* Das Gesamtwerk fürs Ergebnis: vier Reime je Zeile */
export function poemOf(r) {
  if (!r.poem.length) return ''; const rows = []; for (let i = 0; i < r.poem.length; i += 4) rows.push(r.poem.slice(i, i + 4));
  return `<blockquote class="work"><cite>Euer Gesamtwerk</cite>${rows.slice(0, 6).map(row => `<p>${row.map(w => `<span class="side${w.by}">${tail(w.text, r.question)}</span>`).join(', ')},</p>`).join('')}${rows.length > 6 ? `<p>und so weiter und so fort,</p>` : ''}<p class="end">und dann war Stille.</p></blockquote>`;
}

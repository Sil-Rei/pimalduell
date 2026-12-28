/* Die Spielauswahl: Vor jedem Spiel hängen drei Karten an der Wäscheleine, und abwechselnd nimmt ein Pult eine davon ab. */
import { esc, GAMES, tape } from './ui.mjs';
import { icon } from './icons.mjs';
import * as audio from './audio.mjs';

const $ = id => document.getElementById(id), brief = rule => rule.split(/(?<=[.!?]) /).slice(0, 2).join(' ');
export const lobbyField = (s, off) => `<fieldset ${off}><legend>Nächstes Spiel</legend><div class="seg"><label title="Abwechselnd wählt ein Pult aus drei Spielen"><input type="radio" name="pick" value="own" ${s.pick ? 'checked' : ''}><span>Wählt ihr aus</span></label><label title="Die Spiele werden ausgelost"><input type="radio" name="pick" value="luck" ${s.pick ? '' : 'checked'}><span>Zufall</span></label></div></fieldset>`;
export function wireLobby(root, act) { root.querySelectorAll('[name=pick]').forEach(x => x.onchange = () => act('settings', { pick: x.value === 'own' })); }
let take = null;
export function render(s, act, ball) {
  const { by, games } = s.offer, mine = by === s.me, name = esc(s.players[by].name);
  $('app').innerHTML = `<section class="card pick side${by} ${mine ? 'mine' : ''}">${tape()}<p class="round-no">Spiel ${s.game}, Best of ${s.total}</p><h1 id="pickHead">${mine ? 'Du hast die Wahl!' : name + ' hat die Wahl!'}</h1><p id="ball" class="matchball${s.matchballs.length === 1 ? ' side' + s.matchballs[0] : ''}" ${ball ? '' : 'hidden'}>${esc(ball)}</p>
    <div class="offers n${games.length}">${games.map((id, i) => `<button type="button" class="offer" data-offer="${id}" style="--i:${i}" ${mine ? '' : 'disabled'}><i class="offer-pin" aria-hidden="true"></i><span class="offer-card">${icon(id)}<b>${esc(GAMES[id].name)}</b><small>${esc(GAMES[id].short)}</small><span class="offer-rule">${esc(brief(GAMES[id].rule))}</span></span></button>`).join('')}</div>
    <p class="pick-note" id="pickNote" role="status">${mine ? `Such dir was aus, sonst entscheidet Joachim Jürgen.<span class="keys"> Tasten 1 bis ${games.length} gehen auch.</span>` : s.game === s.total ? 'Letztes Spiel. Da musst du jetzt durch.' : 'Beim nächsten Spiel bist du dran.'}</p></section>`;
  take = mine ? id => { if (!$('app').querySelector('.pick.gone')) act('pick', { type: id, round: s.round }); } : null;
  $('app').querySelectorAll('.offer').forEach(b => { b.onclick = () => take?.(b.dataset.offer); b.onpointerenter = () => mine && audio.detent(1.1, 'tick', .3); });
  patch(s);
}
/* Eine Karte ist gewählt: Sie kommt nach vorn, die anderen fallen von der Leine. */
export function patch(s) {
  const card = $('app').querySelector('.card.pick'), o = s.offer; if (!card || !o?.chosen || card.classList.contains('gone')) return false;
  card.classList.add('gone'); take = null; card.querySelectorAll('.offer').forEach(b => { b.disabled = true; b.classList.add(b.dataset.offer === o.chosen ? 'taken' : 'dropped'); });
  $('pickHead').textContent = GAMES[o.chosen].name; $('pickNote').textContent = o.late ? 'Zu lange überlegt! Joachim Jürgen hat gewählt.' : o.by === s.me ? 'Gute Wahl. Oder auch nicht.' : `Danke, ${s.players[o.by].name}. Vielen Dank auch.`;
  return true;
}
addEventListener('keydown', e => {
  const b = take && $('pause').hidden && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && $('app').querySelectorAll('.pick:not(.gone) .offer')[Number(e.key) - 1]; if (b) b.click();
});

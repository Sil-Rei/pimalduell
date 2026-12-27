/* Zahlen und Einheiten: Eingaben verstehen, umrechnen, lesbar anzeigen. */
const nf = (n, d = 5) => new Intl.NumberFormat('de-DE', { maximumFractionDigits: d }).format(n);
export const fmt = n => n === null || n === undefined ? '–' : nf(n);
// base: Umrechnung in die Grundeinheit der Größe. hint: Hilfe direkt am Eingabefeld.
const U = {
  'Tonnen': ['mass', 1000, 't', '1 Tonne = 1.000 kg'], 'kg': ['mass', 1, 'kg', 'Kilogramm, 1.000 g'], 'Gramm': ['mass', .001, 'g', '1.000 Gramm = 1 kg'],
  'km': ['length', 1000, 'km', 'Kilometer, 1.000 m'], 'Meter': ['length', 1, 'm', '1 Meter = 100 cm'], 'cm': ['length', .01, 'cm', 'Zentimeter, 100 = 1 m'], 'mm': ['length', .001, 'mm', 'Millimeter, 10 = 1 cm'],
  'Millionen km': ['length', 1e9, 'Mio. km', 'schon in Millionen'], 'Millionen Meter': ['length', 1e6, 'Mio. m', 'schon in Millionen'],
  'km/h': ['speed', 1, 'km/h', 'Kilometer pro Stunde'], 'km/s': ['speed', 3600, 'km/s', 'Kilometer pro Sekunde'],
  'km²': ['area', 1e6, 'km²', 'Quadratkilometer'], 'm²': ['area', 1, 'm²', 'Quadratmeter'], 'm³': ['volume', 1000, 'm³', '1 m³ = 1.000 Liter'], 'Liter': ['volume', 1, 'l', '1 Liter = 1.000 ml'], 'ml': ['volume', .001, 'ml', '1.000 ml = 1 Liter'],
  'Stunden': ['time', 3600, 'h', '1 Stunde = 60 Minuten'], 'Minuten': ['time', 60, 'min', '1 Minute = 60 Sekunden'], 'Sekunden': ['time', 1, 's', '60 Sekunden = 1 Minute'], 'Tage': ['time', 86400, 'Tage', '365 Tage = 1 Jahr'],
  'Euro': ['eur', 1, '€', 'volle Euro, Cent mit Komma'], 'Millionen Euro': ['eur', 1e6, 'Mio. €', 'schon in Millionen'], 'US-Dollar': ['usd', 1, '$', 'volle Dollar, Cent mit Komma'], 'Millionen US-Dollar': ['usd', 1e6, 'Mio. $', 'schon in Millionen'], 'Millionen USD': ['usd', 1e6, 'Mio. $', 'schon in Millionen'], 'Milliarden US-Dollar': ['usd', 1e9, 'Mrd. $', 'schon in Milliarden'],
  'Britische Pfund': ['gbp', 1, '£', 'volle Pfund'], 'GBP': ['gbp', 1, '£', 'Britische Pfund'], 'Millionen Britische Pfund': ['gbp', 1e6, 'Mio. £', 'schon in Millionen'], 'Millionen Mark': ['mark', 1e6, 'Mio. Mark', 'schon in Millionen'], 'Millionen Mark der DDR': ['ddm', 1e6, 'Mio. M', 'DDR-Mark, schon in Millionen'], 'Millionen Franc': ['frf', 1e6, 'Mio. F', 'Franc, schon in Millionen'],
  'CHF': ['chf', 1, 'CHF', 'Schweizer Franken'], 'CAD': ['cad', 1, 'CAD', 'Kanadische Dollar'], 'DM': ['dm', 1, 'DM', 'Deutsche Mark'], 'Yen': ['jpy', 1, '¥', 'japanische Yen'],
  'Billiarden': ['count', 1e15, 'Billiarden', 'schon in Billiarden'], 'Jahr': ['year', 1, 'Jahr', 'eine Jahreszahl'], '%': ['pct', 1, '%', 'Prozent, von 0 bis 100'], 'Zoll': ['length', .0254, 'Zoll', '1 Zoll = 2,54 cm'], 'Yards': ['length', .9144, 'Yards', '1 Yard = 0,91 m'], 'm/s²': ['acc', 1, 'm/s²', 'Meter pro Quadratsekunde'], 'pro Sekunde': ['rate', 1, 'pro Sek.', 'Anzahl pro Sekunde'],
};
export function unitInfo(unit) { const u = U[unit]; return { name: unit, short: u?.[2] || unit, hint: u?.[3] || 'einfach die Anzahl', kind: u?.[0] || null, base: u?.[1] || 1 }; }
const typed = { t: 'Tonnen', tonne: 'Tonnen', tonnen: 'Tonnen', kg: 'kg', kilo: 'kg', kilos: 'kg', kilogramm: 'kg', g: 'Gramm', gramm: 'Gramm', km: 'km', kilometer: 'km', m: 'Meter', meter: 'Meter', cm: 'cm', zentimeter: 'cm', mm: 'mm', millimeter: 'mm', 'km/h': 'km/h', kmh: 'km/h', 'km/s': 'km/s', 'km²': 'km²', km2: 'km²', qkm: 'km²', 'm²': 'm²', m2: 'm²', qm: 'm²', 'm³': 'm³', m3: 'm³', l: 'Liter', liter: 'Liter', ml: 'ml', h: 'Stunden', std: 'Stunden', stunden: 'Stunden', min: 'Minuten', minuten: 'Minuten', s: 'Sekunden', sek: 'Sekunden', sekunden: 'Sekunden', tage: 'Tage', '€': 'Euro', euro: 'Euro', eur: 'Euro', '$': 'US-Dollar', dollar: 'US-Dollar', usd: 'US-Dollar', '£': 'Britische Pfund', pfund: 'Britische Pfund', zoll: 'Zoll', '%': '%', prozent: '%', '¥': 'Yen', yen: 'Yen', dm: 'DM', chf: 'CHF', franken: 'CHF' };
const factors = [['billiarden', 1e15], ['billionen', 1e12], ['billion', 1e12], ['bio.', 1e12], ['bio', 1e12], ['milliarden', 1e9], ['milliarde', 1e9], ['mrd.', 1e9], ['mrd', 1e9], ['millionen', 1e6], ['million', 1e6], ['mio.', 1e6], ['mio', 1e6], ['tausend', 1e3], ['tsd.', 1e3], ['tsd', 1e3], ['k', 1e3]];
function plainNumber(s) {
  if (s.includes(',')) { if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+),\d+$/.test(s)) return NaN; return Number(s.replace(/\./g, '').replace(',', '.')); }
  if (/^\d{1,3}(?:\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, ''));
  return /^\d+(?:\.\d+)?$/.test(s) ? Number(s) : NaN;
}
/* Umrechnung in Euro. Kurse der EZB von Weihnachten 2026, gerundet. Bei sehr alten Währungen gibt es nur einen Hinweis. */
const RATES = {
  usd: { euro: .94, text: '1 US-Dollar = 0,94 Euro', when: 'Kurs Dezember 2026' }, gbp: { euro: 1.2, text: '1 Pfund = 1,20 Euro', when: 'Kurs Dezember 2026' }, chf: { euro: 1.08, text: '1 Franken = 1,08 Euro', when: 'Kurs Dezember 2026' },
  cad: { euro: .65, text: '1 Kanadischer Dollar = 0,65 Euro', when: 'Kurs Dezember 2026' }, jpy: { euro: .0058, text: '100 Yen = 0,58 Euro', when: 'Kurs Dezember 2026' }, dm: { euro: 1 / 1.95583, text: '1 D-Mark = 0,51 Euro', when: 'fester Kurs' },
  ddm: { euro: .5 / 1.95583, text: '1 DDR-Mark = 0,26 Euro', when: 'wie beim Umtausch 1990' }, mark: { text: 'Mark aus der Kaiserzeit', when: 'dafür gibt es keinen heutigen Kurs' }, frf: { text: 'Franc aus dem 19. Jahrhundert', when: 'dafür gibt es keinen heutigen Kurs' },
};
export const rateOf = unit => { const kind = unitInfo(unit).kind; return RATES[kind] ? { kind, ...RATES[kind] } : null; };
/* Betrag in Euro als lesbarer Text, zum Beispiel „470 Euro“ oder „4,5 Millionen Euro“. */
export function inEuro(value, unit) {
  const r = rateOf(unit); if (!r?.euro || !(value > 0)) return '';
  const total = value * unitInfo(unit).base * r.euro, b = big(Number(total.toPrecision(3)));
  return b ? nf(b[0], 2) + ' ' + b[1] + ' Euro' : total < 10 ? nf(total, 2) + ' Euro' : nf(Number(total.toPrecision(3)), 0) + ' Euro';
}
/* Versteht 1.250 · 12,5 · 1,5 Mio · 20k · 500 kg. Wird eine andere Einheit derselben Größe
   mitgetippt, rechnet das Feld um. Passt die Einheit gar nicht, gibt es einen Fehler. */
export function parseGuess(text, unit) {
  let s = String(text ?? '').trim().toLowerCase().replace(/\s+/g, '').replace(/−/g, '-');
  if (/[a-zäöü]\.$/.test(s)) s = s.slice(0, -1);
  if (!s) return { value: NaN, empty: true };
  const target = unitInfo(unit); let factor = 1, from = null;
  const tail = s.match(/[^\d.,]+$/)?.[0] || '';
  if (tail) {
    let rest = tail.replace(/^\.+/, '');
    s = s.slice(0, -tail.length);
    for (const [word, f] of factors) if (rest.startsWith(word) && !Object.hasOwn(typed, rest)) { factor = f; rest = rest.slice(word.length); break; }
    if (rest) {
      if (rest === String(unit || '').toLowerCase() || rest === target.short.toLowerCase()) from = null;
      else if (Object.hasOwn(typed, rest)) {
        const given = unitInfo(typed[rest]);
        // Euro in einem Dollarfeld ist erlaubt und wird zum angezeigten Kurs umgerechnet.
        const euro = given.kind === 'eur' && RATES[target.kind]?.euro;
        if (!euro && (!target.kind || given.kind !== target.kind)) return { value: NaN, wrongUnit: typed[rest] };
        from = euro ? { ...given, rate: 1 / euro } : given;
      } else return { value: NaN };
    }
  }
  let value = plainNumber(s) * factor;
  // „1,5 Mio" bei einer Frage, die schon in Millionen zählt, meint 1,5 und nicht 1,5 Billionen.
  if (!from && factor >= 1e6 && /^(?:Millionen|Milliarden|Billiarden)/.test(unit || '')) value /= /^Millionen/.test(unit) ? 1e6 : /^Milliarden/.test(unit) ? 1e9 : 1e15;
  if (from) value = value * from.base * (from.rate || 1) / target.base;
  value = Number(value.toPrecision(from?.rate ? 4 : 12));
  return Number.isFinite(value) && value >= 0 && value <= 1e18 ? { value, converted: from ? from.name : null } : { value: NaN };
}
const big = n => n >= 1e12 ? [n / 1e12, 'Billionen'] : n >= 1e9 ? [n / 1e9, n === 1e9 ? 'Milliarde' : 'Milliarden'] : n >= 1e6 ? [n / 1e6, n === 1e6 ? 'Million' : 'Millionen'] : null;
const ladder = { mass: [['kg', 1], ['Gramm', .001], ['Tonnen', 1000]], length: [['Meter', 1], ['cm', .01], ['mm', .001], ['km', 1000]], volume: [['Liter', 1], ['ml', .001], ['m³', 1000]], time: [['Sekunden', 1], ['Minuten', 60], ['Stunden', 3600], ['Tage', 86400]] };
const money = { eur: 'Euro', usd: 'US-Dollar', gbp: 'Britische Pfund', mark: 'Mark', ddm: 'Mark', frf: 'Franc' };
/* Dieselbe Menge in einer zweiten, griffigeren Einheit, damit Vertipper auffallen. */
export function alsoAs(value, unit) {
  if (!(value > 0)) return '';
  const u = unitInfo(unit);
  if (u.kind === 'speed') return '';
  if (money[u.kind] && u.base > 1) return nf(value * u.base, 0) + ' ' + money[u.kind];
  const plain = big(value);
  if (plain && !/^Mill|^Bill/.test(unit)) return nf(plain[0], 2) + ' ' + plain[1] + ' ' + (u.kind ? u.short : unit);
  const steps = ladder[u.kind]; if (!steps) return '';
  const total = value * u.base, fits = steps.filter(([n, b]) => n !== unit && total / b >= 1 && total / b < 1e6).sort((a, b) => a[1] - b[1]);
  const best = fits.at(-1) || steps.filter(([n]) => n !== unit).sort((a, b) => a[1] - b[1])[0];
  if (!best) return ''; const v = total / best[1];
  return v >= .01 && v < 1e7 ? nf(v, 2) + ' ' + best[0] : '';
}
export const km = n => n === null ? '–' : nf(n, n < 10 ? 1 : 0);

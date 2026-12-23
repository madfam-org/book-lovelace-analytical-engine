// ---- The figure: the operations of Note G, one card at a time. ----

/** The twenty-five operation-cards, by the sign each one sets the mill to. */
const CARDS = [...'×−+÷÷−−+÷×+−−+÷×−+÷××+−++'];
/** The operations for the number asked for, as the Note strings the cards together. */
function program(n, printed) {
  const o = (card, reads, writes, clears, fresh) => ({ card, sign: CARDS[card - 1], reads, writes, clears, fresh });
  const cycle = (k) => [
    o(13, [6, 1], [6]), o(14, [1, 7], [7]), o(15, [6, 7], [8]), o(16, [8, 11], [11], [8]),
    o(17, [6, 1], [6]), o(18, [1, 7], [7]), o(19, [6, 7], [9]), o(20, [9, 11], [11], [9]),
    o(21, [22 + k, 11], [12], printed ? [11] : []), o(22, [12, 13], [13], [12]), o(23, [10, 1], [10]),
  ];
  return [
    o(1, [2, 3], [4, 5, 6]), o(2, [4, 1], [4]), o(3, [5, 1], [5]),
    o(4, printed ? [5, 4] : [4, 5], [11], [4, 5]), o(5, [11, 2], [11]), o(6, [13, 11], [13], [11]), o(7, [3, 1], [10]),
    ...(n > 1 ? [o(8, [2, 7], [7]), o(9, [6, 7], [11]), o(10, [21, 11], [12]), o(11, [12, 13], [13], [12]), o(12, [10, 1], [10])] : []),
    ...Array.from({ length: Math.max(0, n - 2) }, (_, k) => cycle(k)).flat(),
    o(24, [13, 20 + n], [20 + n], [13]), o(25, [1, 3], [3], n > 1 ? [6, 7] : [6], true),
  ];
}
const KNOWN = [Q(1, 6), Q(-1, 30), Q(1, 42), Q(-1, 30), Q(5, 66)];
const RUNS = new Map();
const runOf = ({ n, table }) => {
  const key = `${n} ${table}`;
  if (!RUNS.has(key)) RUNS.set(key, runEngine([[1, Q(1)], [2, Q(2)], [3, Q(n)], ...KNOWN.slice(0, n - 1).map((b, i) => [21 + i, b])], program(n, table === 'printed')));
  return RUNS.get(key);
};
const minus = (q) => Q(-q.n, q.d);
const ended = (s) => s.step >= runOf(s).length - 1;
const found = (s) => minus(runOf(s).at(-2).store.get(20 + s.n).value);
const nameOf = (n) => `B${sub(2 * n - 1)}`;

const FIGURE = {
  about: 'The program of Note G: the operations that compute a Number of Bernoulli, one card at a time.',
  size: [360, 372],
  minHeightPx: 560,
  defaults: { n: 4, table: 'corrected', step: 0 },
  parameters: {
    n: { type: 'number', min: 1, max: 5, default: 4, step: 1 },
    table: { type: 'enum', values: ['corrected', 'printed'], default: 'corrected' },
    step: { type: 'number', min: 0, max: 60, default: 0, step: 1 },
  },
  max: { step: (s) => runOf(s).length - 1 },
  text: {
    en: {
      title: 'The Numbers of Bernoulli, card by card', data: 'Data', working: 'Working columns', results: 'Results',
      read: 'read', written: 'written', cleared: 'to zero', cards: 'The operation-cards', start: 'The data are on the columns. No card has acted yet.',
      again: 'the cards go back here', card: 'Card', number: 'Number sought', table: 'Table', corrected: 'corrected', printed: 'as printed in 1843',
      column: 'Column', value: 'Value', done: (b, v, ok) => `${b} = ${v}: the sum on its column, with the opposite sign.${ok ? '' : ' It is not the right number.'}`,
      should: (b, v) => `${b} is ${v}. The cards of the printed table do not give it.`,
      steps: { back: 'Back', next: 'Next card', run: 'Run', stop: 'Stop', again: 'From the start', count: (a, b) => `${a} of ${b}` },
    },
    'es-MX': {
      title: 'Los números de Bernoulli, tarjeta por tarjeta', data: 'Datos', working: 'Columnas de trabajo', results: 'Resultados',
      read: 'se lee', written: 'se escribe', cleared: 'a cero', cards: 'Las tarjetas de operación', start: 'Los datos están en las columnas. Ninguna tarjeta ha actuado.',
      again: 'las tarjetas regresan aquí', card: 'Tarjeta', number: 'Número buscado', table: 'Tabla', corrected: 'corregida', printed: 'como se imprimió en 1843',
      column: 'Columna', value: 'Valor', done: (b, v, ok) => `${b} = ${v}: la suma de su columna, con el signo contrario.${ok ? '' : ' No es el número correcto.'}`,
      should: (b, v) => `${b} es ${v}. Las tarjetas de la tabla impresa no lo dan.`,
      steps: { back: 'Atrás', next: 'Tarjeta siguiente', run: 'Correr', stop: 'Detener', again: 'Desde el principio', count: (a, b) => `${a} de ${b}` },
    },
  },
  draw(s, t) {
    const all = runOf(s);
    const m = all[Math.min(s.step, all.length - 1)];
    const out = [];
    // The row of cards: the one in action is bold, and the ones that repeat are held by a line.
    out.push(storeHead(0, 14, t.cards));
    const used = new Set(program(s.n, false).map((o) => o.card));
    CARDS.forEach((sign, i) => {
      const card = i + 1;
      const x = 7 + i * 14.4;
      const on = m.op?.card === card;
      out.push(text(x, 40, sign, { 'text-anchor': 'middle', 'font-size': on ? 24 : 15, 'font-weight': on ? 700 : 400, fill: used.has(card) ? 'currentColor' : '#b9bfc9' }));
      if (on) out.push(text(x, 58, String(card), { 'text-anchor': 'middle', 'font-size': 12 }));
    });
    if (s.n > 2) {
      const [a, b] = [7 + 12 * 14.4 - 6, 7 + 22 * 14.4 + 6];
      const turns = s.n - 2;
      const now = m.op && m.op.card >= 13 && m.op.card <= 23 ? all.slice(1, s.step + 1).filter((e) => e.op.card === 13).length : 0;
      out.push(line(a, 47, b, 47, { stroke: QUIET, 'stroke-width': 1 }));
      if (!(m.op && m.op.card >= 17 && m.op.card <= 21)) out.push(text((a + b) / 2, 60, `${now || '–'} / ${turns}`, { 'text-anchor': 'middle', 'font-size': 12, fill: QUIET }));
    }
    // What the card does.
    if (m.op) out.push(drawnSentence(m, 0, 92));
    else out.push(text(0, 92, esc(t.start), { 'font-size': 14 }));
    // The store.
    const [left, right, top0, gap] = [0, 192, 122, 20];
    out.push(storeHead(left, top0, t.data));
    [1, 2, 3].forEach((low, i) => out.push(storeLine(left, top0 + 21 + i * gap, 164, low, m, t)));
    const under = top0 + 21 + 3 * gap + 14;
    out.push(storeHead(left, under, t.results));
    Array.from({ length: s.n }, (_, i) => 21 + i).forEach((low, i) => out.push(storeLine(left, under + 21 + i * gap, 164, low, m, t)));
    out.push(storeHead(right, top0, t.working));
    [4, 5, 6, 7, 8, 9, 10, 11, 12, 13].forEach((low, i) => out.push(storeLine(right, top0 + 21 + i * gap, 168, low, m, t)));
    if (ended(s)) {
      const v = found(s);
      const right_ = plain(v) === plain(KNOWN[s.n - 1]);
      out.push(text(0, 366, `${esc(nameOf(s.n))} = <tspan font-weight="700">${esc(plain(v))}</tspan>${right_ ? '' : `<tspan dx="10" font-size="13" fill="${QUIET}">${esc(`≠ ${plain(KNOWN[s.n - 1])}`)}</tspan>`}`, { 'font-size': 17 }));
    }
    return out.join('');
  },
  say(s, t) {
    const m = runOf(s)[s.step];
    if (!m.op) return t.start;
    if (ended(s)) {
      const v = found(s);
      const ok = plain(v) === plain(KNOWN[s.n - 1]);
      return ok ? t.done(nameOf(s.n), plain(v), true) : `${t.done(nameOf(s.n), plain(v), true)} ${t.should(nameOf(s.n), plain(KNOWN[s.n - 1]))}`;
    }
    return `${t.card} ${m.op.card}: ${sentenceOf(m)} = ${plain(m.result)}`;
  },
  rows(s, t) {
    const m = runOf(s)[s.step];
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, ...Array.from({ length: s.n }, (_, i) => 21 + i)].map((low) => {
      const c = m.store.get(low) ?? { value: ZERO, up: 0 };
      return { [t.column]: spoken({ up: c.up, at: low }), [t.value]: plain(c.value) };
    });
  },
  controls: [
    { type: 'steps', key: 'step', everyMs: 900, words: (t) => t.steps },
    { type: 'range', key: 'n', min: 1, max: 5, label: (t, s) => `${t.number}: ${nameOf(s.n)}`, value: (t, s) => nameOf(s.n) },
    { type: 'select', key: 'table', label: (t) => t.table, options: (t) => [['corrected', t.corrected], ['printed', t.printed]] },
  ],
  summary: {
    en: 'The columns of the engine and the row of operation-cards. Each card reads two columns, works on them, and writes the result. The cards from 13 to 23 go back and act again, once for each further number.',
    'es-MX': 'Las columnas de la máquina y la fila de tarjetas de operación. Cada tarjeta lee dos columnas, opera y escribe el resultado. Las tarjetas de la 13 a la 23 regresan y actúan otra vez por cada número más.',
  },
  plates: [
    { id: 'the-data', params: { step: 0 }, label: { en: 'Before the first card: 1, 2 and n = 4 are on the first three columns, and B₁, B₃ and B₅ on the columns for results.', 'es-MX': 'Antes de la primera tarjeta: 1, 2 y n = 4 están en las tres primeras columnas, y B₁, B₃ y B₅ en las de resultados.' } },
    { id: 'the-first-term', params: { step: 6 }, label: { en: 'After six cards the thirteenth column holds the first term, −7/18.', 'es-MX': 'Tras seis tarjetas, la columna trece tiene el primer término, −7/18.' } },
    { id: 'the-cycle', params: { step: 24 }, label: { en: 'The cards have gone back once: card 13 acts for the second time.', 'es-MX': 'Las tarjetas ya regresaron una vez: la 13 actúa por segunda ocasión.' } },
    { id: 'the-number', params: { step: 36 }, label: { en: 'After thirty-six operations the sum is 1/30, so B₇ = −1/30.', 'es-MX': 'Tras treinta y seis operaciones la suma es 1/30, así que B₇ = −1/30.' } },
  ],
};

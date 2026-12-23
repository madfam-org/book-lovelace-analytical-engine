// ---- Exact fractions, and the columns of the engine. ----

const gcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
const Q = (n, d = 1n) => {
  const [a, b] = [BigInt(n), BigInt(d)];
  const g = gcd(a, b) * (b < 0n ? -1n : 1n);
  return { n: a / g, d: b / g };
};
const ZERO = Q(0);
const DO = {
  '×': (a, b) => Q(a.n * b.n, a.d * b.d),
  '÷': (a, b) => (b.n === 0n ? ZERO : Q(a.n * b.d, a.d * b.n)),
  '+': (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d),
  '−': (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d),
};
const plain = (q) => `${q.n < 0n ? '−' : ''}${q.n < 0n ? -q.n : q.n}${q.d === 1n ? '' : `/${q.d}`}`;
const sup = (n) => String(n).replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
const sub = (n) => String(n).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[c]);
/** A column by its two indices: how many values it has held, and which column it is. */
const spoken = ({ up, at: low }) => `${sup(up)}V${sub(low)}`;
const V = ({ up, at: low }, o = {}) =>
  `<tspan font-size="0.68em" dy="-0.42em">${up}</tspan><tspan dy="0.29em"${attrs(o)}>V</tspan><tspan font-size="0.68em" dy="0.2em">${low}</tspan><tspan dy="-0.2em">​</tspan>`;

/**
 * Runs a list of operations. Each one reads two columns, writes the result on one or more, and leaves at zero the ones
 * that are not needed again. A column that is empty has the upper index 0; its next value takes up the count again.
 */
function runEngine(data, operations) {
  const store = new Map(data.map(([low, value]) => [low, { value, up: 1, held: 1 }]));
  const cell = (low) => store.get(low) ?? { value: ZERO, up: 0, held: 0 };
  const seen = [{ store: new Map(store) }];
  for (const o of operations) {
    const reads = o.reads.map((low) => ({ at: low, up: cell(low).up }));
    const result = DO[o.sign](...o.reads.map((low) => cell(low).value));
    for (const low of o.clears ?? []) store.set(low, { value: ZERO, up: 0, held: cell(low).held });
    const writes = o.writes.map((low) => {
      const held = cell(low).held + 1;
      const next = { value: result, up: o.fresh ? 1 : held, held: o.fresh ? 1 : held };
      store.set(low, next);
      return { at: low, up: next.up };
    });
    seen.push({ store: new Map(store), op: o, reads, result, writes });
  }
  return seen;
}

/** One line of the store: the column, its value, and what the operation did with it. */
function storeLine(x, y, width, low, moment, words) {
  const { value, up } = moment.store.get(low) ?? { value: ZERO, up: 0 };
  const read = moment.op?.reads.includes(low);
  const written = moment.op?.writes.includes(low);
  const cleared = moment.op?.clears?.includes(low) && !written;
  const lively = read || written;
  const ink = up === 0 && !lively && !cleared ? QUIET : 'currentColor';
  const note = written ? words.written : cleared ? words.cleared : read ? words.read : '';
  return [
    text(x, y, V({ up, at: low }), { fill: ink }),
    text(x + 40, y, esc(plain(value)), { fill: ink, 'font-weight': lively ? 700 : 400 }),
    note ? text(x + width, y, esc(note), { 'text-anchor': 'end', 'font-size': 12, fill: QUIET }) : '',
  ].join('');
}
const storeHead = (x, y, s) => text(x, y, esc(s), { 'font-size': 12, fill: QUIET });
const sentenceOf = (m) => (m.op ? `${spoken(m.reads[0])} ${m.op.sign} ${spoken(m.reads[1])} → ${m.writes.map(spoken).join(', ')}` : '');
const drawnSentence = (m, x, y) => text(x, y, `${V(m.reads[0])} ${m.op.sign} ${V(m.reads[1])} <tspan dx="4">=</tspan> <tspan dx="4">${esc(plain(m.result))}</tspan><tspan dx="8" fill="${QUIET}">→</tspan> <tspan dx="4">${m.writes.map((w) => V(w)).join(', ')}</tspan>`, { 'font-size': 17 });

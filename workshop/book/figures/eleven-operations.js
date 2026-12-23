// ---- The figure: the eleven operations of Note D on two equations. ----

const SYSTEMS = {
  first: { m: 2, n: 3, d: 13, m1: 5, n1: -4, d1: -2 },
  second: { m: 3, n: 1, d: 9, m1: 1, n1: 2, d1: 8 },
  third: { m: 1, n: 1, d: 1, m1: 2, n1: -3, d1: 1 },
};
const ELEVEN = [
  ['×', [0, 4], 6, [], "mn′"], ['×', [3, 1], 7, [], "m′n"], ['×', [2, 4], 8, [4], "dn′"], ['×', [5, 1], 9, [1], "d′n"], ['×', [0, 5], 10, [0, 5], "d′m"], ['×', [2, 3], 11, [2, 3], "dm′"],
  ['−', [6, 7], 12, [6, 7], "mn′ − m′n"], ['−', [8, 9], 13, [8, 9], "dn′ − d′n"], ['−', [10, 11], 14, [10, 11], "d′m − dm′"], ['÷', [13, 12], 15, [13], 'x'], ['÷', [14, 12], 16, [14, 12], 'y'],
].map(([sign, reads, write, clears, name]) => ({ sign, reads, writes: [write], clears, name }));
const RUNS = Object.fromEntries(Object.entries(SYSTEMS).map(([k, e]) => [k, runEngine([[0, Q(e.m)], [1, Q(e.n)], [2, Q(e.d)], [3, Q(e.m1)], [4, Q(e.n1)], [5, Q(e.d1)]], ELEVEN)]));
const NAMES = ['m', 'n', 'd', 'm′', 'n′', 'd′', ...ELEVEN.map((o) => o.name)];
const term = (k, v, first) => `${k < 0 ? '−' : first ? '' : '+'}${first ? '' : ' '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`;
const equation = (a, b, c) => `${term(a, 'x', true)} ${term(b, 'y')} = ${String(c).replace('-', '−')}`;
const equations = ({ system }) => { const e = SYSTEMS[system]; return [equation(e.m, e.n, e.d), equation(e.m1, e.n1, e.d1)]; };

const FIGURE = {
  about: 'The eleven operations of Note D: two equations with two unknowns, solved on the columns of the engine.',
  size: [360, 344],
  minHeightPx: 500,
  defaults: { system: 'first', step: 0 },
  parameters: { system: { type: 'enum', values: ['first', 'second', 'third'], default: 'first' }, step: { type: 'number', min: 0, max: 11, default: 0, step: 1 } },
  max: { step: () => 11 },
  text: {
    en: {
      title: 'Two equations in eleven operations', data: 'Data', working: 'Working columns', results: 'Results', read: 'read', written: 'written', cleared: 'to zero', and: 'and',
      start: 'The six coefficients are on their columns.', operation: 'Operation', system: 'Equations', column: 'Column', value: 'Value', stands: 'Stands for', solved: (x, y) => `x = ${x}, y = ${y}`,
      steps: { back: 'Back', next: 'Next operation', run: 'Run', stop: 'Stop', again: 'From the start', count: (a, b) => `${a} of ${b}` },
    },
    'es-MX': {
      title: 'Dos ecuaciones en once operaciones', data: 'Datos', working: 'Columnas de trabajo', results: 'Resultados', read: 'se lee', written: 'se escribe', cleared: 'a cero', and: 'y',
      start: 'Los seis coeficientes están en sus columnas.', operation: 'Operación', system: 'Ecuaciones', column: 'Columna', value: 'Valor', stands: 'Representa', solved: (x, y) => `x = ${x}, y = ${y}`,
      steps: { back: 'Atrás', next: 'Operación siguiente', run: 'Correr', stop: 'Detener', again: 'Desde el principio', count: (a, b) => `${a} de ${b}` },
    },
  },
  draw(s, t) {
    const m = RUNS[s.system][s.step];
    const out = [];
    equations(s).forEach((e, i) => out.push(text(i * 192, 20, esc(e), { 'font-family': SERIF, 'font-size': 18 })));
    if (m.op) {
      out.push(drawnSentence(m, 0, 58));
      out.push(text(0, 80, esc(s.step > 9 ? `= ${m.op.name}` : `= ${m.op.name}`), { 'font-family': SERIF, 'font-style': 'italic', 'font-size': 15, fill: QUIET }));
    } else out.push(text(0, 58, esc(t.start)));
    const lineOf = (x, y, w, low) => storeLine(x, y, w, low, m, t);
    const [top0, gap] = [112, 20];
    out.push(storeHead(0, top0, t.data));
    [0, 1, 2, 3, 4, 5].forEach((low, i) => out.push(lineOf(0, top0 + 21 + i * gap, 164, low)));
    out.push(storeHead(0, top0 + 21 + 6 * gap + 12, t.results));
    [15, 16].forEach((low, i) => out.push(lineOf(0, top0 + 54 + (6 + i) * gap, 164, low)));
    out.push(storeHead(192, top0, t.working));
    [6, 7, 8, 9, 10, 11, 12, 13, 14].forEach((low, i) => out.push(lineOf(192, top0 + 21 + i * gap, 168, low)));
    if (s.step >= 11) out.push(text(192, 336, `x = <tspan font-weight="700">${esc(plain(m.store.get(15).value))}</tspan><tspan dx="14">y</tspan> = <tspan font-weight="700">${esc(plain(m.store.get(16).value))}</tspan>`, { 'font-size': 17 }));
    return out.join('');
  },
  say(s, t) {
    const m = RUNS[s.system][s.step];
    if (!m.op) return `${equations(s).join(', ')}. ${t.start}`;
    const said = `${t.operation} ${s.step}: ${sentenceOf(m)} = ${plain(m.result)}`;
    return s.step < 11 ? said : `${said}. ${t.solved(plain(m.store.get(15).value), plain(m.store.get(16).value))}`;
  },
  rows(s, t) {
    const m = RUNS[s.system][s.step];
    return NAMES.map((name, low) => { const c = m.store.get(low) ?? { value: ZERO, up: 0 }; return { [t.column]: spoken({ up: c.up, at: low }), [t.stands]: name, [t.value]: plain(c.value) }; });
  },
  controls: [
    { type: 'steps', key: 'step', everyMs: 1100, words: (t) => t.steps },
    { type: 'select', key: 'system', label: (t) => t.system, options: (t) => Object.keys(SYSTEMS).map((k) => [k, equations({ system: k }).join(` ${t.and} `)]) },
  ],
  summary: {
    en: 'Two equations, and the seventeen columns of the engine. Six columns hold the coefficients. Six multiplications, three subtractions and two divisions leave x and y on the last two columns, and every other column at zero.',
    'es-MX': 'Dos ecuaciones y las diecisiete columnas de la máquina. Seis columnas tienen los coeficientes. Seis multiplicaciones, tres restas y dos divisiones dejan x y y en las dos últimas columnas, y todas las demás en cero.',
  },
  plates: [
    { id: 'the-coefficients', params: { step: 0 }, label: { en: 'The six coefficients are on the first six columns; the rest are empty.', 'es-MX': 'Los seis coeficientes están en las seis primeras columnas; las demás están vacías.' } },
    { id: 'the-products', params: { step: 6 }, label: { en: 'After six multiplications the data are at zero and the six products wait.', 'es-MX': 'Tras seis multiplicaciones los datos están en cero y los seis productos esperan.' } },
    { id: 'the-solution', params: { step: 11 }, label: { en: 'After the eleventh operation only the results are left: x = 2, y = 3.', 'es-MX': 'Tras la undécima operación sólo quedan los resultados: x = 2, y = 3.' } },
  ],
};

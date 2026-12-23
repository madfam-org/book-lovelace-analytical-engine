// ---- The figure: Menabrea's three dials, and the hammers that strike. ----

const FIRST = { a: 9, b: 5, c: 2 };
/** After `step` strokes of the machine: dial C strikes first, then dial B, and so on in turn. */
function dialsAt(step) {
  const done = Math.floor(step);
  const part = step - done;
  let { a, b } = FIRST;
  const squares = [a];
  for (let i = 1; i <= done; i += 1) {
    if (i % 2 === 1) b += FIRST.c;
    else { a += b; squares.push(a); }
  }
  // Between two strokes the needle is on its way, one division for each blow of the hammer.
  if (part > 0) { if (done % 2 === 0) b += Math.floor(part * FIRST.c + 1e-9); else a += Math.floor(part * b + 1e-9); }
  return { a, b, c: FIRST.c, squares, striking: step === 0 ? null : (part > 0 ? done % 2 === 0 : done % 2 === 1) ? 'c' : 'b' };
}
const rootOf = (step) => 3 + Math.floor(step / 2);

function dial(cx, cy, r, value, name, strikes) {
  const out = [circle(cx, cy, r, { 'stroke-width': 1.4 })];
  for (let i = 0; i < 100; i += 1) {
    const turn = (i / 100) * 2 * Math.PI;
    const long = i % 10 === 0 ? 7 : i % 5 === 0 ? 5 : 3;
    out.push(line(cx + Math.sin(turn) * r, cy - Math.cos(turn) * r, cx + Math.sin(turn) * (r - long), cy - Math.cos(turn) * (r - long), { 'stroke-width': i % 10 === 0 ? 1.2 : 0.6 }));
  }
  const turn = (value / 100) * 2 * Math.PI;
  out.push(line(cx - Math.sin(turn) * 9, cy + Math.cos(turn) * 9, cx + Math.sin(turn) * (r - 9), cy - Math.cos(turn) * (r - 9), { 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
  out.push(circle(cx, cy, 2.6, { fill: 'currentColor' }));
  out.push(text(cx, cy + r + 24, name, { 'text-anchor': 'middle', 'font-family': SERIF, 'font-style': 'italic', 'font-size': 18, 'font-weight': strikes ? 700 : 400 }));
  out.push(text(cx, cy + r + 47, String(value), { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': strikes ? 700 : 400 }));
  return out.join('');
}

const FIGURE = {
  about: 'The machine of three dials by which Menabrea explains the difference engine: it makes the squares by adding alone.',
  size: [360, 254],
  minHeightPx: 352,
  defaults: { step: 0 },
  parameters: { step: { type: 'number', min: 0, max: 14, default: 0, step: 1 } },
  max: { step: () => 14 },
  glide: ['step'],
  glideMs: 1300,
  text: {
    en: {
      title: 'Three dials that make the squares', squares: 'Squares shown by A', start: 'C is at 2, B at 5 and A at 9, the square of 3.', strikes: 'strikes', times: 'times', blow: (n, k, to, v) => `${n} strikes ${k === 1 ? 'once' : k === 2 ? 'twice' : `${k} times`}: ${to} goes to ${v}.`,
      isSquare: (v, r) => `${v} is the square of ${r}.`, dial: 'Dial', shows: 'Shows', names: { a: 'A, the squares', b: 'B, the first differences', c: 'C, the second difference' },
      steps: { back: 'Back', next: 'Strike', run: 'Run', stop: 'Stop', again: 'From the start', count: (a, b) => `${a} of ${b}` },
    },
    'es-MX': {
      title: 'Tres carátulas que hacen los cuadrados', squares: 'Cuadrados que muestra A', start: 'C está en 2, B en 5 y A en 9, el cuadrado de 3.', strikes: 'golpea', times: 'veces', blow: (n, k, to, v) => `${n} golpea ${k === 1 ? 'una vez' : `${k} veces`}: ${to} pasa a ${v}.`,
      isSquare: (v, r) => `${v} es el cuadrado de ${r}.`, dial: 'Carátula', shows: 'Muestra', names: { a: 'A, los cuadrados', b: 'B, las primeras diferencias', c: 'C, la segunda diferencia' },
      steps: { back: 'Atrás', next: 'Golpear', run: 'Correr', stop: 'Detener', again: 'Desde el principio', count: (a, b) => `${a} de ${b}` },
    },
  },
  draw(s, t) {
    const d = dialsAt(s.step);
    const whole = Number.isInteger(s.step);
    const said = this.say({ step: Math.ceil(s.step) }, t);
    return [
      text(0, 16, esc(said), { 'font-size': 15 }),
      dial(58, 92, 54, d.a, 'A', false),
      dial(180, 92, 54, d.b, 'B', d.striking === 'b' && !whole),
      dial(302, 92, 54, d.c, 'C', d.striking === 'c' && !whole),
      text(0, 222, esc(t.squares), { 'font-size': 12, fill: QUIET }),
      text(0, 244, d.squares.map((q, i) => `<tspan${i ? ' dx="14"' : ''}${i === d.squares.length - 1 ? ' font-weight="700"' : ''}>${q}</tspan>`).join(''), { 'font-size': 17 }),
    ].join('');
  },
  say(s, t) {
    if (s.step === 0) return t.start;
    const now = dialsAt(s.step);
    return s.step % 2 === 1 ? t.blow('C', now.c, 'B', now.b) : `${t.blow('B', now.b, 'A', now.a)} ${t.isSquare(now.a, rootOf(s.step))}`;
  },
  rows(s, t) {
    const d = dialsAt(s.step);
    return ['a', 'b', 'c'].map((k) => ({ [t.dial]: t.names[k], [t.shows]: d[k] }));
  },
  controls: [{ type: 'steps', key: 'step', everyMs: 1900, words: (t) => t.steps }],
  summary: {
    en: 'Three dials with a needle each. C strikes twice and moves the needle of B; B strikes as many times as it shows and moves the needle of A. A goes from one square number to the next, and nothing has been multiplied.',
    'es-MX': 'Tres carátulas con su aguja. C golpea dos veces y mueve la aguja de B; B golpea tantas veces como marca y mueve la aguja de A. A pasa de un cuadrado al siguiente sin que nada se haya multiplicado.',
  },
  plates: [
    { id: 'at-nine', params: { step: 0 }, label: { en: 'The needles stand at 9, 5 and 2.', 'es-MX': 'Las agujas marcan 9, 5 y 2.' } },
    { id: 'at-sixteen', params: { step: 2 }, label: { en: 'C has struck twice and B seven times: A shows 16, the square of 4.', 'es-MX': 'C golpeó dos veces y B siete: A marca 16, el cuadrado de 4.' } },
    { id: 'at-a-hundred', params: { step: 14 }, label: { en: 'After fourteen turns A has gone all the way round and shows 100, the square of 10.', 'es-MX': 'Tras catorce turnos, A dio la vuelta completa y marca 100, el cuadrado de 10.' } },
  ],
};

// The program of Note G: the operations that compute a Number of Bernoulli, one card at a time.
// No dependency: the figure's folder is all it needs. Made from its source by the edition's figure kit.
(() => {
  'use strict';

  // ---- Drawing: each function returns a piece of SVG, as text. The live figure and its still plates use the same ones. ----

  const SANS = "Seravek, 'Gill Sans Nova', Ubuntu, Calibri, 'DejaVu Sans', sans-serif";
  const SERIF = "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, 'Iowan Old Style', Georgia, serif";
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const at = (v) => String(Math.round(v * 100) / 100);
  const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== false).map(([k, v]) => ` ${k}="${esc(typeof v === 'number' ? at(v) : v)}"`).join('');
  const tag = (name, o, inside) => `<${name}${attrs(o)}${inside === undefined ? ' /' : ''}>${inside === undefined ? '' : `${inside}</${name}>`}`;
  const line = (x1, y1, x2, y2, o = {}) => tag('line', { x1, y1, x2, y2, stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const circle = (cx, cy, r, o = {}) => tag('circle', { cx, cy, r, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const path = (d, o = {}) => tag('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const poly = (points, o = {}) => path(`M ${points.map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')} Z`, o);
  /** `s` is marked-up text already: plain words go through `esc` first. */
  const text = (x, y, s, o = {}) => tag('text', { x, y, 'font-family': SANS, 'font-size': 14, fill: 'currentColor', ...o }, s);
  const QUIET = '#5d6470';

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

  // ---- The channel. The same shape as `acceptFigureChannel` in the figure kit, in plain JavaScript. ----

  function acceptFigureChannel(scope, handlers) {
    const listener = (event) => {
      const { data, source, ports } = event;
      if (source !== scope.parent || ports.length !== 1) return;
      if (data?.type !== 'nauta-press:figure-channel' || data.protocol !== 1) return;
      scope.removeEventListener('message', listener);
      const port = ports[0];
      const send = (method, params) => port.postMessage({ jsonrpc: '2.0', method, params });
      const channel = {
        resize: (params) => send('host:resize', params),
        stateChanged: (params) => send('figure:stateChanged', params),
        captureReady: (params) => send('figure:captureReady', params),
        navigateRef: (params) => send('host:navigateRef', params),
      };
      port.onmessage = ({ data: message }) => {
        if (message?.jsonrpc !== '2.0') return;
        if (message.method === 'figure:init') handlers.onInit(message.params, channel);
        else if (message.method === 'figure:setState') handlers.onSetState(message.params, channel);
      };
    };
    scope.addEventListener('message', listener);
  }

  // ---- What every figure of these editions shares: controls, steps, motion and the report to the page. ----

  const root = document.documentElement;
  const drawing = document.getElementById('drawing');
  const controls = document.getElementById('controls');
  // What the figure says of its state, in the reader's language. A plate serves every language, so it carries letters and no words.
  const said = document.createElement('p');
  said.id = 'said';
  if (FIGURE.says) drawing.after(said);
  const state = { ...FIGURE.defaults };
  let lang = root.lang in FIGURE.text ? root.lang : Object.keys(FIGURE.text)[0];
  let t = FIGURE.text[lang];
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let capturing = false;
  let channel = null;
  let playing = 0;
  let frame = 0;
  const widgets = [];

  const top = (key) => (FIGURE.max?.[key] ? FIGURE.max[key](state) : Infinity);
  function settle() {
    for (const key of Object.keys(FIGURE.max ?? {})) state[key] = Math.min(state[key], top(key));
  }

  function draw(seen = state, phase = 1) {
    drawing.innerHTML = FIGURE.draw(seen, t, phase, FIGURE.from);
    drawing.setAttribute('aria-label', FIGURE.say(state, t));
    if (FIGURE.says) said.textContent = FIGURE.say(state, t);
  }

  function show() {
    draw();
    for (const w of widgets) w();
  }

  function report(announce) {
    channel?.stateChanged({
      params: { ...state },
      tableRows: FIGURE.rows(state, t),
      ...(announce ? { liveAnnouncement: FIGURE.say(state, t) } : {}),
    });
  }

  /** Moves to a new state: at once, or drawing what lies between when the reader has not asked for stillness. */
  function go(changes, announce = true) {
    const before = { ...state };
    Object.assign(state, changes);
    settle();
    cancelAnimationFrame(frame);
    const glide = (FIGURE.glide ?? []).filter((k) => typeof state[k] === 'number' && before[k] !== state[k]);
    if (still || capturing || glide.length === 0) show();
    else {
      for (const w of widgets) w();
      const start = performance.now();
      const long = FIGURE.glideMs ?? 700;
      const tick = (now) => {
        // The first frame can carry a time from just before the start: a motion never goes back beyond where it began.
        const p = Math.min(1, Math.max(0, now - start) / long);
        const e = 1 - (1 - p) ** 3;
        const seen = { ...state };
        for (const k of glide) seen[k] = before[k] + (state[k] - before[k]) * e;
        draw(p < 1 ? seen : state, p);
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    report(announce);
  }

  function stop() {
    clearInterval(playing);
    playing = 0;
  }

  const el = (name, props = {}, ...inside) => {
    const e = Object.assign(document.createElement(name), props);
    e.append(...inside);
    return e;
  };

  const MAKE = {
    range(c) {
      const words = el('span');
      const input = el('input', { type: 'range', min: String(c.min), step: String(c.step ?? 1) });
      input.oninput = () => { stop(); cancelAnimationFrame(frame); state[c.key] = Number(input.value); settle(); show(); report(false); };
      input.onchange = () => report(true);
      widgets.push(() => {
        input.max = String(Math.min(c.max ?? Infinity, top(c.key)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t, state);
        input.setAttribute('aria-valuetext', c.value ? c.value(t, state) : String(state[c.key]));
      });
      return el('label', { className: 'range' }, words, input);
    },
    select(c) {
      const words = el('span');
      const input = el('select');
      input.onchange = () => { stop(); go({ [c.key]: input.value, ...(c.also ?? {}) }); };
      widgets.push(() => {
        const list = c.options(t);
        if (input.options.length !== list.length || input.options[0].textContent !== list[0][1]) input.replaceChildren(...list.map(([value, label]) => el('option', { value }, label)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t);
      });
      return el('label', {}, words, input);
    },
    check(c) {
      const words = el('span');
      const input = el('input', { type: 'checkbox' });
      input.onchange = () => { stop(); go({ [c.key]: input.checked }); };
      widgets.push(() => { input.checked = state[c.key]; words.textContent = c.label(t); });
      return el('label', {}, input, words);
    },
    steps(c) {
      const back = el('button', { type: 'button' });
      const next = el('button', { type: 'button' });
      const run = el('button', { type: 'button' });
      const count = el('span', { className: 'count' });
      const last = () => Math.min(c.max ?? Infinity, top(c.key));
      back.onclick = () => { stop(); if (state[c.key] > 0) go({ [c.key]: Math.ceil(state[c.key]) - 1 }); };
      next.onclick = () => { stop(); go({ [c.key]: state[c.key] >= last() ? 0 : Math.floor(state[c.key]) + 1 }); };
      run.onclick = () => {
        if (playing) { stop(); show(); report(true); return; }
        const forward = () => {
          if (state[c.key] >= last()) { stop(); show(); report(true); return; }
          go({ [c.key]: Math.floor(state[c.key]) + 1 }, false);
        };
        if (state[c.key] >= last()) go({ [c.key]: 0 }, false);
        playing = setInterval(forward, c.everyMs ?? 1100);
        forward();
      };
      widgets.push(() => {
        back.textContent = c.words(t).back;
        next.textContent = state[c.key] >= last() ? c.words(t).again : c.words(t).next;
        run.textContent = playing ? c.words(t).stop : c.words(t).run;
        back.setAttribute('aria-disabled', String(state[c.key] <= 0));
        run.hidden = still;
        count.textContent = c.words(t).count(state[c.key], last());
      });
      return el('div', { className: 'steps' }, back, next, run, count);
    },
    goto(c) {
      const b = el('button', { type: 'button' });
      b.onclick = () => { const to = c.to(state); if (to) channel?.navigateRef({ targetNodeId: to }); };
      widgets.push(() => { b.hidden = !channel || !c.to(state); b.textContent = c.label(t, state); });
      return b;
    },
  };

  function write() {
    document.title = t.title;
    root.lang = lang;
  }

  controls.append(...FIGURE.controls.map((c) => MAKE[c.type](c)));
  FIGURE.wire?.({ drawing, state, go, stop, show, report: () => report(true), still: () => still });
  write();
  show();

  acceptFigureChannel(window, {
    onInit(params, opened) {
      channel = opened;
      lang = params.locale;
      t = FIGURE.text[lang];
      capturing = params.mode === 'capture';
      still = still || params.reducedMotion === true;
      root.dataset.theme = params.theme;
      Object.assign(state, params.initialParams);
      settle();
      write();
      show();
      channel.resize({ heightPx: document.querySelector('main').scrollHeight });
      report(false);
    },
    onSetState(params) {
      stop();
      go(params.params, !capturing);
      if (capturing && params.stepId) channel.captureReady({ plateId: params.stepId, svgMarkup: new XMLSerializer().serializeToString(drawing) });
    },
  });

})();

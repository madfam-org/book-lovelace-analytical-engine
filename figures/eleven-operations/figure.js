// The eleven operations of Note D: two equations with two unknowns, solved on the columns of the engine.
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

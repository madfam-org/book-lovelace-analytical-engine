// The machine of three dials by which Menabrea explains the difference engine: it makes the squares by adding alone.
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

// node figkit/every.mjs <a book's folder, or a folder of books> [states]: draws, says and measures every made figure at many of its states, between them too, in each language.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root = process.argv[2]; const many = Number(process.argv[3] ?? 80);
const mark = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'runtime.js'), 'utf8').split('\n').find((l) => /^(const|let|function)/.test(l));
let seed = 7; const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
let calls = 0; let bad = 0; let figures = 0;
for (const book of existsSync(join(root, 'work.yaml')) ? ['.'] : readdirSync(root)) {
  const dir = join(root, book, 'figures'); if (!existsSync(dir)) continue;
  for (const id of readdirSync(dir)) {
    const code = readFileSync(join(dir, id, 'figure.js'), 'utf8'); const at = code.indexOf(mark);
    if (at < 0) { console.log(id, 'has no runtime'); bad += 1; continue; }
    const F = vm.runInNewContext(`${code.slice(0, at)}\nreturn FIGURE; })()`, { console, Intl, matchMedia: () => ({ matches: false }) }); figures += 1;
    const pick = (q, how) => (q.type === 'number' ? (how < 0.15 ? q.min : how > 0.85 ? q.max : q.min + Math.round(((q.max - q.min) * chance()) / (q.step ?? 1)) * (q.step ?? 1)) : q.enum ? q.enum[Math.floor(chance() * q.enum.length)] : q.type === 'boolean' ? chance() > 0.5 : q.default);
    const states = [{ ...F.defaults }, ...F.plates.map((p) => ({ ...F.defaults, ...p.params }))];
    for (let n = 0; n < many; n += 1) states.push(Object.fromEntries(Object.entries(F.parameters).map(([k, q]) => [k, pick(q, chance())])));
    for (const s of states) for (const [k, f] of Object.entries(F.max ?? {})) s[k] = Math.min(s[k], f(s));
    const told = new Set();
    const go = (what, s, t, f) => { calls += 1; try { const out = f(); if (/NaN|undefined|Infinity|\[object/.test(JSON.stringify(out))) throw new Error(`a value is missing: ${JSON.stringify(out).match(/.{0,40}(NaN|undefined|Infinity|\[object).{0,20}/)[0]}`); } catch (e) { bad += 1; const m = `${what} ${e.message}`; if (!told.has(m)) { told.add(m); console.log(book, id, m, JSON.stringify(s)); } } };
    states.forEach((s, i) => { for (const t of Object.values(F.text)) {
      go('draw', s, t, () => F.draw(s, t, 1, F.from)); go('say', s, t, () => F.say(s, t)); go('rows', s, t, () => F.rows(s, t));
      const before = states[Math.max(0, i - 1)];
      for (const e of [0.13, 0.5, 0.92]) { const seen = { ...s }; for (const k of F.glide ?? []) if (typeof s[k] === 'number') seen[k] = before[k] + (s[k] - before[k]) * e; go('glide', seen, t, () => F.draw(seen, t, e, F.from)); }
    } });
  }
}
console.log(`${figures} figures, ${calls} calls, ${bad} fail`);

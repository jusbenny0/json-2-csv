const path = require('path');
const [m, o, n] = process.argv.slice(2).map((d) => require(path.resolve(d, 'lib/converter.js')).json2csv);
const run = (fn, d, opt) => { try { return JSON.stringify(fn(structuredClone(d), { ...opt })); } catch (e) { return 'THROW ' + e.message; } };
const show = (t, d, opt) => console.log(t, '\n  main', run(m, d, opt), '\n  b08a', run(o, d, opt), '\n  df35', run(n, d, opt));
const X = { expandArrayObjects: true }, U = { unwindArrays: true };
const A = [{ arr: [{ 'baz.a': 1, bazaar: 2 }] }];
const sub = [{ arr: [{ sub: [{ 'baz.a': 1, bazaar: 2 }] }] }];
const deep = [{ p: [{ q: [{ r: [{ 'baz.a': 1, bazaar: 2 }], rr: 3 }] }] }];
for (const [t, opt] of [['expand', X], ['unwind', U], ['both', { ...X, ...U }]]) {
  show('A arr.baz ' + t, A, { ...opt, excludeKeys: ['arr.baz'] });
  show('sub none ' + t, sub, opt);
  for (const k of ['arr.sub', 'arr.sub.baz', 'arr.sub\\\\.baz']) show('sub ' + k + ' ' + t, sub, { ...opt, excludeKeys: [k] });
  show('deep none ' + t, deep, opt);
  for (const k of ['p.q', 'p.q.r', 'p.q\\\\*.r']) show('deep ' + k + ' ' + t, deep, { ...opt, excludeKeys: [k] });
}
const bs = [{ a: 0, 'a\\': 1, 'a\\\\': { b: 2 }, 'a\\b': 3, 'a\\.c': 4, ab: 5 }];
show('backslash none', bs, {}); for (const k of ['a', 'a\\', 'a\\\\', 'a.']) show('backslash ' + JSON.stringify(k), bs, { excludeKeys: [k] });
console.log('== table');
const T = [{ id: 1, password: 'p', passwordHash: 'h', meta_a: 1, meta_b: 2, meta: 3, address: 4, address1: 5, addressLine: 6, user: { password: 7, meta_a: 8, address1: 9 } }];
for (const [s, r] of [['password', /^password/], ['meta_', /^meta_/], ['address*', /^address/]])
  console.log(s, 'main/string', run(m, T, { excludeKeys: [s] }), '\n   df35/string', run(n, T, { excludeKeys: [s] }), '\n   df35/RegExp', run(n, T, { excludeKeys: [r] }), 'equal', run(m, T, { excludeKeys: [s] }) === run(n, T, { excludeKeys: [r] }));
console.log('== fuzz');
let seed = 7; const rnd = (x) => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % x; };
const names = ['a', 'ab', 'a.b', 'b', 'b.a', 'ba', 'a.ab', 'c'];
const obj = (d) => { const r = {}; for (let i = 0; i <= rnd(3); i++) r[names[rnd(8)]] = d && rnd(2) ? (rnd(2) ? [obj(d - 1)] : obj(d - 1)) : 1; return r; };
const un = (s) => s.replace(/\\/g, ''); const hdr = (fn, d, opt) => fn(structuredClone(d), opt).split('\n')[0].split(',').filter(Boolean);
const bad = { b08a: 0, df35: 0 }; let total = 0, ex = null;
for (let i = 0; i < 20000; i++) {
  const w = rnd(2), d = [w ? { arr: [obj(3)], arrival: 1 } : obj(3)], opt = [{}, X, { arrayIndexesAsKeys: true }][rnd(3)], k = (w ? (opt.arrayIndexesAsKeys ? 'arr.0.' : 'arr.') : '') + ['a', 'b', 'ab', 'ba'][rnd(4)];
  const want = hdr(m, d, opt).filter((h) => un(h) !== k && !un(h).startsWith(k + '.')).join();
  total++;
  for (const [name, fn] of [['b08a', o], ['df35', n]]) { const got = hdr(fn, d, { ...opt, excludeKeys: [k] }).join(); if (got !== want) { bad[name]++; if (name === 'df35') ex ??= JSON.stringify([d, opt, k, got, want]); } }
}
console.log('fuzz', total, bad, ex);

const path = require('path');
const [b, f] = process.argv.slice(2).map((d) => require(path.resolve(d, 'lib/converter.js')).json2csv);
const run = (fn, d, o) => { try { return JSON.stringify(fn(structuredClone(d), { ...o })); } catch (e) { return 'THROW ' + e.message; } };
const flat = [{ id: 1, identifier: 2, ID: 3, address1: 4, address2: 5, addressBook: 6, meta_a: 7, meta_b: 8, x: { id: 9, meta_c: 10 } }];
const nested = [{ user: { name: 'a', nameFull: 'b' }, username: 'c', userId: 3 }];
const arr = [{ arr: [{ a: 1, ab: { c: 2 } }], arrival: [{ a: 2 }] }];
const dot = [{ 'baz.a': 1, 'baz.ab': 2, baz: { a: 3 }, bazaar: 4 }];
const odd = [{ 'a(b)': 1, 'a(b)c': 2, 'a|b': 3, a: 4, b: 5, xb: 6, $ref: 7, $refs: 8, 'c*': 9, 'c*d': 10, '^z': 11, 'q[0]': 12, 'p$': 13, 'p$q': 14, 'n(': 15 }];
const cases = [
  ['plain', flat, ['id'], {}], ['case', flat, ['ID'], {}], ['prefix address', flat, ['address'], {}], ['prefix meta_', flat, ['meta_'], {}],
  ['glob address*', flat, ['address*'], {}], ['address.*', flat, ['address.*'], {}], ['address\\d', flat, ['address\\d'], {}], ['meta_*', flat, ['meta_*'], {}],
  ['alt id|address1', flat, ['id|address1'], {}], ['alt nested foo|id', flat, ['foo|id'], {}], ['^id', flat, ['^id'], {}], ['id$', flat, ['id$'], {}], ['empty', flat, [''], {}],
  ['RegExp', flat, [/^id/], {}], ['RegExp /g', flat, [/id/g], {}],
  ['nested user', nested, ['user'], {}], ['user.', nested, ['user.'], {}], ['user.name', nested, ['user.name'], {}], ['user\\.name', nested, ['user\\.name'], {}], ['user.n', nested, ['user.n'], {}], ['user.*', nested, ['user.*'], {}],
  ['user noexpand', nested, ['user'], { expandNestedObjects: false }],
  ['arr expand', arr, ['arr'], { expandArrayObjects: true }], ['arr noexpand', arr, ['arr'], {}], ['arr unwind', arr, ['arr'], { unwindArrays: true }], ['arr unwind+expand', arr, ['arr'], { unwindArrays: true, expandArrayObjects: true }],
  ['arr.a expand', arr, ['arr.a'], { expandArrayObjects: true }], ['arr.a unwind', arr, ['arr.a'], { unwindArrays: true }], ['arr.ab expand', arr, ['arr.ab'], { expandArrayObjects: true }],
  ['idx arr', arr, ['arr'], { arrayIndexesAsKeys: true }], ['idx arr.0', arr, ['arr.0'], { arrayIndexesAsKeys: true }], ['idx arr.0.a', arr, ['arr.0.a'], { arrayIndexesAsKeys: true }],
  ['idx .1 vs .10', [{ l: Array(12).fill(0) }], ['l.1'], { arrayIndexesAsKeys: true }],
  ['dot baz', dot, ['baz'], {}], ['dot baz.a', dot, ['baz.a'], {}], ['dot baz\\.a', dot, ['baz\\.a'], {}], ['dot baz\\\\.a', dot, ['baz\\\\.a'], {}], ['dot baz\\\\\\.a', dot, ['baz\\\\\\.a'], {}], ['dot baz noescape', dot, ['baz'], { escapeHeaderNestedDots: false }],
  ['dotted key in array', [{ arr: [{ 'baz.a': 1, bazaar: 2 }] }], ['arr.baz'], { expandArrayObjects: true }],
  ['dotted key in 2 arrays', [{ o: [{ arr: [{ 'baz.a': 1, k: 2 }], z: 1 }] }], ['o.arr'], { expandArrayObjects: true }],
  ['dotted key in array unwind', [{ arr: [{ 'baz.a': 1, bazaar: 2 }] }], ['arr.baz'], { unwindArrays: true }],
  ...['a(b)', 'a\\(b\\)', 'a|b', '$ref', '\\$ref', 'c*', 'c\\*', '^z', 'q[0]', 'p$', 'n('].map((k) => ['odd ' + k, odd, [k], {}]),
  ['keys strings', nested, ['user'], { keys: ['username', 'userId', 'user.name'] }], ['keys obj', nested, ['user'], { keys: [{ field: 'username', title: 'U' }, { field: 'user.name', title: 'N' }] }],
  ['wildcard', nested, ['user.name'], { keys: [{ field: 'user', wildcardMatch: true }] }],
  ['wildcard+unwind', arr, ['arr.a'], { keys: [{ field: 'arr', wildcardMatch: true }], unwindArrays: true }],
];
let same = 0;
for (const [n, d, ex, o] of cases) {
  const x = run(b, d, { ...o, excludeKeys: ex }), y = run(f, d, { ...o, excludeKeys: ex });
  if (x === y) { same++; console.log('SAME ', n, x.slice(0, 150)); } else console.log('DIFF ', n, '\n   base', x, '\n   fix ', y);
}
console.log('same', same, 'of', cases.length);

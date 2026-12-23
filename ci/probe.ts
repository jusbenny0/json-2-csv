const [base, prev, next] = ['base', 'prev', 'next'].map((d) => require(`/tmp/${d}/src/converter`).json2csv);
const A = { expandArrayObjects: true }, U = { unwindArrays: true };
const one = [{ arr: [{ 'baz.a': 1, bazaar: 2 }] }];
const two = [{ arr: [{ sub: [{ 'baz.a': 1, bazaar: 2 }] }] }];
const three = [{ arr: [{ sub: [{ deep: [{ 'baz.a': 1, bazaar: 2 }] }] }] }];
const obj = [{ arr: [{ sub: { 'baz.a': 1, bazaar: 2 }, subway: 3 }] }];
const top = [{ o: { 'baz.a': 1, bazaar: 2 } }];
const slash = [{ 'baz\\': 1, 'baz\\x': 2, bazaar: 3, baz: 4 }];
const slashObj = [{ 'baz\\': { a: 1 }, bazaar: 3, baz: { b: 4 } }];
const slashArr = [{ arr: [{ 'baz\\': 1, 'baz\\.a': 2, bazaar: 3 }] }];
const cases: any[] = [];
for (const o of [A, U, { ...A, ...U }, { ...A, escapeHeaderNestedDots: false }, { arrayIndexesAsKeys: true, ...A }, {}]) {
    for (const k of ['arr', 'arr.', 'arr.baz', 'arr.0.baz']) cases.push([one, k, o]);
    for (const k of ['arr.sub', 'arr.sub.baz', 'arr.sub\\\\*.baz']) cases.push([two, k, o], [obj, k, o]);
    for (const k of ['arr.sub', 'arr.sub.deep', 'arr.sub\\\\*.deep\\\\*.baz']) cases.push([three, k, o]);
    cases.push([top, 'o.baz', o]);
    for (const k of ['baz', 'baz\\\\']) cases.push([slash, k, o], [slashObj, k, o]);
    for (const k of ['arr.baz', 'arr.baz\\\\']) cases.push([slashArr, k, o]);
}
const run = (f: any, d: any, k: string, o: any) => { try { return JSON.stringify(f(JSON.parse(JSON.stringify(d)), { ...o, excludeKeys: [k] })); } catch (e: any) { return 'THROWS ' + e.message; } };
let same = 0;
for (const [d, k, o] of cases) {
    const [b, p, n] = [base, prev, next].map((f) => run(f, d, k, o));
    if (b === n && p === n) { same++; continue; }
    console.log(`PROBE ${JSON.stringify(d)} [${k}] ${JSON.stringify(o)}\n   base ${b}\n   prev ${p}\n   next ${n}`);
}
console.log(`PROBE same ${same} of ${cases.length}`);

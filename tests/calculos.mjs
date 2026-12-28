import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import vm from 'node:vm';
vm.runInThisContext(readFileSync(new URL('../public/core.js', import.meta.url), 'utf8')); const C = Core, eq = assert.equal, igual = (a, b) => eq(JSON.stringify(a), JSON.stringify(b));
eq(Math.round(C.goteo(1000, 8)), 42); eq(C.enMl(400, 1000, 2), 0.8); eq(C.red(C.imc(70, 1.7), 1), 24.2); eq(Math.round(C.pam(120, 80)), 93);
for (const [t, n] of [['0,7', 0.7], ['0.7', 0.7], ['1.500', 1500], ['1.500,5', 1500.5], ['-250', -250], ['0.125', 0.125], ['12', 12]]) eq(C.numero(t), n, t);
for (const t of ['', 'abc', '1,2,3', '12 ml', '--3']) assert.ok(Number.isNaN(C.numero(t)), t);
for (const k of Object.keys(C.CUENTAS)) for (let i = 0; i < 400; i++) { const e = C.cuenta(k); assert.ok(Number.isFinite(e.r) && e.pasos.length > 1 && e.p && e.u, k); assert.ok(C.acierta(e, C.nf(e.r, 4)), `${k}: ${e.r}`); assert.ok(!C.acierta(e, String((Math.abs(e.r) + 1) * 3)), k); assert.ok(!/NaN|undefined|Infinity/.test(e.p + e.pasos.join())); }
igual(C.parto('2026-01-01', '2026-01-15'), { fpp: '2026-10-08', sem: 2, dias: 0, valida: true }); eq(C.parto('2026-05-01', '2026-01-01').valida, false); eq(C.parto('x', '2026-01-01'), null);
const sano = { fr: 16, sat: 98, o2: false, tas: 120, fc: 70, con: false, t: 36.5 }; eq(C.news(sano).total, 0); eq(C.news({ ...sano, fr: 26 }).nivel, 1); eq(C.news({ ...sano, fr: 26, fc: 118 }).nivel, 2); eq(C.news({ fr: 26, sat: 90, o2: true, tas: 88, fc: 132, con: true, t: 39.5 }).total, 19);
for (const [k, v, p] of [['fr', 8, 3], ['fr', 9, 1], ['fr', 12, 0], ['fr', 21, 2], ['fr', 25, 3], ['sat', 91, 3], ['sat', 92, 2], ['sat', 94, 1], ['sat', 96, 0], ['tas', 90, 3], ['tas', 100, 2], ['tas', 110, 1], ['tas', 111, 0], ['tas', 220, 3], ['fc', 40, 3], ['fc', 50, 1], ['fc', 90, 0], ['fc', 110, 1], ['fc', 130, 2], ['fc', 131, 3], ['t', 35, 3], ['t', 36, 1], ['t', 38, 0], ['t', 39, 1], ['t', 39.1, 2]]) eq(C.news({ ...sano, [k]: v }).p[k], p, `${k} ${v}`);
igual(C.repaso(undefined, true, 100), [1, 101]); igual(C.repaso([4, 0], false, 100), [0, 100]); igual(C.repaso([6, 0], true, 100), [6, 160]);
igual(C.elegir(['a', 'b', 'c'], { a: [2, 200], b: [1, 50] }, 100, 3), ['b', 'c', 'a']); eq(C.racha({ 9: 1, 10: 1, 7: 1 }, 10), 2); eq(C.racha({ 9: 1 }, 10), 1);
const u = C.une(C.vacio(), { q: { x: [2, 50], malo: ['a', 1], n: [99, 1] }, c: { k: [5, 3], z: [2, 3] }, d: { 10: [1, 2], zz: [1, 1] }, ex: [[1, 2, 3], 'no'], fecha: '<b>', tema: 'rosa' }); igual(u.q, { x: [2, 50] }); igual(u.c, { z: [2, 3] }); igual(u.d, { 10: [1, 2] }); igual(u.ex, [[1, 2, 3]]); eq(u.fecha, ''); eq(u.tema, '');
for (const m of [null, 3, [], 'x']) C.une(C.vacio(), m);
console.log('Cálculos, puntajes, repaso y copias: bien.');

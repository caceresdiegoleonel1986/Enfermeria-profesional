// Revisa que todo el contenido esté completo y bien enlazado.
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import vm from 'node:vm';
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8'), archivos = [...html.matchAll(/script src="([^"]+)"/g)].map((m) => m[1]);
for (const f of archivos.filter((f) => f !== 'app.js')) vm.runInThisContext(readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8'), { filename: f });
const fallas = [], ve = (c, m) => { if (!c) fallas.push(m); }, unicos = (a, n) => { const s = new Set(); for (const x of a) { ve(!s.has(x), `${n} repetido: ${x}`); s.add(x); } };
unicos(CLASES.map((c) => c.id), 'clase'); unicos(CLASES.flatMap((c) => c.q.map((q) => q.id)), 'pregunta');
for (const [n, l] of Object.entries({ CASOS, PASOS, ESCALAS, LAMINAS })) unicos(l.map((x) => x.id), n);
for (const [n, l] of Object.entries({ MEDICAMENTOS, GLOSARIO, SIGLAS, LABORATORIO })) unicos(l.map((x) => x[0]), n);
for (const c of CLASES) {
  ve(c.b.length >= 4, `${c.id}: muy corta`); ve(c.q.length >= 2, `${c.id}: pocas preguntas (${c.q.length})`);
  for (const f of c.f) ve(FUENTES[f], `${c.id}: fuente desconocida ${f}`);
  let ancho = 0; for (const [k, v] of c.b) { if (k === 't') { ve(!ancho || v.length === ancho, `${c.id}: tabla despareja: ${v.join(' | ')}`); ancho = v.length; ve(v.every(Boolean), `${c.id}: celda vacía: ${v.join(' | ')}`); } else ancho = 0; const t = [v].flat().join(' '); ve((t.match(/\*\*/g) || []).length % 2 === 0, `${c.id}: negrita sin cerrar: ${t}`); }
  for (const q of c.q) { ve(q.e, `${q.id}: sin explicación`); ve(new Set([q.ok, ...q.no]).size === q.no.length + 1, `${c.id}: opciones repetidas: ${q.p}`); ve(q.no.length <= 3, `${c.id}: más de cuatro opciones: ${q.p}`); }
}
const mat = new Set(MATERIAS.map((m) => m.id)), enGrupo = SECCIONES.flatMap(([, ids]) => ids);
ve(enGrupo.length === mat.size && new Set(enGrupo).size === mat.size && enGrupo.every((id) => mat.has(id)), 'cada tema va en un solo grupo');
for (const x of [...CASOS, ...PASOS, ...LAMINAS]) ve(mat.has(x.m), `${x.id}: materia ${x.m}`);
for (const c of CASOS) for (const s of c.s) { ve(s[1].length === 3 && s[1].filter((o) => o[2]).length === 1, `${c.id}: ${s[0]}`); ve(s[1].every((o) => o[0] && o[1]), `${c.id}: falta texto`); }
for (const p of PASOS) { ve(p.s.length >= 5 && p.c && p.mat && p.f?.length, p.id); for (const f of p.f || []) ve(FUENTES[f], `${p.id}: fuente desconocida ${f}`); unicos(p.s, p.id); }
for (const e of ESCALAS) { const min = e.i.reduce((a, [, o]) => a + Math.min(...o.map((x) => x[1])), 0), max = e.i.reduce((a, [, o]) => a + Math.max(...o.map((x) => x[1])), 0); for (let n = min; n <= max; n++) try { ve(e.r(n), `${e.id} ${n}`); } catch { fallas.push(`${e.id}: sin lectura para ${n}`); } if (e.f) ve(FUENTES[e.f], e.id); }
for (const l of LAMINAS) { const [, , w, h] = l.vb.split(' ').map(Number); for (const [x, y, n, q] of l.p) ve(x > 8 && y > 8 && x < w - 8 && y < h - 8 && n && q, `${l.id}: punto ${n}`); }
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'); for (const f of archivos) ve(sw.includes(`'${f}'`), `sw.js no guarda ${f}`);
const usadas = new Set([...CLASES.flatMap((c) => c.f), ...ESCALAS.map((e) => e.f), ...PASOS.flatMap((p) => p.f), 'vac2026', 'tomapas', 'tojuegos']); unicos([...readFileSync(new URL('../public/contenido/consulta.js', import.meta.url), 'utf8').split('ESCALAS')[0].matchAll(/^ {2}(\w+): \[/gm)].map((m) => m[1]), 'clave de fuente');
for (const l of LABORATORIO) ve(l.length === 3 || (/^(\d{6}|[a-z-]+\/[a-z-]+\/)$/.test(l[3]) && l[4]), `laboratorio: ${l[0]}`); for (const f of Object.keys(FUENTES)) ve(usadas.has(f), `fuente sin usar: ${f}`);
// El cuerpo para tocar.
const clases = new Set(CLASES.map((c) => c.id)); for (const [n, l] of Object.entries({ MAPAS, RECORRIDOS, SEPARAR, SIMULADORES })) unicos(l.map((x) => x.id), n);
for (const m of MAPAS) { ve(clases.has(m.clase), `${m.id}: clase ${m.clase}`); unicos(m.z.map((z) => z[0]), m.id); unicos(m.z.map((z) => z[1]), m.id); for (const z of m.z) ve(z.length === 4 && z[2] && z[3].startsWith('<'), `${m.id}: ${z[0]}`); }
for (const r of RECORRIDOS) { unicos([...r.p.map((p) => p[0]), ...(r.x || [])], r.id); ve(r.p.length >= 5 && r.p.every((p) => p[0] && p[1]), r.id); }
for (const s of SEPARAR) { ve(s.i.length >= 8, s.id); unicos(s.i.map((i) => i[0]), s.id); for (const i of s.i) ve(s.g[i[1]] && i[2], `${s.id}: ${i[0]}`); s.g.forEach((_, g) => ve(s.i.some((i) => i[1] === g), `${s.id}: grupo vacío ${g}`)); }
// Compatibilidad de glóbulos rojos contra la tabla ABO y Rh escrita a mano.
const RECIBE = { O: ['O'], A: ['A', 'O'], B: ['B', 'O'], AB: ['A', 'B', 'AB', 'O'] }; let pares = 0;
for (const r in RECIBE) for (const d in RECIBE) for (const a of ['negativo', 'positivo']) for (const b of ['negativo', 'positivo']) { pares++; const bien = RECIBE[r].includes(d) && !(a === 'negativo' && b === 'positivo'), i = SEPARAR.find((s) => s.id === 'grupos').i.find((x) => x[0] === `Persona ${r} ${a}. Bolsa ${d} ${b}.`); ve(i && i[1] === (bien ? 0 : 1), `compatibilidad: ${r} ${a} con ${d} ${b}`); }
ve(pares === 64, 'faltan pares de grupos'); for (const x of [...RECORRIDOS, ...SEPARAR]) ve(!x.clase || clases.has(x.clase), `${x.id}: clase ${x.clase}`);
// Cada reto empieza sin resolver y tiene solución moviendo los controles.
for (const s of SIMULADORES) { ve(clases.has(s.clase), `${s.id}: clase`); const ejes = s.c.map(([k, , a, b, p]) => [k, Array.from({ length: Math.floor((b - a) / p) + 1 }, (_, i) => a + i * p)]);
  let combos = [{}]; for (const [k, vs] of ejes) combos = combos.flatMap((c) => vs.map((v) => ({ ...c, [k]: v }))); for (const c of combos) ve(!/NaN|undefined|Infinity/.test(JSON.stringify([s.s(c), s.l(c)])) && s.l(c), `${s.id}: sin lectura`);
  for (const [t, ini, ok] of s.r) { ve(ejes.every(([k, vs]) => vs.includes(ini[k])), `${s.id}: partida fuera de escala: ${t}`); ve(!ok(ini), `${s.id}: ya resuelto: ${t}`); ve(combos.some((c) => ok(c)), `${s.id}: sin solución: ${t}`); } }
// La respuesta correcta no debería delatarse por ser la más larga.
const qs = CLASES.flatMap((c) => c.q), larga = qs.filter((q) => q.no.every((n) => q.ok.length > n.length * 1.3)).length;
ve(!larga, `la correcta se delata por larga en ${larga} preguntas`);
console.log(`${MATERIAS.length} temas, ${CLASES.length} clases, ${qs.length} preguntas, ${CASOS.length} casos, ${PASOS.length} procedimientos, ${LAMINAS.length} láminas, ${MEDICAMENTOS.length} medicamentos, ${GLOSARIO.length} términos. Correcta notoriamente más larga: ${larga}. Con fuente: ${CLASES.filter((c) => c.f.length).length}.`);
if (fallas.length) { console.error(fallas.join('\n')); process.exit(1); }

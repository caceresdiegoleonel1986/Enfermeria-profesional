'use strict';
/* Lógica sin pantalla: contenido, repaso, cuentas y escalas. Se prueba en tests/contenido.mjs y tests/calculos.mjs */
{
const DIAS = [0, 1, 3, 7, 15, 30, 60]; // cada acierto espacia el repaso; un error lo trae de vuelta
const baraja = (a, r = Math.random) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const dia = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
const repaso = (v, bien, hoy) => { const c = bien ? Math.min((v?.[0] ?? 0) + 1, DIAS.length - 1) : 0; return [c, hoy + DIAS[c]]; };
const toca = (v, hoy) => !!v && v[1] <= hoy;
/* Primero lo que toca repasar, después lo nuevo y al final lo que podía esperar. */
const elegir = (ids, prog, hoy, n, r) => { const g = [[], [], []]; for (const i of baraja(ids, r)) g[!prog[i] ? 1 : toca(prog[i], hoy) ? 0 : 2].push(i); return g.flat().slice(0, n); };
const cuota = (pendientes, dias) => Math.ceil(pendientes / Math.max(1, dias > 4 ? dias - 2 : dias));
/* Busca sin importar mayúsculas ni acentos. */
const plano = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
/* Identificador estable: si se agregan o reordenan preguntas, el progreso no se mezcla. */
const huella = (t) => { let h = 5381; for (const c of t) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };

/* ---------- Contenido ----------
   # id | Título          abre una clase
   @ fuente, fuente       fuentes leídas (claves de FUENTES). Sin esta línea, la clase queda «sin cotejar»
   ~ texto                qué parte falta cotejar
   ## Subtítulo · - punto · > alerta de seguridad · | celda | celda | · texto común
   ? pregunta             seguida de + correcta, - incorrectas y ! explicación */
function leer(materia, texto) {
  const clases = []; let c, q;
  texto.split('\n').forEach((cruda, n) => {
    const l = cruda.trim(); if (!l) return;
    const s = l[0], v = l.slice(1).trim(), mal = (m) => { throw new Error(`${materia}, línea ${n + 1}: ${m}: ${l}`); };
    if (l.startsWith('# ')) { const [id, t] = v.split('|').map((x) => x.trim()); if (!t) mal('falta el título'); clases.push((c = { id: `${materia}.${id}`, m: materia, t, f: [], falta: '', b: [], q: [] })); q = null; return; }
    if (!c) mal('texto fuera de una clase');
    if (q) {
      if (s === '+') { if (q.ok) mal('dos respuestas correctas'); q.ok = v; } else if (s === '-') q.no.push(v);
      else if (s === '!') { q.e = v; if (!q.ok || q.no.length < 2) mal('faltan opciones'); q.id = `${c.id}.${huella(q.p)}`; c.q.push(q); q = null; } else mal('pregunta sin cerrar');
      return;
    }
    if (s === '?') q = { p: v, no: [], c: c.id };
    else if (s === '@') c.f = v.split(',').map((x) => x.trim());
    else if (s === '~') c.falta = v;
    else if (l.startsWith('## ')) c.b.push(['h', l.slice(3)]);
    else if (s === '-') c.b.push(['l', v]);
    else if (s === '>') c.b.push(['a', v]);
    else if (s === '|') c.b.push(['t', l.slice(1, -1).split('|').map((x) => x.trim())]);
    else c.b.push(['p', l]);
  });
  if (q) throw new Error(`${materia}: quedó una pregunta sin cerrar`);
  return clases;
}

/* ---------- Cuentas ---------- */
const red = (x, d = 0) => { const p = 10 ** d; return Math.round((x + Number.EPSILON) * p) / p; };
const goteo = (ml, h, factor = 20) => (ml * factor) / (h * 60);
const enMl = (dosis, mg, ml) => (dosis * ml) / mg;
const imc = (kg, m) => kg / (m * m);
const pam = (s, d) => (s + 2 * d) / 3;
const nf = (x, d = 2) => new Intl.NumberFormat('es-AR', { maximumFractionDigits: d }).format(x);
/* Acepta «0,7», «0.7», «1.500» y «1500». Devuelve NaN si no se entiende. */
const numero = (t) => { let s = String(t).trim().replace(/\s/g, ''); if (!/^-?\d[\d.,]*$/.test(s)) return NaN; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return Number(s); };
const acierta = (e, t) => { const n = numero(t); return Number.isFinite(n) && Math.abs(n - e.r) <= e.tol + 1e-9; };

const CUENTAS = {
  goteo: ['Goteo con macrogotero', (u) => { const h = u([4, 6, 8, 12, 24]), ml = u(h === 24 ? [1000, 1500, 2000, 3000] : [250, 500, 1000]), x = goteo(ml, h);
    return { p: `Indican ${nf(ml)} ml de solución fisiológica a pasar en ${h} horas. ¿A cuántas gotas por minuto regulás el macrogotero (20 gotas = 1 ml)?`, r: Math.round(x), u: 'gotas/min', tol: 1, pasos: [`Pasá las horas a minutos: ${h} × 60 = ${nf(h * 60)} min.`, `Multiplicá el volumen por 20 gotas: ${nf(ml)} × 20 = ${nf(ml * 20)} gotas.`, `Dividí: ${nf(ml * 20)} ÷ ${nf(h * 60)} = ${nf(x)}, o sea ${Math.round(x)} gotas/min.`, `Atajo: ml ÷ (horas × 3).`] }; }],
  micro: ['Goteo con microgotero', (u) => { const h = u([2, 4, 5, 8, 10]), v = u([10, 15, 20, 25, 30, 40, 50]), ml = v * h;
    return { p: `Hay que pasar ${nf(ml)} ml en ${h} horas con microgotero (60 microgotas = 1 ml). ¿Cuántas microgotas por minuto?`, r: v, u: 'microgotas/min', tol: 0.5, pasos: [`Volumen por hora: ${nf(ml)} ÷ ${h} = ${v} ml/h.`, `Con microgotero, los ml por hora son iguales a las microgotas por minuto: ${v}.`] }; }],
  bomba: ['Velocidad de la bomba', (u) => { const min = u([20, 30, 40, 60, 90, 120]), ml = u([50, 100, 150, 200, 250]), x = (ml * 60) / min;
    return { p: `Un antibiótico viene diluido en ${ml} ml y debe pasar en ${min} minutos. ¿A cuántos ml/h programás la bomba?`, r: red(x, 1), u: 'ml/h', tol: 1, pasos: [`Regla de tres: si en ${min} min pasan ${ml} ml, en 60 min pasan X.`, `X = ${ml} × 60 ÷ ${min} = ${nf(x, 1)} ml/h.`] }; }],
  tiempo: ['Cuánto dura el frasco', (u) => { const g = u([7, 14, 21, 28, 42]), ml = u([500, 1000]), x = (ml * 20) / g / 60;
    return { p: `Un frasco de ${nf(ml)} ml pasa a ${g} gotas por minuto con macrogotero. ¿Cuántas horas dura, aproximadamente?`, r: red(x, 1), u: 'horas', tol: 0.5, pasos: [`Gotas totales: ${nf(ml)} × 20 = ${nf(ml * 20)}.`, `Minutos: ${nf(ml * 20)} ÷ ${g} = ${nf((ml * 20) / g, 0)}.`, `Horas: ${nf((ml * 20) / g, 0)} ÷ 60 = ${nf(x, 1)}.`] }; }],
  ampolla: ['De miligramos a mililitros', (u) => { const [n, mg, ml, ds] = u([['dipirona', 1000, 2, [250, 300, 400, 500, 750]], ['diclofenac', 75, 3, [25, 50]], ['dexametasona', 8, 2, [2, 4, 6]], ['furosemida', 20, 2, [10, 15, 30, 40]], ['metoclopramida', 10, 2, [5, 7]], ['amikacina', 500, 2, [250, 300, 375]], ['ranitidina', 50, 5, [25, 30]]]), d = u(ds), x = enMl(d, mg, ml);
    return { p: `Indican ${d} mg de ${n}. La ampolla trae ${nf(mg)} mg en ${ml} ml. ¿Cuántos ml cargás?`, r: red(x, 2), u: 'ml', tol: 0.05, pasos: [`Regla de tres: ${nf(mg)} mg están en ${ml} ml; ${d} mg están en X.`, `X = ${d} × ${ml} ÷ ${nf(mg)} = ${nf(x)} ml.`] }; }],
  comprimidos: ['Comprimidos', (u) => { const [n, mg, ds] = u([['enalapril', 10, [5, 15, 20]], ['digoxina', 0.25, [0.125, 0.5]], ['levotiroxina', 50, [25, 75, 100]], ['furosemida', 40, [20, 60, 80]], ['prednisona', 20, [10, 30, 40]]]), d = u(ds), un = n === 'levotiroxina' ? 'mcg' : 'mg', x = d / mg;
    return { p: `Indican ${nf(d, 3)} ${un} de ${n}. Hay comprimidos ranurados de ${nf(mg)} ${un}. ¿Cuántos comprimidos das?`, r: x, u: 'comprimidos', tol: 0.01, pasos: [`Dividí lo indicado por lo que trae cada comprimido: ${nf(d, 3)} ÷ ${nf(mg)} = ${nf(x)}.`, 'Partí un comprimido solo si está ranurado y no es de liberación prolongada ni con cubierta entérica.'] }; }],
  peso: ['Dosis por kilo', (u) => { const kg = u([6, 8, 10, 12, 16, 20]), mk = u([10, 15]), mg = kg * mk, x = enMl(mg, 160, 5);
    return { p: `Indican paracetamol a ${mk} mg/kg por dosis a un niño de ${kg} kg. El jarabe trae 160 mg en 5 ml. ¿Cuántos ml por toma?`, r: red(x, 1), u: 'ml', tol: 0.1, pasos: [`Dosis: ${kg} × ${mk} = ${mg} mg.`, `Volumen: ${mg} × 5 ÷ 160 = ${nf(x, 1)} ml.`] }; }],
  pordia: ['Dosis diaria repartida', (u) => { const kg = u([8, 10, 12, 15, 18, 20]), [n, mk, t] = u([['cefotaxima', 100, 4], ['ampicilina', 200, 4], ['amoxicilina', 90, 3], ['cefalexina', 50, 4]]), x = (kg * mk) / t;
    return { p: `Indican ${n} ${mk} mg/kg/día, repartidos en ${t} dosis, para un niño de ${kg} kg. ¿Cuántos mg van en cada dosis?`, r: red(x, 1), u: 'mg', tol: 1, pasos: [`Dosis del día: ${kg} × ${mk} = ${nf(kg * mk)} mg.`, `Cada dosis: ${nf(kg * mk)} ÷ ${t} = ${nf(x, 1)} mg.`, `Intervalo: 24 h ÷ ${t} = cada ${24 / t} horas.`] }; }],
  porciento: ['Porcentajes de soluciones', (u) => { const [n, p] = u([['dextrosa al 5 %', 5], ['dextrosa al 10 %', 10], ['cloruro de sodio al 0,9 %', 0.9], ['dextrosa al 25 %', 25]]), ml = u([100, 250, 500, 1000]), x = (p * ml) / 100;
    return { p: `¿Cuántos gramos de soluto hay en ${nf(ml)} ml de ${n}?`, r: red(x, 2), u: 'g', tol: 0.05, pasos: ['Un porcentaje indica gramos cada 100 ml.', `${nf(p)} × ${nf(ml)} ÷ 100 = ${nf(x)} g.`] }; }],
  unidades: ['Heparina e insulina', (u) => { if (u([0, 1])) { const d = u([2500, 3000, 4000, 7500]), x = d / 5000; return { p: `Indican ${nf(d)} UI de heparina sódica. El frasco trae 5.000 UI por ml. ¿Cuántos ml cargás?`, r: x, u: 'ml', tol: 0.02, pasos: [`${nf(d)} ÷ 5.000 = ${nf(x)} ml.`, 'La heparina es un medicamento de alto riesgo: pedí doble control antes de administrarla.'] }; }
    const d = u([8, 12, 16, 24, 30]), x = d / 100; return { p: `Indican ${d} UI de insulina U-100. ¿A cuántos ml equivalen?`, r: x, u: 'ml', tol: 0.005, pasos: ['U-100 quiere decir 100 UI en 1 ml.', `${d} ÷ 100 = ${nf(x)} ml.`, 'En la práctica se carga con jeringa graduada en unidades, nunca con jeringa común.'] }; }],
  convertir: ['Cambio de unidades', (u) => { const [a, b, f, xs] = u([['g', 'mg', 1000, [0.25, 0.5, 1.5, 2]], ['mg', 'mcg', 1000, [0.1, 0.25, 0.5, 2]], ['mcg', 'mg', 0.001, [125, 250, 500, 75]], ['l', 'ml', 1000, [0.5, 1.5, 2.25]], ['mg', 'g', 0.001, [250, 500, 750, 1500]]]), x = u(xs);
    return { p: `Convertí ${nf(x, 3)} ${a} a ${b}.`, r: red(x * f, 4), u: b, tol: x * f * 0.001, pasos: [f > 1 ? `De ${a} a ${b} se multiplica por 1.000.` : `De ${a} a ${b} se divide por 1.000.`, `Resultado: ${nf(x * f, 4)} ${b}.`] }; }],
  balance: ['Balance de líquidos', (u) => { const vo = u([600, 800, 1200, 1500]), iv = u([500, 1000, 1500, 2000]), di = u([800, 1200, 1600, 2100]), dr = u([0, 100, 250, 400]), pi = u([500, 600, 800]), x = vo + iv - di - dr - pi;
    return { p: `En 24 horas: vía oral ${nf(vo)} ml, endovenoso ${nf(iv)} ml, diuresis ${nf(di)} ml, drenajes ${dr} ml y pérdidas insensibles estimadas ${pi} ml. ¿Cuál es el balance? Si es negativo, escribilo con el signo menos.`, r: x, u: 'ml', tol: 1, pasos: [`Ingresos: ${nf(vo)} + ${nf(iv)} = ${nf(vo + iv)} ml.`, `Egresos: ${nf(di)} + ${dr} + ${pi} = ${nf(di + dr + pi)} ml.`, `Balance: ${nf(vo + iv)} − ${nf(di + dr + pi)} = ${nf(x)} ml (${x < 0 ? 'negativo: perdió más de lo que recibió' : x > 0 ? 'positivo: retuvo líquido' : 'neutro'}).`] }; }],
  infusion: ['Infusión en mcg/kg/min', (u) => { const kg = u([50, 60, 70, 80]), d = u([3, 5, 8, 10]), x = (d * kg * 60) / 1600;
    return { p: `Indican dopamina a ${d} mcg/kg/min para una persona de ${kg} kg. La dilución es de 400 mg en 250 ml. ¿A cuántos ml/h va la bomba?`, r: red(x, 1), u: 'ml/h', tol: 0.2, pasos: ['Concentración: 400 mg ÷ 250 ml = 1,6 mg/ml = 1.600 mcg/ml.', `Dosis por hora: ${d} × ${kg} × 60 = ${nf(d * kg * 60)} mcg/h.`, `Velocidad: ${nf(d * kg * 60)} ÷ 1.600 = ${nf(x, 1)} ml/h.`] }; }],
  imc: ['Índice de masa corporal', (u) => { const kg = u([48, 55, 62, 70, 84, 96]), m = u([1.55, 1.6, 1.65, 1.7, 1.8]), x = imc(kg, m);
    return { p: `Una persona pesa ${kg} kg y mide ${nf(m)} m. ¿Cuál es su IMC?`, r: red(x, 1), u: 'kg/m²', tol: 0.2, pasos: [`Talla al cuadrado: ${nf(m)} × ${nf(m)} = ${nf(m * m, 4)}.`, `${kg} ÷ ${nf(m * m, 4)} = ${nf(x, 1)} kg/m².`, `Rango: ${rangoImc(x)}.`] }; }],
  pam: ['Presión arterial media', (u) => { const [s, d] = u([[120, 80], [90, 50], [150, 90], [100, 60], [85, 45], [135, 75]]), x = pam(s, d);
    return { p: `La presión es ${s}/${d} mmHg. ¿Cuál es la presión arterial media?`, r: Math.round(x), u: 'mmHg', tol: 1, pasos: ['PAM = (sistólica + 2 × diastólica) ÷ 3.', `(${s} + ${2 * d}) ÷ 3 = ${nf(x, 0)} mmHg.`] }; }],
  dialisis: ['Ultrafiltración en hemodiálisis', (u) => { const seco = u([54, 62, 70.5, 78]), g = u([1.2, 2, 2.4, 2.8]), h = 4, x = (g * 1000) / h;
    return { p: `Peso seco ${nf(seco)} kg, peso de llegada ${nf(seco + g)} kg, sesión de ${h} horas. Sin contar otros ingresos, ¿cuántos ml por hora hay que ultrafiltrar?`, r: red(x, 1), u: 'ml/h', tol: 5, pasos: [`Ganancia: ${nf(seco + g)} − ${nf(seco)} = ${nf(g)} kg, que equivalen a ${nf(g * 1000)} ml.`, `${nf(g * 1000)} ÷ ${h} = ${nf(x)} ml/h.`, `Por kilo de peso seco: ${nf(x / seco, 1)} ml/kg/h.`] }; }],
};
const cuenta = (k, r = Math.random) => ({ k, n: CUENTAS[k][0], ...CUENTAS[k][1]((a) => a[Math.floor(r() * a.length)]) });
const rangoImc = (x) => (x < 18.5 ? 'bajo peso' : x < 25 ? 'peso normal' : x < 30 ? 'sobrepeso' : x < 35 ? 'obesidad grado I' : x < 40 ? 'obesidad grado II' : 'obesidad grado III');
/* Regla de Naegele: último período + 280 días. Fechas en formato aaaa-mm-dd. */
const parto = (fum, hoy) => { const a = Date.parse(fum), b = Date.parse(hoy), d = Math.floor((b - a) / 864e5); return Number.isFinite(d) ? { fpp: new Date(a + 280 * 864e5).toISOString().slice(0, 10), sem: Math.floor(d / 7), dias: d % 7, valida: d >= 0 && d <= 301 } : null; };

/* ---------- Controles: NEWS2 ---------- */
const tramo = (x, t) => t.find(([max]) => x <= max)[1];
const news = (v) => { const p = { fr: tramo(v.fr, [[8, 3], [11, 1], [20, 0], [24, 2], [999, 3]]), sat: tramo(v.sat, [[91, 3], [93, 2], [95, 1], [100, 0]]), o2: v.o2 ? 2 : 0, tas: tramo(v.tas, [[90, 3], [100, 2], [110, 1], [219, 0], [999, 3]]), fc: tramo(v.fc, [[40, 3], [50, 1], [90, 0], [110, 1], [130, 2], [999, 3]]), con: v.con ? 3 : 0, t: tramo(v.t, [[35, 3], [36, 1], [38, 0], [39, 1], [99, 2]]) };
  const total = Object.values(p).reduce((a, b) => a + b, 0); return { p, total, nivel: total >= 7 ? 3 : total >= 5 ? 2 : Object.values(p).includes(3) ? 1 : 0 }; };
const controles = (r = Math.random) => { const e = (a, b) => a + Math.floor(r() * (b - a + 1)), raro = () => r() < 0.4;
  return { fr: raro() ? (r() < 0.2 ? e(6, 9) : e(22, 32)) : e(13, 19), sat: raro() ? e(86, 94) : e(96, 99), o2: r() < 0.25, tas: raro() ? (r() < 0.6 ? e(78, 99) : e(145, 190)) : e(112, 126), fc: raro() ? (r() < 0.2 ? e(38, 52) : e(104, 138)) : e(62, 88), con: r() < 0.12, t: (raro() ? (r() < 0.2 ? e(345, 355) : e(379, 398)) : e(361, 369)) / 10 }; };
/* Qué está fuera del rango habitual del adulto en reposo. */
const alterados = (v) => ({ fr: v.fr < 12 || v.fr > 20, sat: v.sat < 95, tas: v.tas < 90 || v.tas >= 140, fc: v.fc < 60 || v.fc > 100, t: v.t < 36 || v.t >= 37.5 });

/* Copia del progreso: se queda con lo mejor de las dos y descarta lo que no tenga la forma esperada. */
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const ent = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const par = (v, ma, mb) => Array.isArray(v) && v.length === 2 && ent(v[0], 0, ma) && ent(v[1], 0, mb);
const vacio = () => ({ q: {}, c: {}, d: {}, k: {}, ex: [], fecha: '', tema: '' });
function une(a, b) {
  a = { ...vacio(), ...obj(a) }; b = obj(b); const s = { ...a };
  s.q = { ...a.q }; for (const [i, v] of Object.entries(obj(b.q))) if (par(v, DIAS.length - 1, 1e6) && (!s.q[i] || v[0] > s.q[i][0])) s.q[i] = [v[0], v[1]];
  for (const k of ['c', 'k']) { s[k] = { ...a[k] }; for (const [i, v] of Object.entries(obj(b[k]))) if (par(v, 1e3, 1e3) && v[0] <= v[1] && v[1] && (!s[k][i] || v[0] / v[1] > s[k][i][0] / s[k][i][1])) s[k][i] = [v[0], v[1]]; }
  s.d = { ...a.d }; for (const [i, v] of Object.entries(obj(b.d))) if (/^\d{1,6}$/.test(i) && par(v, 1e5, 1e5) && v[0] <= v[1] && !(s.d[i]?.[1] >= v[1])) s.d[i] = [v[0], v[1]];
  const ex = [...a.ex, ...(Array.isArray(b.ex) ? b.ex : [])].filter((v) => Array.isArray(v) && v.length === 3 && v.every((x) => ent(x, 0, 1e6)) && v[1] <= v[2]);
  s.ex = [...new Map(ex.map((v) => [v.join(), v])).values()].sort((x, y) => x[0] - y[0]).slice(-50);
  s.fecha = [a.fecha, b.fecha].find((x) => /^\d{4}-\d\d-\d\d$/.test(x || '')) || ''; s.tema = ['light', 'dark'].includes(a.tema) ? a.tema : ''; return s;
}
const racha = (d, hoy) => { let n = 0, x = d[hoy] ? hoy : hoy - 1; while (d[x]) { n++; x--; } return n; };

/* ---------- Simuladores: modelos simples para estudiar, no para decidir ---------- */
const circulacion = ({ fc, vs, rv }) => { const gc = (fc * vs) / 1000; return { gc, pam: (gc * (93 / 5.25) * rv) / 100 }; };
const filtrado = ({ gl, ca, on }) => gl - ca - on;
const ventila = ({ fr, vc }) => ({ vm: (fr * vc) / 1000, va: (fr * Math.max(0, vc - 150)) / 1000 });
function acidoBase({ co, hc }) {
  const ph = 6.1 + Math.log10(hc / (0.03 * co)), alto = co > 45, bajo = co < 35, mas = hc > 26, menos = hc < 22, r = (n, l) => ({ ph, n, l }), p = red(ph, 2);
  if (p < 7.35) return alto && menos ? r('Acidosis mixta', 'Fallan los dos: sobra dióxido de carbono y falta bicarbonato.') : alto ? r(`Acidosis respiratoria${mas ? ', con compensación' : ''}`, mas ? 'El riñón retiene bicarbonato para compensar, pero todavía no alcanza.' : 'Ventila poco y se acumula dióxido de carbono.') : menos ? r(`Acidosis metabólica${bajo ? ', con compensación' : ''}`, bajo ? 'Respira más para eliminar dióxido de carbono y compensar.' : 'Falta bicarbonato, por ejemplo por cetoacidosis, diarrea o falla del riñón.') : r('Acidosis leve', 'Los dos valores están en el límite: repetir y mirar a la persona.');
  if (p > 7.45) return bajo && mas ? r('Alcalosis mixta', 'Falta dióxido de carbono y sobra bicarbonato.') : bajo ? r(`Alcalosis respiratoria${menos ? ', con compensación' : ''}`, menos ? 'El riñón elimina bicarbonato para compensar.' : 'Ventila de más y elimina mucho dióxido de carbono.') : mas ? r(`Alcalosis metabólica${alto ? ', con compensación' : ''}`, alto ? 'Respira menos para retener dióxido de carbono y compensar.' : 'Sobra bicarbonato, por ejemplo por vómitos repetidos.') : r('Alcalosis leve', 'Los dos valores están en el límite: repetir y mirar a la persona.');
  return alto || bajo || mas || menos ? r('pH normal, valores alterados', 'Puede ser un trastorno compensado o la suma de dos: mirá los dos valores, no solo el pH.') : r('Normal', 'Pulmón y riñón están en equilibrio.');
}

/* Antígenos de la bolsa de glóbulos rojos que la persona no tiene. Los grupos se escriben «AB negativo». */
const antigenos = (g) => [...g.split(' ')[0].replace('O', ''), ...(g.endsWith('positivo') ? ['Rh'] : [])];
const sobran = (persona, bolsa) => antigenos(bolsa).filter((x) => !antigenos(persona).includes(x));
const ciclo = (d) => d <= 5 ? { f: 'Menstrual', o: 'Empiezan a crecer folículos', u: 'Se desprende el endometrio', l: 'El día 1 es el primer día de sangrado: es la fecha que se pregunta en la valoración.' }
  : d <= 13 ? { f: 'Preovulatoria', o: 'Madura un folículo', u: 'El endometrio crece', l: 'Suben los estrógenos. Es la fase que más cambia: hace que un ciclo sea corto o largo.' }
  : d === 14 ? { f: 'Ovulación', o: 'Sale el ovocito', u: 'Endometrio en crecimiento', l: 'El ovocito puede ser fecundado durante unas 24 horas.' }
  : d <= 23 ? { f: 'Posovulatoria', o: 'Trabaja el cuerpo lúteo', u: 'Listo para un embarazo', l: 'La progesterona prepara el endometrio.' }
  : { f: 'Final del ciclo', o: 'El cuerpo lúteo se achica', u: 'Se prepara para desprenderse', l: 'Si no hay embarazo, bajan la progesterona y los estrógenos. Si lo hay, la hCG mantiene el cuerpo lúteo.' };
globalThis.Core = { sobran, ciclo, circulacion, filtrado, ventila, acidoBase, DIAS, baraja, dia, pct, repaso, toca, elegir, cuota, plano, huella, leer, red, goteo, enMl, imc, pam, nf, numero, acierta, CUENTAS, cuenta, rangoImc, parto, news, controles, alterados, vacio, une, racha };
globalThis.MATERIAS = []; globalThis.CLASES = [];
/* Cómo se agrupan y ordenan los temas en pantalla */
globalThis.SECCIONES = [
  ['Cuidados de todos los días', ['basica', 'farmaco']],
  ['Conocer el cuerpo', ['morfo', 'micro', 'nutricion']],
  ['Cuidar en cada edad', ['materno', 'adulto']],
  ['Urgencias y cuidados especiales', ['urgencias', 'dialisis']],
  ['Salud mental y comunidad', ['mental', 'comunitaria', 'antropologia']],
  ['La profesión', ['bioetica', 'legales', 'gestion', 'investigacion', 'ingles']],
];
/* Lo llaman los archivos de contenido/ */
globalThis.materia = (id, n, texto) => { if (!MATERIAS.some((x) => x.id === id)) MATERIAS.push({ id, n }); CLASES.push(...leer(id, texto)); };
}

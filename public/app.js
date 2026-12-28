'use strict';
/* Pantallas. La lógica está en core.js y el contenido en contenido/ */
{
const C = Core, $ = (s, r = document) => r.querySelector(s), main = $('main'), LLAVE = 'tres-turnos';
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const tx = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const hoy = () => C.dia(), num = (n, uno, mas) => `${C.nf(n)} ${n === 1 ? uno : mas}`;
let P; try { P = C.une(C.vacio(), JSON.parse(localStorage.getItem(LLAVE) || '{}')); P.tema = JSON.parse(localStorage.getItem(LLAVE) || '{}').tema || ''; } catch { P = C.vacio(); }
let fallo = false;
const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(P)); } catch { if (!fallo) aviso('No se pudo guardar el progreso en este navegador.'); fallo = true; } };
const aviso = (t) => { const a = $('#aviso'); a.textContent = t; a.classList.add('ve'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('ve'), 3500); };
const tema = () => { P.tema ? (document.documentElement.dataset.tema = P.tema) : delete document.documentElement.dataset.tema; };

const PREG = new Map(CLASES.flatMap((c) => c.q.map((q) => [q.id, q]))), CLASE = new Map(CLASES.map((c) => [c.id, c])), MAT = new Map(MATERIAS.map((m) => [m.id, m]));
const de = (m) => CLASES.filter((c) => c.m === m), idsDe = (cs) => cs.flatMap((c) => c.q.map((q) => q.id));
const ANIOS = { 1: 'Primer año', 2: 'Segundo año', 3: 'Tercer año', 4: 'Especialidad' };
const sello = (bien) => { const d = hoy(), v = P.d[d] || [0, 0]; P.d[d] = [v[0] + (bien ? 1 : 0), v[1] + 1]; };
const vencidas = () => Object.keys(P.q).filter((i) => PREG.has(i) && C.toca(P.q[i], hoy()));

/* ---------- Piezas ---------- */
const boton = (a, t, v = '', k = '') => `<button type="button" data-a="${a}" data-v="${esc(v)}" class="${k}">${t}</button>`;
const volver = (h, t) => `<a class="volver" href="#/${h}">Volver a ${t}</a>`;
const fila = (h, t, s, fin = '') => `<li><a href="#/${h}"><span><b>${esc(t)}</b>${s ? `<small>${s}</small>` : ''}</span>${fin ? `<i>${fin}</i>` : ''}</a></li>`;
const barra = (a, b) => `<span class="barra" role="img" aria-label="${C.pct(a, b)} por ciento"><span style="width:${C.pct(a, b)}%"></span></span>`;
const tabla = (cab, filas) => `<div class="tabla" tabindex="0" role="region" aria-label="Tabla"><table>${cab ? `<thead><tr>${cab.map((x) => `<th scope="col">${tx(x)}</th>`).join('')}</tr></thead>` : ''}<tbody>${filas.map((f) => `<tr>${f.map((x, i) => (i ? `<td>${tx(x)}</td>` : `<th scope="row">${tx(x)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
function cuerpo(b) {
  let h = '';
  for (let i = 0; i < b.length; i++) {
    const [k, v] = b[i];
    if (k === 'l' || k === 't') { const g = []; while (i < b.length && b[i][0] === k) g.push(b[i++][1]); i--; h += k === 'l' ? `<ul class="puntos">${g.map((x) => `<li>${tx(x)}</li>`).join('')}</ul>` : tabla(g[0], g.slice(1)); }
    else h += k === 'h' ? `<h2>${tx(v)}</h2>` : k === 'a' ? `<p class="alerta">${tx(v)}</p>` : `<p>${tx(v)}</p>`;
  }
  return h;
}
const citas = (l) => l.map((k) => { const [t, u, n] = FUENTES[k]; return `${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>` : esc(t)} (${esc(n.replace(/\.$/, '').replace(/^(?!OMS|Dirección|Ministerio|Sociedad|Institutos|España|Brasil|México)./, (x) => x.toLowerCase()))})`; }).join('; ');
const fuentes = (c) => (c.f.length ? `<p>Cotejada con ${citas(c.f)}.</p>` : '') + (c.falta ? `<p>${tx(c.falta)}</p>` : '') + (!c.f.length ? '<p><strong>Sin cotejar.</strong> Es contenido general de la materia. Comparalo con tu bibliografía.</p>' : '');

/* ---------- Hoy: hoja de controles ---------- */
function hoja() {
  const n = 14, h = hoy(), ds = Array.from({ length: n }, (_, i) => h - n + 1 + i), x = (i) => 40 + i * 24, y = (p) => 14 + (100 - p) * 1.3;
  const pts = ds.map((d, i) => (P.d[d] ? [x(i), y(C.pct(...P.d[d])), d, i] : null)).filter(Boolean);
  const fecha = (d) => new Date(d * 864e5).toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric', timeZone: 'UTC' });
  const hoyV = P.d[h] || [0, 0];
  return `<figure class="hoja"><svg viewBox="0 0 370 206" role="img" aria-label="Porcentaje de respuestas correctas en los últimos 14 días. ${pts.length ? pts.map(([, , d]) => `${fecha(d)}: ${C.pct(...P.d[d])} por ciento`).join(', ') : 'Todavía no hay datos'}">
  <g class="grilla">${[0, 20, 40, 60, 80, 100].map((p) => `<path d="M28 ${y(p)}H364"/>`).join('')}${ds.map((_, i) => `<path d="M${x(i) - 12} 14V200"/>`).join('')}<path d="M364 14V200M28 172H364M28 200H364"/></g>
  <g class="eje">${[0, 20, 40, 60, 80, 100].map((p) => `<text x="24" y="${y(p) + 3.5}" text-anchor="end">${p}</text>`).join('')}${ds.map((d, i) => (i % 3 === 1 ? `<text x="${x(i)}" y="156" text-anchor="middle">${fecha(d)}</text>` : '')).join('')}<text x="24" y="190" text-anchor="end">N.º</text>${ds.map((d, i) => (P.d[d] ? `<text x="${x(i)}" y="190" text-anchor="middle" class="tinta">${P.d[d][1]}</text>` : '')).join('')}</g>
  ${pts.length > 1 ? `<path class="curva" d="M${pts.map((p) => `${p[0]} ${p[1]}`).join('L')}"/>` : ''}${pts.map((p) => `<circle class="punto" cx="${p[0]}" cy="${p[1]}" r="4.5"/>`).join('')}
  ${pts.length ? '' : '<text class="vacia" x="196" y="84" text-anchor="middle">Tu curva empieza con la primera ronda</text>'}</svg>
  <figcaption>Porcentaje de aciertos por día y respuestas de cada día. ${hoyV[1] ? `Hoy: ${hoyV[0]} de ${hoyV[1]}.` : ''}</figcaption></figure>`;
}
const seguir = () => CLASES.find((c) => !P.c[c.id]);
function pHoy() {
  const v = vencidas().length, s = seguir(), r = C.racha(P.d, hoy()), falta = CLASES.filter((c) => !P.c[c.id]).length;
  let ex = ''; if (P.fecha) { const d = C.dia(new Date(P.fecha + 'T12:00')) - hoy(); ex = d > 0 ? `<p>Faltan ${num(d, 'día', 'días')} para tu examen. ${falta ? `Con ${num(C.cuota(falta, d), 'clase', 'clases')} por día llegás a verlas todas.` : 'Ya viste todas las clases: repasá.'}</p>` : d === 0 ? '<p>Hoy es tu examen. Repasá poco y descansá.</p>' : ''; }
  return `<h1>${v ? `${num(v, 'pregunta', 'preguntas')} para repasar` : Object.keys(P.q).length ? 'Repaso al día' : 'Empezá tu primera ronda'}</h1>${ex}${hoja()}
  <div class="acciones">${boton('ronda', v ? 'Repasar ahora' : 'Responder 10 preguntas', '', 'fuerte')}${s ? `<a class="boton" href="#/clase/${s.id}">Estudiar: ${esc(s.t)}</a>` : ''}</div>
  ${r > 1 ? `<p>Llevás ${r} días seguidos.</p>` : ''}
  <h2>También podés</h2><ul class="lista">${fila('cuerpo', 'Tocar el cuerpo', 'Ubicás órganos y ves qué pasa si algo cambia')}${fila('cuentas', 'Practicar cálculos', 'Goteo, dosis, balance y más')}${fila('casos', 'Resolver un caso', 'Decidís y ves qué pasa')}${fila('controles', 'Leer signos vitales', '¿Seguís igual o pedís ayuda?')}</ul>
  <p class="nota">Material para estudiar. No lo revisó un docente y no reemplaza las normas de tu institución ni una indicación profesional.</p>`;
}

/* ---------- Materias y clases ---------- */
const vistas = (cs) => cs.filter((c) => P.c[c.id]).length;
const pMaterias = () => `<h1>Materias</h1>${[1, 2, 3, 4].map((a) => `<h2>${ANIOS[a]}</h2><ul class="lista">${MATERIAS.filter((m) => m.anio === a).map((m) => { const cs = de(m.id); return fila(`materia/${m.id}`, m.n, `${vistas(cs)} de ${num(cs.length, 'clase', 'clases')}`, barra(vistas(cs), cs.length)); }).join('')}</ul>`).join('')}`;
const pMateria = (id) => { const m = MAT.get(id); if (!m) return null; const cs = de(id);
  return `${volver('materias', 'materias')}<h1>${esc(m.n)}</h1><p>${num(cs.length, 'clase', 'clases')} y ${num(idsDe(cs).length, 'pregunta', 'preguntas')}.</p><div class="acciones">${boton('ronda', 'Practicar esta materia', id, 'fuerte')}${id === 'morfo' ? '<a class="boton" href="#/cuerpo">Cuerpo interactivo</a>' : ''}</div><ul class="lista">${cs.map((c) => fila(`clase/${c.id}`, c.t, c.f.length ? (c.falta ? 'Cotejada en parte' : 'Cotejada') : 'Sin cotejar', P.c[c.id] ? `${P.c[c.id][0]}/${P.c[c.id][1]}` : '')).join('')}</ul>`; };
const pClase = (id) => { const c = CLASE.get(id); if (!c) return null; const cs = de(c.m), sig = cs[cs.indexOf(c) + 1], ls = LAMINAS.filter((l) => l.m === c.m), js = [...MAPAS.map((x) => ['mapa', x]), ...SIMULADORES.map((x) => ['simula', x]), ...RECORRIDOS.map((x) => ['recorrido', x]), ...SEPARAR.map((x) => ['separar', x])].filter(([, x]) => x.clase === id);
  return `${volver(`materia/${c.m}`, esc(MAT.get(c.m).n))}<article><h1>${esc(c.t)}</h1>${cuerpo(c.b)}</article><div class="acciones">${boton('clase', `Responder ${num(c.q.length, 'pregunta', 'preguntas')}`, id, 'fuerte')}${sig ? `<a class="boton" href="#/clase/${sig.id}">Siguiente: ${esc(sig.t)}</a>` : ''}</div>${js.length ? `<p>Para tocar y probar: ${js.map(([k, x]) => `<a href="#/${k}/${x.id}">${esc(x.t)}</a>`).join(', ')}.</p>` : ''}${ls.length ? `<p>Láminas de esta materia: ${ls.map((l) => `<a href="#/lamina/${l.id}">${esc(l.t)}</a>`).join(', ')}.</p>` : ''}<details class="fuente"><summary>De dónde sale esta clase</summary>${fuentes(c)}</details>`; };

/* ---------- Rondas ---------- */
let R = null;
const empezar = (ids, titulo, vuelta, modo = 'ronda', clase = '') => { if (!ids.length) return aviso('No hay preguntas para mostrar.'); R = { ids, titulo, vuelta, modo, clase, i: 0, bien: 0, r: [], ops: null, el: null }; ir('ronda'); };
function pRonda() {
  if (!R) return `<h1>No hay una ronda abierta</h1><div class="acciones">${boton('ronda', 'Responder 10 preguntas', '', 'fuerte')}</div>`;
  if (R.i >= R.ids.length) return pFin();
  const q = PREG.get(R.ids[R.i]); R.ops ||= C.baraja([q.ok, ...q.no]); const ex = R.modo === 'examen', ya = R.el !== null, bien = ya && R.ops[R.el] === q.ok;
  return `<div class="tope"><span>${esc(R.titulo)}</span><span>${R.i + 1} de ${R.ids.length}</span></div>${barra(R.i, R.ids.length)}<h1 class="pregunta">${tx(q.p)}</h1><div class="opciones">${R.ops.map((o, i) => `<button type="button" data-a="opcion" data-v="${i}" ${ya ? 'disabled' : ''} class="${ya ? (o === q.ok ? 'bien' : i === R.el ? 'mal' : '') : ''}">${tx(o)}${ya && o === q.ok ? '<small>Correcta</small>' : ya && i === R.el ? '<small>Tu respuesta</small>' : ''}</button>`).join('')}</div>
  ${ya && !ex ? `<div class="explica ${bien ? 'bien' : 'mal'}" role="status"><h2>${bien ? 'Bien' : 'No era esa'}</h2><p>${tx(q.e)}</p><p><a href="#/clase/${q.c}">Ver la clase</a></p></div>${boton('sigue', R.i + 1 < R.ids.length ? 'Siguiente' : 'Ver resultado', '', 'fuerte')}` : ''}<p>${boton('dejar', 'Dejar la ronda', '', 'chico')}</p>`;
}
function responder(i) {
  const q = PREG.get(R.ids[R.i]), bien = R.ops[i] === q.ok; R.el = i; R.bien += bien ? 1 : 0; R.r.push([q.id, bien, R.ops[i]]); P.q[q.id] = C.repaso(P.q[q.id], bien, hoy()); sello(bien);
  if (R.modo === 'examen') return avanzar(); guardar(); pinta(); $('[data-a=sigue]')?.focus();
}
function avanzar() {
  R.i++; R.ops = null; R.el = null;
  if (R.i >= R.ids.length) { if (R.clase) P.c[R.clase] = [R.bien, R.ids.length]; if (R.modo === 'examen') P.ex = [...P.ex, [hoy(), R.bien, R.ids.length]].slice(-50); }
  guardar(); pinta(); foco();
}
function pFin() {
  const p = C.pct(R.bien, R.ids.length), mal = R.r.filter((x) => !x[1]);
  return `<h1>${R.bien} de ${R.ids.length} correctas</h1><p>${R.modo === 'examen' ? `${p} %. ${p >= 60 ? 'Con 60 % para aprobar, este examen estaba aprobado.' : 'Con 60 % para aprobar, todavía falta. Repasá lo que sigue.'}` : mal.length ? 'Las que fallaste vuelven hoy mismo al repaso.' : 'Todas bien. Vuelven dentro de unos días.'}</p>${mal.length ? `<h2>Para repasar</h2><ul class="errores">${mal.map(([id, , o]) => { const q = PREG.get(id); return `<li><b>${tx(q.p)}</b><span class="t-mal">Respondiste: ${tx(o)}</span><span class="t-bien">Correcta: ${tx(q.ok)}</span><span>${tx(q.e)} <a href="#/clase/${q.c}">Ver la clase</a></span></li>`; }).join('')}</ul>` : ''}<div class="acciones">${boton('ronda', 'Otra ronda', R.modo === 'examen' ? '' : R.mat || '', 'fuerte')}<a class="boton" href="#/${R.vuelta}">Volver</a></div>`;
}

/* ---------- Práctica ---------- */
const pPractica = () => `<h1>Práctica</h1><ul class="lista">${fila('cuerpo', 'Cuerpo interactivo', 'Mapas para tocar, simuladores y recorridos')}${fila('examen', 'Examen simulado', 'Las respuestas se ven al final')}${fila('cuentas', 'Cálculos', `${Object.keys(C.CUENTAS).length} tipos, con el paso a paso`)}${fila('casos', 'Casos clínicos', `${CASOS.length} situaciones`)}${fila('pasos', 'Procedimientos', `${PASOS.length} para ordenar`)}${fila('controles', 'Signos vitales', 'Leer una hoja y decidir')}${fila('laminas', 'Láminas', `${LAMINAS.length} para reconocer partes`)}</ul>`;
const pExamen = () => `${volver('practica', 'práctica')}<h1>Examen simulado</h1><p>No vas a ver si acertaste hasta terminar. Tomate alrededor de un minuto por pregunta.</p><form data-f="examen"><label>Materia <select name="m"><option value="">Todas</option>${MATERIAS.map((m) => `<option value="${m.id}">${esc(m.n)}</option>`).join('')}</select></label><label>Cantidad <select name="n"><option>10</option><option selected>20</option><option>40</option><option>60</option></select></label><button class="fuerte">Empezar el examen</button></form>${P.ex.length ? `<h2>Anteriores</h2>${tabla(['Fecha', 'Correctas', 'Resultado'], P.ex.slice(-10).reverse().map(([d, a, b]) => [new Date(d * 864e5).toLocaleDateString('es-AR', { timeZone: 'UTC' }), `${a} de ${b}`, `${C.pct(a, b)} %`]))}` : ''}`;

let Q = null;
const pCuentas = () => `${volver('practica', 'práctica')}<h1>Cálculos</h1><div class="acciones"><a class="boton fuerte" href="#/cuenta/mezcla">Practicar mezclados</a></div><ul class="lista">${Object.entries(C.CUENTAS).map(([k, v]) => fila(`cuenta/${k}`, v[0], '')).join('')}</ul>`;
const pCuenta = (k) => { const ks = Object.keys(C.CUENTAS); if (k !== 'mezcla' && !C.CUENTAS[k]) return null; if (!Q || Q.de !== k) Q = { de: k, e: C.cuenta(k === 'mezcla' ? C.baraja(ks)[0] : k), v: '', ok: null };
  const e = Q.e, ya = Q.ok !== null;
  return `${volver('cuentas', 'cálculos')}<h1 class="pregunta">${esc(e.p)}</h1><form data-f="cuenta"><label>Tu respuesta en ${esc(e.u)} <input name="r" inputmode="${e.r < 0 || k === 'balance' || e.k === 'balance' ? 'text' : 'decimal'}" autocomplete="off" value="${esc(Q.v)}" ${ya ? 'readonly' : ''}></label>${ya ? '' : '<button class="fuerte">Comprobar</button>'}</form>${ya ? `<div class="explica ${Q.ok ? 'bien' : 'mal'}" role="status"><h2>${Q.ok ? 'Bien' : `Da ${C.nf(e.r, 4)} ${esc(e.u)}`}</h2><ol>${e.pasos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol></div>${boton('otra', 'Otro cálculo', '', 'fuerte')}` : ''}`; };

let K = null;
const pCasos = () => `${volver('practica', 'práctica')}<h1>Casos clínicos</h1><p>Las personas son inventadas.</p><ul class="lista">${CASOS.map((c) => fila(`caso/${c.id}`, c.t, esc(MAT.get(c.m).n), P.k[c.id] ? `${P.k[c.id][0]}/${P.k[c.id][1]}` : '')).join('')}</ul>`;
const pCaso = (id) => { const c = CASOS.find((x) => x.id === id); if (!c) return null; if (!K || K.id !== id) K = { id, i: 0, r: [], el: null, ord: c.s.map((s) => C.baraja([0, 1, 2].slice(0, s[1].length))) };
  if (K.i >= c.s.length) { const b = K.r.filter(Boolean).length; return `${volver('casos', 'casos')}<h1>${b} de ${c.s.length} decisiones adecuadas</h1><p>${b === c.s.length ? 'Cuidaste muy bien a esta persona.' : 'Volvé a hacerlo y fijate qué cambia.'}</p><div class="acciones">${boton('recaso', 'Repetir el caso', id)}<a class="boton fuerte" href="#/materia/${c.m}">Estudiar ${esc(MAT.get(c.m).n)}</a></div>`; }
  const s = c.s[K.i], ya = K.el !== null;
  return `${volver('casos', 'casos')}<div class="tope"><span>${esc(c.t)}</span><span>${K.i + 1} de ${c.s.length}</span></div>${K.i ? '' : `<p class="situacion">${esc(c.p)}</p>`}<h1 class="pregunta">${esc(s[0])}</h1><div class="opciones">${K.ord[K.i].map((j) => { const o = s[1][j]; return `<button type="button" data-a="decide" data-v="${j}" ${ya ? 'disabled' : ''} class="${ya ? (o[2] ? 'bien' : j === K.el ? 'mal' : '') : ''}">${esc(o[0])}${ya && o[2] ? '<small>Adecuada</small>' : ya && j === K.el ? '<small>Tu decisión</small>' : ''}</button>`; }).join('')}</div>${ya ? `<div class="explica ${s[1][K.el][2] ? 'bien' : 'mal'}" role="status"><h2>Qué pasa</h2><p>${esc(s[1][K.el][1])}</p>${s[1][K.el][2] ? '' : `<p>Lo adecuado: ${esc(s[1].find((o) => o[2])[1])}</p>`}</div>${boton('sigcaso', K.i + 1 < c.s.length ? 'Seguir' : 'Terminar', '', 'fuerte')}` : ''}`; };

let O = null;
const pPasos = () => `${volver('practica', 'práctica')}<h1>Procedimientos</h1><p>Ordená los pasos y después leé el procedimiento completo.</p><ul class="lista">${PASOS.map((p) => fila(`paso/${p.id}`, p.t, `${p.s.length} pasos`, P.k[`p.${p.id}`] ? `${P.k[`p.${p.id}`][0]}/${P.k[`p.${p.id}`][1]}` : '')).join('')}</ul>`;
const pPaso = (id) => { const p = PASOS.find((x) => x.id === id); if (!p) return null; if (!O || O.id !== id) O = { id, ord: C.baraja(p.s.map((_, i) => i)), n: 0, mal: 0, err: null };
  const fin = O.n >= p.s.length;
  return `${volver('pasos', 'procedimientos')}<h1>${esc(p.t)}</h1><p><strong>Materiales:</strong> ${esc(p.mat)}.</p>${O.n ? `<ol class="hechos">${p.s.slice(0, O.n).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}${fin ? `<div class="explica ${O.mal ? 'mal' : 'bien'}" role="status"><h2>${O.mal ? `Completo, con ${num(O.mal, 'error', 'errores')}` : 'Completo y sin errores'}</h2><p><strong>Para no olvidar:</strong> ${esc(p.c)}</p></div><p class="nota">Cotejado con ${citas(p.f)}.${p.n ? ` ${esc(p.n)}` : ''} El orden es para estudiar: en la práctica seguí la norma de tu institución.</p><div class="acciones">${boton('repaso', 'Repetir', id, 'fuerte')}</div>` : `<h2>${O.n ? '¿Qué sigue?' : '¿Qué va primero?'}</h2>${O.err !== null ? '<p class="t-mal" role="status">Ese va más adelante. Probá otro.</p>' : ''}<div class="opciones">${O.ord.filter((i) => i >= O.n).map((i) => `<button type="button" data-a="ordena" data-v="${i}" class="${O.err === i ? 'mal' : ''}">${esc(p.s[i])}</button>`).join('')}</div>${boton('leerpasos', 'Ver el orden', id, 'chico')}`}`; };

let V = null;
const NIVEL = ['Seguir con los controles de rutina', 'Avisar: un solo valor muy alterado', 'Pedir evaluación urgente', 'Activar la respuesta de emergencia'];
function pControles() {
  V ||= { v: C.controles(), el: null }; const v = V.v, n = C.news(v), a = C.alterados(v), ya = V.el !== null, f = (t, val, u, k, al) => `<tr class="${ya && al ? 'fuera' : ''}"><th scope="row">${t}</th><td>${val}${u}</td>${ya ? `<td>${n.p[k]}</td>` : ''}</tr>`;
  return `${volver('practica', 'práctica')}<h1>¿Qué hacés con estos controles?</h1><div class="tabla"><table class="signos">${ya ? '<thead><tr><th scope="col">Control</th><th scope="col">Valor</th><th scope="col">Puntos</th></tr></thead>' : ''}<tbody>${f('Respiraciones', v.fr, ' por minuto', 'fr', a.fr)}${f('Saturación', v.sat, ' %', 'sat', a.sat)}${f('Oxígeno', v.o2 ? 'Sí' : 'Aire ambiente', '', 'o2', v.o2)}${f('Presión sistólica', v.tas, ' mmHg', 'tas', a.tas)}${f('Pulso', v.fc, ' por minuto', 'fc', a.fc)}${f('Conciencia', v.con ? 'Confusión nueva' : 'Alerta', '', 'con', v.con)}${f('Temperatura', C.nf(v.t, 1), ' °C', 't', a.t)}</tbody></table></div>
  <div class="opciones">${NIVEL.map((t, i) => `<button type="button" data-a="nivel" data-v="${i}" ${ya ? 'disabled' : ''} class="${ya ? (i === n.nivel ? 'bien' : i === V.el ? 'mal' : '') : ''}">${t}${ya && i === n.nivel ? '<small>Correcta</small>' : ya && i === V.el ? '<small>Tu respuesta</small>' : ''}</button>`).join('')}</div>${ya ? `<div class="explica ${V.el === n.nivel ? 'bien' : 'mal'}" role="status"><h2>Suma ${n.total} en NEWS2</h2><p>En rojo, lo que está fuera del rango habitual del adulto. Desde 5 puntos es urgente; desde 7, emergencia. Un solo valor con 3 puntos también obliga a avisar.</p><p>El puntaje acompaña tu criterio, no lo reemplaza.</p></div>${boton('otroscontroles', 'Otra persona', '', 'fuerte')}` : ''}`;
}

let L = null;
const pLaminas = () => `${volver('practica', 'práctica')}<h1>Láminas</h1><ul class="lista">${LAMINAS.map((l) => fila(`lamina/${l.id}`, l.t, `${l.p.length} partes`)).join('')}</ul>`;
const pLamina = (id) => { const l = LAMINAS.find((x) => x.id === id); if (!l) return null; if (!L || L.id !== id) L = { id, ve: new Set() };
  return `${volver('laminas', 'láminas')}<h1>${esc(l.t)}</h1><p>Pensá el nombre de cada número y tocalo para comprobar.</p><div class="lamina"><svg viewBox="${l.vb}" aria-hidden="true">${l.d}${l.p.map(([x, y], i) => `<g class="marca ${L.ve.has(i) ? 'vista' : ''}"><circle cx="${x}" cy="${y}" r="10"/><text x="${x}" y="${y + 4}" text-anchor="middle">${i + 1}</text></g>`).join('')}</svg></div><ol class="partes">${l.p.map((p, i) => `<li>${L.ve.has(i) ? `<button type="button" data-a="parte" data-v="${i}" aria-expanded="true"><b>${esc(p[2])}</b><small>${esc(p[3])}</small></button>` : `<button type="button" data-a="parte" data-v="${i}" aria-expanded="false">Mostrar el ${i + 1}</button>`}</li>`).join('')}</ol><div class="acciones">${boton('partes', L.ve.size === l.p.length ? 'Ocultar todas' : 'Mostrar todas', id)}</div><p class="nota">Dibujo esquemático, sin escala.</p>`; };

/* ---------- El cuerpo para tocar ---------- */
const logro = (k, a, b) => { if (!P.k[k] || a >= P.k[k][0]) P.k[k] = [a, b]; guardar(); }, hecho = (k) => (P.k[k] ? `${P.k[k][0]}/${P.k[k][1]}` : '');
const citado = (k) => `<p class="nota">Dibujos y juegos propios, sin escala. Datos cotejados con ${citas([k])}.</p>`;
const pCuerpo = () => `${volver('practica', 'práctica')}<h1>Cuerpo interactivo</h1>
  <h2>Mapas para tocar</h2><ul class="lista">${MAPAS.map((m) => fila(`mapa/${m.id}`, m.t, `${m.z.length} partes para ubicar`, hecho(`m.${m.id}`))).join('')}</ul>
  <h2>¿Qué pasa si…?</h2><ul class="lista">${SIMULADORES.map((s) => fila(`simula/${s.id}`, s.t, `Movés los controles. ${num(s.r.length, 'reto', 'retos')}`, hecho(`s.${s.id}`))).join('')}</ul>
  <h2>Armar el recorrido</h2><ul class="lista">${RECORRIDOS.map((x) => fila(`recorrido/${x.id}`, x.t, `${x.p.length} paradas`, hecho(`r.${x.id}`))).join('')}</ul>
  <h2>Clasificar rápido</h2><ul class="lista">${SEPARAR.map((x) => fila(`separar/${x.id}`, x.t, 'Ocho por ronda', hecho(`j.${x.id}`))).join('')}</ul>`;

let M = null;
const pMapa = (id) => { const m = MAPAS.find((x) => x.id === id); if (!m) return null; if (!M || M.id !== id) M = { id, juego: false, sel: null, ord: [], i: 0, bien: 0, mal: false, hechas: new Set(), dice: '' };
  const z = (k) => m.z.find((x) => x[0] === k), fin = M.juego && M.i >= M.ord.length, sel = M.sel && z(M.sel);
  const cartel = fin ? `<h2>${M.bien} de ${M.ord.length} al primer toque</h2><p>${M.bien === M.ord.length ? 'Ubicaste todo.' : 'Explorá las que te costaron y volvé a jugar.'}</p>`
    : M.juego ? `<h2>Tocá: ${esc(z(M.ord[M.i])[1])}</h2><p class="${M.mal ? 't-mal' : ''}">${M.dice ? esc(M.dice) : `${M.i + 1} de ${M.ord.length}`}</p>`
      : sel ? `<h2>${esc(sel[1])}</h2><p>${esc(sel[2])}</p>` : '<h2>Tocá una parte</h2><p>Vas a ver qué es y qué hace.</p>';
  return `${volver('cuerpo', 'cuerpo interactivo')}<h1>${esc(m.t)}</h1><div class="cartel" role="status">${cartel}</div><div class="lamina mapa"><svg viewBox="${m.vb}" role="group" aria-label="${esc(m.t)}">${m.f || ''}${m.z.map(([k, n, , d], i) => `<g class="zona ${M.sel === k ? 'sel' : ''} ${M.hechas.has(k) ? 'lista-z' : ''}" data-a="zona" data-v="${k}" role="button" tabindex="0" aria-label="${M.juego && !M.hechas.has(k) ? `Zona ${i + 1}` : esc(n)}">${d}</g>`).join('')}</svg></div>
  <div class="acciones">${boton('jugar', fin ? 'Jugar otra vez' : M.juego ? 'Volver a explorar' : 'Jugar a ubicarlas', id, M.juego && !fin ? '' : 'fuerte')}<a class="boton" href="#/clase/${m.clase}">Ver la clase</a></div><p class="nota">${m.nota || 'La persona está de frente: su lado derecho queda a tu izquierda.'}</p>${citado('tomapas')}`; };

let T = null;
const pRecorrido = (id) => { const x = RECORRIDOS.find((y) => y.id === id); if (!x) return null; if (!T || T.id !== id) T = { id, n: 0, mal: 0, err: '', ops: null };
  const fin = T.n >= x.p.length; if (!fin && !T.ops) T.ops = C.baraja([x.p[T.n][0], ...C.baraja([...x.p.slice(T.n + 1).map((q) => q[0]), ...(x.x || [])]).slice(0, 2)]);
  return `${volver('cuerpo', 'cuerpo interactivo')}<h1>${esc(x.t)}</h1><p>${esc(x.de)}</p>${T.n ? `<ol class="camino">${x.p.slice(0, T.n).map(([a, b]) => `<li><b>${esc(a)}</b><small>${esc(b)}</small></li>`).join('')}</ol>` : ''}${fin ? `<div class="explica ${T.mal ? 'mal' : 'bien'}" role="status"><h2>${T.mal ? `Llegaste, con ${num(T.mal, 'desvío', 'desvíos')}` : 'Llegaste sin desvíos'}</h2></div><div class="acciones">${boton('recamino', 'Repetir', '', 'fuerte')}<a class="boton" href="#/cuerpo">Elegir otro</a></div>${citado(x.f || 'tojuegos')}` : `<h2>${T.n ? '¿Y después?' : '¿Qué va primero?'}</h2>${T.err ? '<p class="t-mal" role="status">Todavía no, o no es parte de este camino. Probá otra.</p>' : ''}<div class="opciones">${T.ops.map((o) => `<button type="button" data-a="parada" data-v="${esc(o)}" class="${T.err === o ? 'mal' : ''}">${esc(o)}</button>`).join('')}</div>`}`; };

let S = null;
const pSeparar = (id) => { const x = SEPARAR.find((y) => y.id === id); if (!x) return null; if (!S || S.id !== id) S = { id, l: C.baraja(x.i).slice(0, 8), i: 0, bien: 0, el: null };
  if (S.i >= S.l.length) return `${volver('cuerpo', 'cuerpo interactivo')}<h1>${S.bien} de ${S.l.length} bien ubicadas</h1><p>${S.bien === S.l.length ? 'Todas en su lugar.' : 'Cada ronda trae otras: probá de nuevo.'}</p><div class="acciones">${boton('resep', 'Otra ronda', '', 'fuerte')}<a class="boton" href="#/cuerpo">Elegir otro</a></div>${x.nota ? `<p class="nota">${x.nota}</p>` : ''}${citado(x.f || 'tojuegos')}`;
  const [q, g, e] = S.l[S.i], ya = S.el !== null;
  return `${volver('cuerpo', 'cuerpo interactivo')}<div class="tope"><span>${esc(x.t)}</span><span>${S.i + 1} de ${S.l.length}</span></div>${barra(S.i, S.l.length)}<h1 class="pregunta">${esc(q)}</h1><div class="opciones grupos">${x.g.map((n, i) => `<button type="button" data-a="grupo" data-v="${i}" ${ya ? 'disabled' : ''} class="${ya ? (i === g ? 'bien' : i === S.el ? 'mal' : '') : ''}">${esc(n)}${ya && i === g ? '<small>Correcta</small>' : ya && i === S.el ? '<small>Tu respuesta</small>' : ''}</button>`).join('')}</div>${ya ? `<div class="explica ${S.el === g ? 'bien' : 'mal'}" role="status"><h2>${S.el === g ? 'Bien' : 'No era esa'}</h2><p>${esc(e)}</p></div>${boton('sigsep', S.i + 1 < S.l.length ? 'Siguiente' : 'Ver resultado', '', 'fuerte')}` : ''}`; };

let W = null;
const DIBUJO = {
  circulacion: (v) => `<svg viewBox="0 0 120 110" class="late" style="--t:${(60 / v.fc).toFixed(2)}s;--g:${(1 + v.vs / 700).toFixed(3)}" aria-hidden="true"><path class="mr" d="M60 98C20 70 10 48 16 30C24 10 50 12 60 32C70 12 96 10 104 30C110 48 100 70 60 98Z"/></svg>`,
  ventilacion: (v) => `<svg viewBox="0 0 120 110" class="late" style="--t:${(60 / v.fr).toFixed(2)}s;--g:${(1 + v.vc / 3000).toFixed(3)}" aria-hidden="true"><path class="mg" d="M56 6H64V40H56Z"/><path class="ma" d="M52 34C30 22 14 56 14 98C30 92 44 92 54 96ZM68 34C90 22 106 56 106 98C90 92 76 92 66 96Z"/></svg>`,
  ph: (v) => aguja(C.acidoBase(v).ph, 6.8, 7.8, 7.35, 7.45, ['Ácido', 'Normal', 'Alcalino']),
  ciclo: (v) => curvas(v.dia),
  filtrado: (v) => aguja(C.filtrado(v), -20, 40, 5, 15, ['No filtra', 'Bien', 'De más']),
};
const HORMONAS = [['Estrógenos', 'e', [10, 10, 11, 12, 14, 17, 22, 28, 36, 47, 60, 76, 90, 70, 42, 34, 36, 42, 50, 56, 58, 56, 50, 42, 34, 25, 17, 12], 64, 64], ['LH', 'h', [8, 8, 9, 9, 10, 10, 10, 10, 10, 11, 13, 35, 100, 60, 20, 11, 10, 10, 9, 9, 9, 8, 8, 8, 8, 8, 8, 8], 146, 16], ['Progesterona', 'q', [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 12, 26, 42, 58, 72, 84, 90, 86, 78, 66, 50, 34, 20, 8], 217, 20]];
const curvas = (dia) => { const x = (d) => 10 + ((d - 1) * 280) / 27; return `<svg viewBox="0 0 300 138" class="aguja ciclo" aria-hidden="true"><path class="piso" d="M10 116H290"/><path class="hoy" d="M${x(dia)} 6V122"/>${HORMONAS.map(([n, c, v, a, b]) => `<path class="${c}" d="M${v.map((y, i) => `${x(i + 1).toFixed(1)} ${(114 - y * 0.9).toFixed(1)}`).join('L')}"/><text class="${c}" x="${a}" y="${b}" text-anchor="middle">${n}</text>`).join('')}${[1, 7, 14, 21, 28].map((d) => `<text x="${x(d)}" y="133" text-anchor="middle">${d}</text>`).join('')}</svg>`; };
const aguja = (x, a, b, c, d, t) => { const p = (n) => 10 + (280 * (Math.min(b, Math.max(a, n)) - a)) / (b - a); return `<svg viewBox="0 0 300 62" class="aguja" aria-hidden="true"><rect class="fuera" x="10" y="24" width="280" height="12" rx="6"/><rect class="dentro" x="${p(c)}" y="24" width="${p(d) - p(c)}" height="12"/><path class="flecha" d="M${p(x)} 22l-8 -14h16Z"/><text x="10" y="54">${t[0]}</text><text x="${(p(c) + p(d)) / 2}" y="54" text-anchor="middle">${t[1]}</text><text x="290" y="54" text-anchor="end">${t[2]}</text></svg>`; };
const lectura = (s) => { const reto = W.r === null ? null : s.r[W.r], ok = reto && W.ok;
  return `<div class="figura">${DIBUJO[s.id](W.v)}</div><dl class="salidas">${s.s(W.v).map(([n, x, b]) => `<div class="${b ? 'bien' : 'mal'}"><dt>${esc(n)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl><p>${esc(s.l(W.v))}</p>${ok ? `<div class="explica bien"><h2>Lo lograste</h2><p>${tx(reto[3])}</p></div>` : ''}`; };
const pSimula = (id) => { const s = SIMULADORES.find((x) => x.id === id); if (!s) return null; if (!W || W.id !== id) W = { id, v: Object.fromEntries(s.c.map((c) => [c[0], c[5]])), r: null, ok: false, hechos: new Set() };
  const reto = W.r === null ? null : s.r[W.r], ult = W.r === s.r.length - 1;
  return `${volver('cuerpo', 'cuerpo interactivo')}<h1>${esc(s.t)}</h1>${reto ? `<div class="situacion"><b>Reto ${W.r + 1} de ${s.r.length}</b><p>${esc(reto[0])}</p></div>` : `<p>${esc(s.de)}</p>`}<form data-f="simula">${s.c.map(([k, n, a, b, p, , u]) => `<label class="perilla"><span>${esc(n)} <output id="o-${k}">${C.nf(W.v[k])} ${esc(u)}</output></span><input type="range" name="${k}" min="${a}" max="${b}" step="${p}" value="${W.v[k]}"></label>`).join('')}</form><div id="lectura" aria-live="polite">${lectura(s)}</div>
  <div class="acciones">${boton('reto', W.r === null ? 'Empezar los retos' : ult ? 'Volver al primer reto' : 'Siguiente reto', W.r === null || ult ? 0 : W.r + 1, 'fuerte')}${reto ? boton('libre', 'Mover libremente') : ''}<a class="boton" href="#/clase/${s.clase}">Ver la clase</a></div><p class="nota">Es un modelo simple para entender la relación, no para decidir sobre una persona real.</p>${citado('tojuegos')}`; };

/* ---------- Consulta ---------- */
const LISTAS = {
  medicamentos: ['Medicamentos', () => MEDICAMENTOS, (m) => `<b>${esc(m[0])}</b><span>${esc(m[1])}. ${esc(m[2])}.</span><span>${tx(m[3])}</span>`, 'Resumen para estudiar, sin dosis. Se cotejó con fichas técnicas españolas y MedlinePlus: los puntos clave, no cada línea. El límite de 60 pulsaciones para la digoxina sale de un manual de enfermería; la ficha no lo menciona. Antes de administrar, consultá el prospecto y la norma.'],
  laboratorio: ['Análisis', () => LABORATORIO, (m) => `<b>${esc(m[0])}</b><span>${esc(m[1])}</span><span>${esc(m[2])}</span>${m[3] ? `<span><a href="https://medlineplus.gov/spanish/${/^\d/.test(m[3]) ? `ency/article/${m[3]}.htm` : m[3]}" target="_blank" rel="noopener noreferrer">MedlinePlus</a>: ${esc(m[4])}</span>` : '<span>Sin cotejar</span>'}`, 'Valores orientativos de adultos. Al lado está el rango de MedlinePlus: las diferencias son normales, porque cada laboratorio informa los suyos. Usá siempre los del informe.'],
  glosario: ['Glosario', () => GLOSARIO, (m) => `<b>${esc(m[0])}</b><span>${esc(m[1])}</span>`, ''],
  siglas: ['Siglas e inglés', () => SIGLAS, (m) => `<b>${esc(m[0])}</b><span>${esc(m[1])}</span>`, 'Al registrar, usá solo las siglas que acepta tu institución.'],
};
let busca = '';
const tiene = (f, b) => C.plano(f.join(' ')).includes(b);
function resultados(b) {
  if (b.length < 2) return '';
  const cs = CLASES.filter((c) => C.plano(c.t + ' ' + c.b.map((x) => (Array.isArray(x[1]) ? x[1].join(' ') : x[1])).join(' ')).includes(b)).sort((x, y) => C.plano(y.t).includes(b) - C.plano(x.t).includes(b));
  const g = [['Clases', cs.map((c) => fila(`clase/${c.id}`, c.t, esc(MAT.get(c.m).n)))], ['Procedimientos', PASOS.filter((p) => tiene([p.t, ...p.s], b)).map((p) => fila(`paso/${p.id}`, p.t, ''))], ['Escalas', ESCALAS.filter((e) => tiene([e.t], b)).map((e) => fila(`escala/${e.id}`, e.t, ''))]].filter((x) => x[1].length);
  const l = Object.values(LISTAS).map(([t, d, f]) => [t, d().filter((x) => tiene(x, b)).map((x) => `<li>${f(x)}</li>`)]).filter((x) => x[1].length);
  return g.length + l.length ? l.map(([t, x]) => `<h2>${t}</h2><ul class="fichas">${x.join('')}</ul>`).join('') + g.map(([t, x]) => `<h2>${t}</h2><ul class="lista">${x.join('')}</ul>`).join('') : `<p>No hay nada con «${esc(busca)}». Probá con otra palabra.</p>`;
}
const indice = () => `<ul class="lista">${Object.entries(LISTAS).map(([k, v]) => fila(`lista/${k}`, v[0], num(v[1]().length, 'ficha', 'fichas'))).join('')}${fila('vacunas', 'Calendario de vacunas 2026', 'Argentina')}${fila('parto', 'Fecha probable de parto', 'Regla de Naegele')}</ul><h2>Escalas</h2><ul class="lista">${ESCALAS.map((e) => fila(`escala/${e.id}`, e.t, '')).join('')}</ul>`;
const pConsulta = () => `<h1>Consulta</h1><label class="buscar">Buscar en toda la app <input type="search" id="busca" autocomplete="off" value="${esc(busca)}"></label><div id="res" aria-live="polite">${resultados(C.plano(busca.trim())) || indice()}</div>`;
const pLista = (k) => { const l = LISTAS[k]; if (!l || !Object.hasOwn(LISTAS, k)) return null; return `${volver('consulta', 'consulta')}<h1>${l[0]}</h1>${l[3] ? `<p class="nota">${l[3]}</p>` : ''}<label class="buscar">Filtrar <input type="search" id="filtra" autocomplete="off"></label><ul class="fichas">${l[1]().map((x) => `<li data-t="${esc(C.plano(x.join(' ')))}">${l[2](x)}</li>`).join('')}</ul>`; };
const pVacunas = () => { const [t, u] = FUENTES.vac2026; return `${volver('consulta', 'consulta')}<h1>Calendario de vacunas 2026</h1>${tabla(['Cuándo', 'Qué se aplica'], VACUNAS)}<p>Cotejado con: <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>. Las vacunas del calendario son gratuitas. Revisá si hubo cambios.</p>`; };
let E = null;
const pEscala = (id) => { const e = ESCALAS.find((x) => x.id === id); if (!e) return null; if (!E || E.id !== id) E = { id, v: e.i.map(() => null) };
  return `${volver('consulta', 'consulta')}<h1>${esc(e.t)}</h1><form data-f="escala">${e.i.map(([t, os], i) => `<fieldset><legend>${esc(t)}</legend>${os.map(([o, p], j) => `<label class="radio"><input type="radio" name="i${i}" value="${j}" ${E.v[i] === j ? 'checked' : ''}><span>${esc(o)}</span><i>${p}</i></label>`).join('')}</fieldset>`).join('')}</form><div class="total" role="status" id="total">${totalEscala(e)}</div><p class="nota">${esc(e.n)}${e.f ? ` Cotejada con ${citas([e.f])}.` : ''} Es para practicar: no guardes ni escribas datos de pacientes.</p>`; };
const totalEscala = (e) => { const f = E.v.filter((x) => x === null).length; if (f) return `Falta completar ${num(f, 'ítem', 'ítems')}.`; const n = e.i.reduce((a, [, os], i) => a + os[E.v[i]][1], 0); return `<b>${n}</b> ${esc(e.r(n))}`; };
const pParto = () => `${volver('consulta', 'consulta')}<h1>Fecha probable de parto</h1><form data-f="parto"><label>Primer día de la última menstruación <input type="date" name="f" required></label><button class="fuerte">Calcular</button></form><div id="parto" role="status"></div><p class="nota">Supone ciclos regulares de 28 días. La ecografía temprana es más precisa.</p>`;

/* ---------- Avance ---------- */
const pAvance = () => { const t = Object.keys(P.q).filter((i) => PREG.has(i)), firmes = t.filter((i) => P.q[i][0] >= 3).length;
  return `<h1>Avance</h1>${tabla(null, [['Clases con preguntas respondidas', `${vistas(CLASES)} de ${CLASES.length}`], ['Preguntas vistas', `${t.length} de ${PREG.size}`], ['Preguntas firmes', `${firmes} (tres aciertos seguidos o más)`], ['Días seguidos', String(C.racha(P.d, hoy()))]])}
  <h2>Por materia</h2><ul class="lista">${MATERIAS.map((m) => { const ids = idsDe(de(m.id)), f = ids.filter((i) => P.q[i]?.[0] >= 1).length; return fila(`materia/${m.id}`, m.n, `${f} de ${ids.length} preguntas sabidas`, barra(f, ids.length)); }).join('')}</ul>
  <h2>Ajustes</h2><form data-f="ajustes"><label>Fecha de tu examen <input type="date" name="fecha" value="${esc(P.fecha)}"></label><label>Colores <select name="tema">${[['', 'Como el dispositivo'], ['light', 'Claro'], ['dark', 'Oscuro']].map(([v, n]) => `<option value="${v}" ${P.tema === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label></form>
  <h2>Tu progreso</h2><p>Se guarda solo en este navegador. Si cambiás de teléfono, guardá una copia y abrila en el otro.</p><div class="acciones">${boton('copia', 'Guardar una copia')}<label class="boton">Abrir una copia<input type="file" id="copia" accept="application/json,.json" class="oculto"></label>${boton('borrar', 'Borrar el progreso', '', 'peligro')}</div>
  <h2>Sobre esta app</h2><p>Es material de estudio escrito con palabras propias a partir de los programas de la carrera y de fuentes públicas. No lo revisó un docente. ${CLASES.filter((c) => c.f.length).length} de ${CLASES.length} clases citan una fuente, casi siempre para una parte del contenido: cada clase dice qué quedó sin cotejar.</p><details><summary>Fuentes consultadas</summary><ul class="puntos">${Object.values(FUENTES).map(([t, u, n]) => `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>` : esc(t)}. ${esc(n)}</li>`).join('')}</ul></details><p><a href="licencia-letras.txt">Licencia de las letras</a></p>`; };

/* ---------- Rutas ---------- */
const NAV = [['', 'Hoy'], ['materias', 'Materias'], ['practica', 'Práctica'], ['consulta', 'Consulta'], ['avance', 'Avance']];
const RUTAS = { '': [pHoy, ''], materias: [pMaterias, 'materias'], materia: [pMateria, 'materias'], clase: [pClase, 'materias'], ronda: [pRonda, 'practica'], practica: [pPractica, 'practica'], examen: [pExamen, 'practica'], cuentas: [pCuentas, 'practica'], cuenta: [pCuenta, 'practica'], casos: [pCasos, 'practica'], caso: [pCaso, 'practica'], pasos: [pPasos, 'practica'], paso: [pPaso, 'practica'], controles: [pControles, 'practica'], laminas: [pLaminas, 'practica'], lamina: [pLamina, 'practica'], cuerpo: [pCuerpo, 'practica'], mapa: [pMapa, 'practica'], recorrido: [pRecorrido, 'practica'], separar: [pSeparar, 'practica'], simula: [pSimula, 'practica'], consulta: [pConsulta, 'consulta'], lista: [pLista, 'consulta'], vacunas: [pVacunas, 'consulta'], escala: [pEscala, 'consulta'], parto: [pParto, 'consulta'], avance: [pAvance, 'avance'] };
const ruta = () => { let h = location.hash.replace(/^#\/?/, ''); try { h = decodeURIComponent(h); } catch { h = ''; } const [a, ...b] = h.split('/'); return [a, b.join('/')]; };
const ir = (h) => { if (location.hash === `#/${h}`) { pinta(); foco(); } else location.hash = `#/${h}`; };
const foco = () => { scrollTo(0, 0); const h = $('h1', main); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
function pinta() {
  const [a, b] = ruta(), r = Object.hasOwn(RUTAS, a) ? RUTAS[a] : null, h = r && r[0](b);
  main.innerHTML = h || '<h1>Esta página no existe</h1><p>El enlace cambió o está mal escrito.</p><a class="boton fuerte" href="#/">Ir a Hoy</a>';
  $('nav').innerHTML = `<a class="marca-app" href="#/">Tres Turnos</a>${NAV.map(([k, t]) => `<a href="#/${k}" ${r && r[1] === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}`;
  document.title = a ? `${$('h1', main).textContent.slice(0, 60)}, Tres Turnos` : 'Tres Turnos, para estudiar enfermería';
}
addEventListener('hashchange', () => { const [a] = ruta(); if (a !== 'caso') K = null; if (a !== 'paso') O = null; if (a !== 'cuenta') Q = null; if (a !== 'escala') E = null; if (a !== 'lamina') L = null; if (a !== 'mapa') M = null; if (a !== 'recorrido') T = null; if (a !== 'separar') S = null; if (a !== 'simula') W = null; pinta(); foco(); });

const AC = {
  ronda: (m) => { const ids = m ? idsDe(de(m)) : [...PREG.keys()], v = m ? [] : vencidas(); empezar(C.elegir(ids, P.q, hoy(), v.length > 10 ? 20 : 10), m ? MAT.get(m).n : 'Ronda', m ? `materia/${m}` : ''); if (R) R.mat = m; },
  clase: (id) => empezar(C.baraja(CLASE.get(id).q.map((q) => q.id)), CLASE.get(id).t, `clase/${id}`, 'ronda', id),
  opcion: (v) => responder(+v), sigue: avanzar, dejar: () => { const v = R.vuelta; R = null; ir(v); },
  otra: () => { Q = null; pinta(); $('input[name=r]')?.focus(); },
  decide: (v) => { K.el = +v; const c = CASOS.find((x) => x.id === K.id); K.r.push(c.s[K.i][1][K.el][2]); pinta(); $('[data-a=sigcaso]').focus(); },
  sigcaso: () => { const c = CASOS.find((x) => x.id === K.id); K.i++; K.el = null; if (K.i >= c.s.length) { P.k[K.id] = [K.r.filter(Boolean).length, c.s.length]; guardar(); } pinta(); foco(); },
  recaso: () => { K = null; pinta(); foco(); },
  ordena: (v) => { const p = PASOS.find((x) => x.id === O.id); if (+v === O.n) { O.n++; O.err = null; if (O.n === p.s.length) { P.k[`p.${p.id}`] = [Math.max(0, p.s.length - O.mal), p.s.length]; guardar(); } } else { O.mal++; O.err = +v; } pinta(); (O.err !== null ? $('.opciones .mal') : $('.opciones button') || $('[data-a=repaso]'))?.focus({ preventScroll: true }); },
  leerpasos: () => { const p = PASOS.find((x) => x.id === O.id); O.n = p.s.length; O.mal = O.mal || 0; pinta(); foco(); },
  repaso: () => { O = null; pinta(); foco(); },
  nivel: (v) => { V.el = +v; pinta(); $('[data-a=otroscontroles]').focus(); }, otroscontroles: () => { V = null; pinta(); foco(); },
  parte: (v) => { L.ve.has(+v) ? L.ve.delete(+v) : L.ve.add(+v); pinta(); $(`[data-a=parte][data-v="${+v}"]`).focus({ preventScroll: true }); },
  partes: (id) => { const n = LAMINAS.find((x) => x.id === id).p.length; L.ve = L.ve.size === n ? new Set() : new Set(Array(n).keys()); pinta(); $('[data-a=partes]').focus({ preventScroll: true }); },
  zona: (k) => { const m = MAPAS.find((x) => x.id === M.id);
    if (!M.juego) M.sel = k; else if (M.i < M.ord.length && !M.hechas.has(k)) { const n = m.z.find((x) => x[0] === k)[1];
      if (k === M.ord[M.i]) { if (!M.fallada) M.bien++; M.hechas.add(k); M.i++; M.fallada = M.mal = false; M.dice = `Bien: ${n}.`; if (M.i === M.ord.length) logro(`m.${m.id}`, M.bien, M.ord.length); } else { M.fallada = M.mal = true; M.dice = `Eso es: ${n}. Probá otra vez.`; } }
    pinta(); $(`.zona[data-v="${k}"]`)?.focus({ preventScroll: true }); },
  jugar: (id) => { const m = MAPAS.find((x) => x.id === id), otra = !M.juego || M.i >= M.ord.length; M = { id, juego: otra, sel: null, ord: C.baraja(m.z.map((z) => z[0])), i: 0, bien: 0, mal: false, fallada: false, hechas: new Set(), dice: '' }; pinta(); $('.cartel').scrollIntoView({ block: 'start' }); $('.zona').focus({ preventScroll: true }); },
  parada: (o) => { const x = RECORRIDOS.find((y) => y.id === T.id); if (o === x.p[T.n][0]) { T.n++; T.err = ''; T.ops = null; if (T.n === x.p.length) logro(`r.${x.id}`, Math.max(0, x.p.length - T.mal), x.p.length); } else { T.mal++; T.err = o; } pinta(); (T.err ? $('.opciones .mal') : $('.opciones button') || $('[data-a=recamino]'))?.focus({ preventScroll: true }); $('.camino li:last-child')?.scrollIntoView({ block: 'center' }); },
  recamino: () => { T = null; pinta(); foco(); },
  grupo: (v) => { S.el = +v; if (S.el === S.l[S.i][1]) S.bien++; pinta(); $('[data-a=sigsep]').focus(); },
  sigsep: () => { S.i++; S.el = null; if (S.i >= S.l.length) logro(`j.${S.id}`, S.bien, S.l.length); pinta(); foco(); },
  resep: () => { S = null; pinta(); foco(); },
  reto: (v) => { const s = SIMULADORES.find((x) => x.id === W.id); W.r = +v; W.ok = false; W.v = { ...s.r[W.r][1] }; pinta(); foco(); },
  libre: () => { W.r = null; W.ok = false; pinta(); foco(); },
  copia: () => { const u = URL.createObjectURL(new Blob([JSON.stringify(P)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `tres-turnos-${new Date().toLocaleDateString('sv')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1e3); aviso('Copia guardada en tus descargas.'); },
  borrar: () => { if (!confirm('¿Borrar todo el progreso de este navegador? No se puede deshacer.')) return; const t = P.tema; P = C.vacio(); P.tema = t; guardar(); pinta(); aviso('Progreso borrado.'); },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && Object.hasOwn(AC, b.dataset.a)) AC[b.dataset.a](b.dataset.v); else if (e.target.closest('.salto')) { e.preventDefault(); main.focus(); } });
document.addEventListener('submit', (e) => { e.preventDefault(); const f = e.target, d = new FormData(f);
  if (f.dataset.f === 'examen') { const m = d.get('m'), ids = m ? idsDe(de(m)) : [...PREG.keys()]; empezar(C.baraja(ids).slice(0, +d.get('n')), 'Examen', 'examen', 'examen'); }
  if (f.dataset.f === 'cuenta' && Q.ok === null) { if (!Number.isFinite(C.numero(d.get('r')))) return aviso('Escribí un número, por ejemplo 0,75.'); Q.v = d.get('r').trim(); Q.ok = C.acierta(Q.e, Q.v); sello(Q.ok); guardar(); pinta(); $('[data-a=otra]').focus(); }
  if (f.dataset.f === 'parto') { const r = C.parto(d.get('f'), new Date().toLocaleDateString('sv')); $('#parto').innerHTML = !r || !r.valida ? '<p class="t-mal">Revisá la fecha: tiene que ser de los últimos diez meses.</p>' : `<p class="total"><b>${new Date(r.fpp).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</b> Hoy tiene ${num(r.sem, 'semana', 'semanas')} y ${num(r.dias, 'día', 'días')}.</p>`; }
});
document.addEventListener('input', (e) => { const t = e.target;
  if (t.form?.dataset.f === 'simula') { const s = SIMULADORES.find((x) => x.id === W.id); W.v[t.name] = +t.value; $(`#o-${t.name}`).textContent = `${C.nf(+t.value)} ${s.c.find((c) => c[0] === t.name)[6]}`; if (W.r !== null) { W.ok = !!s.r[W.r][2](W.v); if (W.ok && !W.hechos.has(W.r)) { W.hechos.add(W.r); logro(`s.${s.id}`, W.hechos.size, s.r.length); } } $('#lectura').innerHTML = lectura(s); }
  if (t.id === 'busca') { busca = t.value; $('#res').innerHTML = resultados(C.plano(busca.trim())) || indice(); }
  if (t.id === 'filtra') { const b = C.plano(t.value.trim()); document.querySelectorAll('.fichas li').forEach((l) => { l.hidden = !l.dataset.t.includes(b); }); } });
document.addEventListener('change', async (e) => { const t = e.target, f = t.form?.dataset.f;
  if (f === 'escala') { E.v[+t.name.slice(1)] = +t.value; $('#total').innerHTML = totalEscala(ESCALAS.find((x) => x.id === E.id)); }
  if (f === 'ajustes') { P[t.name] = t.value; guardar(); tema(); aviso('Guardado.'); }
  if (t.id === 'copia' && t.files[0]) { try { if (t.files[0].size > 2e6) throw 0; const d = JSON.parse(await t.files[0].text()); if (!d || typeof d !== 'object' || !d.q) throw 0; P = C.une(P, d); guardar(); pinta(); aviso('Copia sumada a tu progreso.'); } catch { aviso('Ese archivo no es una copia de Tres Turnos.'); t.value = ''; } } });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.zona')) { e.preventDefault(); AC.zona(e.target.dataset.v); return; } if (/^[1-4]$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) $(`.opciones button:nth-child(${e.key}):not(:disabled)`)?.click(); });
tema(); pinta();
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
}

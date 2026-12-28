// Recorre la app en un navegador, en teléfono y en computadora. Necesita playwright.
import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs'; import { abrir } from './servidor.mjs';
const { chromium } = createRequire(process.env.PLAYWRIGHT_DESDE || import.meta.url)('playwright');
const s = await abrir(0), U = process.env.SITIO || `http://localhost:${s.address().port}/` // SITIO prueba la versión publicada
  , dir = process.env.CAPTURAS; if (dir) mkdirSync(dir, { recursive: true });
const b = await chromium.launch(process.env.NAVEGADOR ? { channel: process.env.NAVEGADOR } : {});
// Cada parte usa su propia sesión, así corren a la vez: 0 y 1, la mitad de las pantallas cada una; 2, práctica y datos; 3, cuerpo interactivo.
async function recorre(nombre, viewport, colorScheme, parte) {
  const x = await b.newContext({ viewport, colorScheme, serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await x.newPage(), mal = [];
  p.on('pageerror', (e) => mal.push(e.message)); p.on('console', (m) => m.type() === 'error' && mal.push(m.text())); p.on('dialog', (d) => d.accept());
  const va = async (h) => { await p.evaluate((h) => { location.hash = `#/${h}`; }, h); await p.waitForTimeout(15); }, h1 = () => p.locator('h1').innerText(), foto = (n) => dir && p.screenshot({ path: `${dir}/${nombre}-${n}.png` });
  await p.goto(U); assert.match(await h1(), /primera ronda/); await p.evaluate(() => document.fonts.ready); if (!parte) await foto('hoy-vacio');
  let hechas = 0;
  if (parte < 2) {
  const rutas = await p.evaluate(() => ['', 'materias', 'practica', 'examen', 'cuentas', 'cuenta/mezcla', 'casos', 'pasos', 'controles', 'laminas', 'cuerpo', 'consulta', 'vacunas', 'parto', 'avance', 'lista/medicamentos', 'lista/laboratorio', 'lista/glosario', 'lista/siglas', ...MATERIAS.map((m) => `materia/${m.id}`), ...CLASES.map((c) => `clase/${c.id}`), ...Object.keys(Core.CUENTAS).map((k) => `cuenta/${k}`), ...CASOS.map((c) => `caso/${c.id}`), ...PASOS.map((c) => `paso/${c.id}`), ...LAMINAS.map((c) => `lamina/${c.id}`), ...ESCALAS.map((c) => `escala/${c.id}`), ...MAPAS.map((c) => `mapa/${c.id}`), ...RECORRIDOS.map((c) => `recorrido/${c.id}`), ...SEPARAR.map((c) => `separar/${c.id}`), ...SIMULADORES.map((c) => `simula/${c.id}`)]);
  for (const r of rutas.filter((_, i) => i % 2 === parte)) { hechas++; await va(r); const v = await p.evaluate(() => ({ h: document.querySelectorAll('h1').length, t: document.querySelector('main').innerText, ancho: document.documentElement.scrollWidth - innerWidth, rotos: [...document.querySelectorAll('main a[href^="#/"]')].length })); assert.equal(v.h, 1, r); assert.ok(!/no existe|undefined|NaN|\*\*|\[object/.test(v.t), `${r}: ${v.t.match(/.{0,30}(no existe|undefined|NaN|\*\*|\[object).{0,30}/)?.[0]}`); assert.ok(v.ancho <= 0, `${r}: se pasa ${v.ancho}px de ancho`); }
  for (const r of ['nada', 'clase/x', 'lista/constructor', 'constructor', '%E0%A4%A']) { await va(r); assert.ok((await h1()).length > 3, r); }
  }
  if (parte === 2) {
  // Ronda de una clase, con un error
  await va('clase/basica.presion'); await foto('clase'); await p.click('[data-a=clase]'); await p.waitForSelector('.opciones'); const n = await p.evaluate(() => CLASES.find((c) => c.id === 'basica.presion').q.length);
  for (let i = 0; i < n; i++) { const [ok, no] = await p.evaluate(() => { const t = document.querySelector('h1').innerText, q = CLASES.flatMap((c) => c.q).find((q) => q.p.replace(/\*/g, '') === t); return [q.ok, q.no[0]].map((o) => [...document.querySelectorAll('.opciones button')].findIndex((b) => b.innerText === o.replace(/\*/g, ''))); }); await p.locator('.opciones button').nth(i ? ok : no).click(); assert.equal(await p.locator('.explica h2').innerText(), i ? 'Bien' : 'No era esa'); if (!i) await foto('pregunta'); await p.keyboard.press('Enter'); }
  assert.equal(await h1(), `${n - 1} de ${n} correctas`); await foto('resultado'); assert.equal(await p.locator('.errores li').count(), 1);
  await va(''); assert.match(await h1(), /1 pregunta para repasar/); await p.reload(); assert.match(await h1(), /1 pregunta para repasar/);
  // Examen, cálculo, caso, procedimiento, controles, lámina, escala, búsqueda, parto
  await va('examen'); await p.selectOption('[name=n]', '10'); await p.click('form button'); await p.waitForSelector('.opciones'); for (let i = 0; i < 10; i++) { assert.equal(await p.locator('.explica').count(), 0); await p.locator('.opciones button').first().click(); } assert.match(await h1(), /de 10 correctas/);
  await va('cuenta/goteo'); await p.fill('[name=r]', 'hola'); await p.keyboard.press('Enter'); assert.equal(await p.locator('.explica').count(), 0); await p.fill('[name=r]', '99999'); await p.keyboard.press('Enter'); assert.match(await p.locator('.explica h2').innerText(), /^Da \d/); await foto('cuenta'); await p.click('[data-a=otra]'); assert.equal(await p.locator('.explica').count(), 0);
  await va('caso/acv'); for (let i = 0; i < 4; i++) { await p.click('[data-a=decide][data-v="0"]'); if (!i) await foto('caso'); await p.click('[data-a=sigcaso]'); } assert.match(await h1(), /^4 de 4/);
  await va('paso/rcp'); await p.click('[data-a=ordena][data-v="3"]'); assert.equal(await p.locator('.hechos').count(), 0); for (let i = 0; i < 8; i++) await p.click(`[data-a=ordena][data-v="${i}"]`); assert.match(await p.locator('.explica h2').innerText(), /1 error/);
  await va('controles'); await p.locator('.opciones button').first().click(); assert.match(await p.locator('.explica h2').innerText(), /Suma \d+/); await foto('controles');
  for (const l of await p.evaluate(() => LAMINAS.map((l) => l.id))) { await va(`lamina/${l}`); await p.click('[data-a=partes]'); if (dir) await p.locator('.lamina').screenshot({ path: `${dir}/${nombre}-lamina-${l}.png` }); }
  }
  if (parte === 3) {
  // Mapas: cada zona se puede tocar de verdad en su propio dibujo y el juego termina
  for (const m of await p.evaluate(() => MAPAS.map((m) => ({ id: m.id, z: m.z.map((z) => [z[0], z[1]]) })))) { await va(`mapa/${m.id}`);
    for (const [k, n] of m.z) { const q = await p.evaluate((k) => { const g = document.querySelector(`.zona[data-v="${k}"]`); g.scrollIntoView({ block: 'center' }); let n = 0, mejor = null; for (const f of g.querySelectorAll('path,circle')) { const b = f.getBoundingClientRect(); for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = b.x + (b.width * i) / 12, y = b.y + (b.height * j) / 12; if (document.elementFromPoint(x, y)?.closest('.zona') === g) { n++; mejor ||= [x, y]; } } } return { n, mejor }; }, k); assert.ok(q.n >= 8, `${m.id}/${k}: casi no se puede tocar (${q.n})`); await p.mouse.click(...q.mejor); assert.equal(await p.locator('.cartel h2').innerText(), n); }
    if (dir) await p.locator('main').screenshot({ path: `${dir}/${nombre}-mapa-${m.id}.png` });
    await p.click('[data-a=jugar]'); const pide = async () => (await p.locator('.cartel h2').innerText()).replace('Tocá: ', ''), toca = (n) => p.locator(`.zona[data-v="${m.z.find((z) => z[1] === n)[0]}"]`).dispatchEvent('click');
    const uno = await pide(); await toca(m.z.find((z) => z[1] !== uno)[1]); assert.match(await p.locator('.cartel p').innerText(), /Eso es/); for (let i = 0; i < m.z.length; i++) await toca(await pide()); assert.equal(await p.locator('.cartel h2').innerText(), `${m.z.length - 1} de ${m.z.length} al primer toque`); }
  await va('mapa/huesos'); await p.locator('.zona').first().focus(); await p.keyboard.press('Enter'); assert.equal(await p.locator('.cartel h2').innerText(), 'Cráneo');
  for (const x of await p.evaluate(() => RECORRIDOS.map((r) => ({ id: r.id, p: r.p.map((q) => q[0]) })))) { await va(`recorrido/${x.id}`); for (const [i, n] of x.p.entries()) { if (i === 1 && dir) await foto(`recorrido-${x.id}`); await p.locator('.opciones button').filter({ hasText: new RegExp(`^${n}$`) }).click(); } assert.match(await p.locator('.explica h2').innerText(), /sin desvíos/); }
  for (const x of await p.evaluate(() => SEPARAR.map((r) => r.id))) { await va(`separar/${x}`); for (let i = 0; i < 8; i++) { const g = await p.evaluate((x) => SEPARAR.find((s) => s.id === x).i.find((i) => i[0] === document.querySelector('h1').innerText)[1], x); await p.locator('.opciones button').nth(g).click(); assert.equal(await p.locator('.explica h2').innerText(), 'Bien'); if (!i) await foto(`separar-${x}`); await p.keyboard.press('Enter'); } assert.match(await h1(), /^8 de 8/); }
  const mueve = (k, v) => p.locator(`[name=${k}]`).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  await va('simula/circulacion'); await p.click('[data-a=reto]'); assert.equal(await p.locator('.explica').count(), 0); await mueve('fc', 120); assert.match(await p.locator('.explica h2').innerText(), /lograste/); await foto('simula-circulacion');
  for (const x of ['ph', 'filtrado', 'ventilacion', 'ciclo']) { await va(`simula/${x}`); await foto(`simula-${x}`); } await va('cuerpo'); assert.match(await p.locator('main').innerText(), /1\/3/); await foto('cuerpo');
  }
  if (parte === 2) {
  await va('escala/glasgow'); for (let i = 0; i < 3; i++) await p.locator(`[name=i${i}]`).first().check(); assert.match(await p.locator('#total').innerText(), /^15/); await foto('escala');
  await va('consulta'); await p.fill('#busca', 'potasio'); assert.ok(await p.locator('#res li').count() > 5); await p.fill('#busca', '<img src=x>'); assert.match(await p.locator('#res').innerText(), /No hay nada/); await p.fill('#busca', '');
  await va('lista/glosario'); await p.fill('#filtra', 'disnea'); assert.ok(await p.locator('.fichas li:visible').count() < 4);
  await va('parto'); await p.fill('[name=f]', await p.evaluate(() => new Date(Date.now() - 70 * 864e5).toLocaleDateString('sv'))); await p.click('form button'); assert.match(await p.locator('#parto').innerText(), /10 semanas/);
  // Copia y borrado
  await va('avance'); await p.fill('[name=fecha]', '2031-05-10'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=copia]')]), ruta = await d.path(); await p.click('[data-a=borrar]'); assert.match(await p.locator('table').first().innerText(), /0 de/); await p.setInputFiles('#copia', ruta); await p.waitForFunction(() => document.querySelector('[name=fecha]').value === '2031-05-10'); await foto('avance'); await va(''); await foto('hoy');
  }
  assert.deepEqual(mal, []); await x.close(); return `${nombre}, ${['pantallas pares', 'pantallas impares', 'práctica y datos', 'cuerpo interactivo'][parte]}: ${hechas ? `${hechas} pantallas` : 'bien'}`;
}
async function sinRed() { const x = await b.newContext(), p = await x.newPage(); await p.goto(U); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(400); await x.setOffline(true); await p.reload(); assert.match(await p.locator('h1').innerText(), /ronda/); await x.close(); return 'sin internet: abre'; }
try { console.log((await Promise.all([...[0, 1, 2, 3].flatMap((i) => [recorre('telefono', { width: 360, height: 740 }, 'light', i), recorre('compu', { width: 1280, height: 800 }, 'dark', i)]), sinRed()])).join('\n')); } finally { await b.close(); s.close(); }

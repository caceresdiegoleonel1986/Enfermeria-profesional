# Tres Turnos

App para estudiar enfermería. Funciona en el teléfono y en la computadora, también sin internet. No pide cuenta ni guarda datos fuera del navegador.

- **Clases:** 17 temas en seis grupos, de los cuidados de todos los días a la profesión, con preguntas y repaso espaciado.
- **Práctica:** exámenes simulados, cálculos paso a paso, casos con decisiones, procedimientos para ordenar, lectura de signos vitales y láminas.
- **Cuerpo interactivo:** mapas para tocar y ubicar, simuladores con retos (circulación, ácido-base, filtrado, ventilación y ciclo menstrual), recorridos para armar y juegos de clasificar.
- **Consulta:** medicamentos, análisis, vacunas 2026, escalas, glosario y siglas, con buscador.

Es material de estudio. **No lo revisó un docente** y no reemplaza las normas de una institución ni una indicación profesional. Cada clase dice con qué fuente se cotejó y qué parte quedó sin cotejar.

## Usarla en la computadora

```
node tests/servidor.mjs
```

Después abrir http://localhost:8140

## Cómo está hecha

`public/` es todo lo que se publica: HTML, CSS y JavaScript sin dependencias ni compilación.

| Archivo | Qué tiene |
| --- | --- |
| `core.js` | Lógica: lectura del contenido, repaso, cálculos, puntajes |
| `cuerpo.js` | Mapas, recorridos, juegos y simuladores. Sus cuentas están en `core.js` |
| `contenido/` | Clases, casos, procedimientos, consulta y fuentes. El formato de las clases está explicado en `core.js` |
| `laminas.js` | Dibujos |
| `app.js`, `app.css` | Pantallas |
| `sw.js` | Uso sin internet. Subir el número de versión en cada cambio |

## Pruebas

```
node tests/contenido.mjs
node tests/calculos.mjs
node tests/recorrido.mjs
```

La última necesita Playwright (`npm i playwright`).

## Publicar

Está en https://tres-turnos.pages.dev (Cloudflare Pages, por carga directa). Subir a GitHub **no** actualiza el sitio: hay que entrar al proyecto `tres-turnos` en Cloudflare, crear una implementación nueva y cargar el contenido de `public/`.

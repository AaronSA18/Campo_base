# AGENTS.md

Sitio estático de una sola página (vanilla JS, sin dependencias) para planificar entrenamientos de fútbol. Todo el texto visible está en español (`<html lang="es">`); mantén ese idioma y los acentos.

## Cómo trabajar

- No hay build, lint, tests ni `package.json`. Verifica abriendo `index.html` en el navegador o sirviendo la carpeta: `python -m http.server 8000` (si no hay Python instalado: `npx --yes serve -l 8000 .`).
- No introduzcas ES modules, bundlers ni dependencias: cada archivo JS es un IIFE que expone un global en `window`.
- El orden de `<script defer>` en `index.html` es una dependencia real: `data.js` → `storage.js` → `planner.js` → `builder.js` → `route.js` → `sounds.js` → `app.js`.

## Arquitectura

- `js/data.js` → `window.CampoBaseData`: `SKILLS_DATA` (habilidades y drills), `EXERCISES_DATA` (catálogo de 29 ejercicios con minutos, espacio, pasos y foto) y `GEAR_RECOMMENDATIONS`.
- `js/storage.js` → `window.CampoBaseStorage`: persiste el estado en `localStorage` bajo `campobase_state_v1`. La forma vive en `DEFAULT_STATE`; `loadState` fusiona los defaults del `profile`, así que añadir campos es seguro, pero cambiar la forma existente requiere migrar o subir la clave.
- `js/planner.js` → `window.CampoBasePlanner`: genera el plan a partir del perfil (`profile.prioridad` indexa `SKILLS_DATA` por `id`).
- `js/builder.js` → `window.CampoBaseBuilder`: arma la sesión desde `EXERCISES_DATA` con presupuesto de minutos (`composeSession`), ordena por fase y categoría (`orderBlocks`), calcula totales y exporta la sesión como texto.
- `js/route.js` → `window.CampoBaseRoute`: genera la ruta semanal día a día con ejercicios reales de `EXERCISES_DATA` según el perfil (`generateRoute`) y la exporta como texto completo (`formatRouteAsText`); se usa en el cuadro flotante de Diagnóstico y en «Copiar ruta».
- `js/sounds.js` → `window.CampoBaseSounds`: sonidos breves de interfaz con Web Audio (sin archivos de audio); el estado activado/desactivado se guarda en `localStorage` bajo `campobase_sound_v1` y se controla con el botón `#sound-toggle` de la cabecera. El tema claro/oscuro se guarda en `campobase_theme_v1`, se aplica con `data-theme` en `<html>` y se alterna con `#theme-toggle`.
- `js/app.js` → `window.CampoBaseApp` (sin exportar): enrutado por hash, render y eventos. El registro rápido y el historial viven en `state.sessions[]` (campos `minutes`, `cats`, `improvements`, `intensity`, `type`); los chips se generan desde constantes en `app.js` y se rellenan con `data-*`.

## Detalles que se rompen fácil

- Enrutado por hash: una vista necesita (1) `<section data-view="x">` en `index.html`, (2) `<a data-route="x">` en la nav, (3) entrada en `VALID_ROUTES` y `ROUTE_TITLES` de `app.js`. Si falta cualquiera, la vista no se muestra o el título queda mal.
- Sincroniza los IDs: las opciones del `<select name="prioridad">` (`#capacidad-prioritaria`) deben coincidir con los `id` de `SKILLS_DATA` (hoy 1.1–3.3, incluidas 3.2 y 3.3).
- Los drills se identifican por string (`"1.1-p1"`, `"1.1-c1"`); `state.completedDrills` guarda esos IDs y el progreso global solo cuenta los del nivel activo. Al renombrar un ID se pierde el progreso guardado.
- El catálogo usa IDs `EJ-01`…`EJ-29` y el cierre corto `CIERRE-EXPRESS`; `state.sessions[].blocks` guarda esos IDs. Las fotos viven en `assets/ejercicios/ej01.jpg`…`ej29.jpg` y se cargan con `loading="lazy"`.
- En el constructor, `composeSession` elige calentamiento, bloques principales y cierre por presupuesto. `phase: "complement"` (EJ-28/EJ-29) nunca entra automático: se añade a mano desde el catálogo.
- El render usa `innerHTML`: todo dato dinámico debe pasar por `escapeHtml()` en `app.js`.
- Accesibilidad deliberada: `aria-pressed`, `aria-expanded`, `aria-current`, `aria-valuenow`, `hidden` para mostrar/ocultar vistas, `skip-link`, `role="alert"` en errores y `main tabindex="-1"`. Consérvalo al añadir controles; la paleta y radios salen de tokens en `:root` de `css/styles.css`.

## SEO

- `index.html` incluye `meta description`, Open Graph y JSON-LD `WebApplication`; actualízalos si cambia la propuesta de la app.
- `robots.txt` y `sitemap.xml` usan el dominio placeholder `https://campobase.example/`; cámbialo cuando se conozca el dominio real.

## Skills del repo

`.agents/skills/` contiene guías de `accessibility`, `frontend-design` y `seo` (registradas en `skills-lock.json`). Úsalas para cambios de UI, a11y o metadatos.

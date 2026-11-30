# Plan 22 — Actualización Final de los Manuales (Usuario y Técnico)

**Estado:** COMPLETADO

## Cambios aplicados
- **Manual de Usuario (`src/components/manuals/UserManualContent.jsx`):**
  - Actualizada la Sección 1 con el selector deslizante por color (Violeta · Azul · Esmeralda), el buscador rápido (`Ctrl + K`), el apartado móvil/tablet (menú hamburguesa a la derecha, teclado Photomath plegable automático y botón flotante `↓ / ↑`) y la guía PWA.
  - Actualizado el Paso 3 de Previo 1 para reflejar las 3 pestañas superiores y alineados los íconos de Previo 2 (`TrendingUp`, `Sparkles`).
- **Manual Técnico (`src/components/manuals/TechnicalManualContent.jsx`):**
  - Actualizada la ficha técnica con la arquitectura dual Escritorio / Móvil-Tablet (`useViewportMode` + `src/mobile/`) y el hosting CDN en Firebase Hosting.
  - Actualizado el árbol de directorios (`src/hooks/`, `src/mobile/`, `TopicSearch.jsx`) y el bloque de comandos con `firebase deploy --only hosting`.

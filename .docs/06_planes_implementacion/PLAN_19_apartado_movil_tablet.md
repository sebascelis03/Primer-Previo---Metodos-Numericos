# Plan 19 — Apartado Exclusivo para Celulares y Tablets (`src/mobile/`)

**Estado:** COMPLETADO

## Cambios aplicados
- **Separación Escritorio vs Móvil/Tablet (`src/hooks/useViewportMode.js`, `src/App.jsx`):**
  - En `>= 1024px` (`desktop`) mantiene 100% intacta la interfaz de escritorio.
  - En `< 1024px` (`mobile` y `tablet`) monta `<MobileAppShell />` desde `src/mobile/`, reutilizando los mismos motores matemáticos (`src/utils/`).
- **Menú Hamburguesa y navegación táctil (`src/mobile/mobileCatalog.js`, `MobileHeader.jsx`, `MobileNavDrawer.jsx`):**
  - Barra superior compacta fija con botón Hamburguesa, título activo, buscador estilo Spotify y guía contextual.
  - Menú lateral con acordeones desplegables en orden: Previo 1 (3 opciones), Previo 2 (3 opciones), Previo Final (5 opciones directas), Manuales debajo de los Previos, y Autores al final.
- **Calculadoras, Manuales y botón estilo WhatsApp (`MobileAppShell.jsx`, `MobileManualsView.jsx`, `MobileScrollFab.jsx`, `FormControls.jsx`, `index.css`):**
  - Teclado Photomath plegado por defecto en móvil que se abre automáticamente al tocar la ecuación.
  - Botón flotante inteligente (`↓ Respuesta` con punto indicador / `↑ Subir`) y desplazamiento suave automático al calcular.
  - Prevención de auto-zoom en inputs móviles (`16px`) y `touch-action: manipulation`.

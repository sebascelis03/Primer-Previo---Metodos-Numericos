# Plan 17 — Corrección de Buscador (Previo Final) y Unificación de Íconos

**Estado:** COMPLETADO

## Cambios aplicados
- Corregido en `src/components/TopicSearch.jsx` el destino de **Cuadratura Gaussiana** de `'gaussian-quadrature'` a `'gauss'` para coincidir exactamente con `PrevioFinalView.jsx` y `GuidedTourModal.jsx`.
- Montado el diálogo del buscador mediante `createPortal(..., document.body)` con bloqueo de scroll del fondo mientras está abierto y ajuste de espaciado (`whitespace-nowrap shrink-0`) en el botón disparador.
- Sincronizado `lastIntegrationMethod` en `src/components/previoFinal/PrevioFinalView.jsx` cuando `activeMethod` cambia externamente desde el buscador o los manuales, y cerrado el menú del equipo al navegar en `src/App.jsx`.
- Unificados todos los íconos de pestañas de las calculadoras para coincidir 1 a 1 con el buscador:
  - `Previo2View.jsx`: `RefreshCw` (Punto Fijo), `TrendingUp` (Newton-Raphson), `Sparkles` (Bairstow).
  - `PrevioFinalView.jsx`: `Activity` (Diferenciación), `AreaChart` (Trapecio), `Sigma` (Simpson), `Layers` (Romberg), `Crosshair` (Cuadratura Gaussiana).

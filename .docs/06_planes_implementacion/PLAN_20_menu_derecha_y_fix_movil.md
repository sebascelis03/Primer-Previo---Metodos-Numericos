# Plan 20 — Menú Hamburguesa a la Derecha y Corrección de Desbordamientos Móviles

**Estado:** COMPLETADO

## Cambios aplicados
- **Menú Hamburguesa a la esquina derecha (`src/mobile/MobileHeader.jsx`, `src/mobile/MobileNavDrawer.jsx`):**
  - Reubicado el botón `☰` a la esquina derecha (`[Título] ... [Lupa] [Bombillo] [☰]`) y apertura del Drawer desde la derecha.
- **Botón flotante estilo WhatsApp compacto (`src/mobile/MobileScrollFab.jsx`):**
  - Convertido a círculo compacto (`size-12`) con flecha `↓` (+ punto indicador brillante) o `↑`, evitando tapar botones de la calculadora.
- **Corrección total de recortes horizontales en celular (`Previo1View.jsx`, `CalculatorLayout.jsx`, `MatrixInput.jsx`, `ResultsTable.jsx`, `src/index.css`):**
  - Agregado `min-w-0` a las columnas del grid y regla defensiva `.mobile-shell .grid > * { min-width: 0; }`.
  - Compactados corchetes `.matrix-bracket` y vector `b` en `< 640px` para que `[A | b]` quepa íntegro sin desbordar.
  - Corregido el salto de línea en `k ≥ 1`, cajas de `Solución aproximada` (`grid-cols-1 sm:grid-cols-3`) y `break-words` en el residual.

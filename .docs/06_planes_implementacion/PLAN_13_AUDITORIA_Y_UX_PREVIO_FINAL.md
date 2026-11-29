# PLAN DE IMPLEMENTACIÓN #13: Reorganización Jerárquica, Blindaje Matemático y UX Completa para "Previo Final"

- **Estado:** Aprobado y Ejecutado
- **Fecha:** 29 de noviembre de 2026

## 1. Qué se hizo
1. **Navegación Jerárquica en 2 Niveles (`PrevioFinalView.jsx`):**
   - Nivel 1: Selector de los 2 temas principales (**1. Diferenciación Numérica** y **2. Integración Numérica**).
   - Nivel 2: Sub-barra con los 4 métodos de integración (*Trapecio*, *Simpson*, *Romberg*, *Cuadratura Gaussiana*) visible al seleccionar Integración Numérica.
2. **Blindaje de Dominio y Referencias de Integración (`calculusMethods.js`):**
   - Evaluación individual por nodo en `solveNumericalDifferentiation`: si un nodo extremo sale del dominio (como `ln(x)` en `x₀ - 4h < 0`), solo marca la fórmula extrema como `outOfDomain` sin bloquear las demás fórmulas válidas.
   - Cálculo interno de integral de referencia de alta precisión (`estimateReferenceIntegral`) y error relativo porcentual estimado en Trapecio, Simpson, Romberg y Cuadratura Gaussiana.
3. **Notación 2D y Controles Rápidos (`MathFormula2D.jsx` y las 5 calculadoras):**
   - Nuevo bloque `MathIntegral` para dibujar $\int_{a}^{b} f(x)\,dx$ en las tarjetas de resultado.
   - Selector de esquema (`Todas`, `2 pts`, `3 pts`, `5 pts`), chips de paso `h` y **Tabla de Nodos Evaluados** en `DifferentiationCalculator.jsx`.
   - Chips rápidos de `n` válido en Trapecio (`Simple (1), 2, 4, 8`) y Simpson (`2, 4, 6, 8` en 1/3; `3, 6, 9, 12` en 3/8), y selector de niveles `K = 2…6` en Romberg.

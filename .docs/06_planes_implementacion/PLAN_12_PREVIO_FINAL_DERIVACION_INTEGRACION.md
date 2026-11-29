# PLAN DE IMPLEMENTACIÓN #12: Módulo "Previo Final" — Diferenciación Numérica e Integración Numérica

- **Estado:** Aprobado y Ejecutado
- **Fecha:** 29 de noviembre de 2026

## 1. Qué se hizo
1. **Motor Matemático `src/utils/calculusMethods.js`:**
   - `solveNumericalDifferentiation`: Diferencias de 2 puntos (Progresiva y Regresiva), 3 puntos (Centrada, Progresiva en extremo y Regresiva) y 5 puntos (Centrada, Progresiva en extremo y Regresiva).
   - `solveTrapezoidal`: Regla del Trapecio Simple ($n = 1$) y Compuesta ($n \ge 1$).
   - `solveSimpson`: Regla de Simpson $1/3$ ($n$ par) y Regla de Simpson $3/8$ ($n$ múltiplo de 3).
   - `solveRomberg`: Matriz triangular de Romberg $R_{k,j}$ combinando trapecio compuesto con Extrapolación de Richardson.
   - `solveGaussianQuadrature`: Cuadratura de Gauss-Legendre para $n = 2, 3, 4, 5$ puntos con cambio de intervalo $[a, b] \to [-1, 1]$.
2. **Vistas y Calculadoras en `src/components/previoFinal/`:**
   - `PrevioFinalView.jsx`, `DifferentiationCalculator.jsx`, `TrapezoidalCalculator.jsx`, `SimpsonCalculator.jsx`, `RombergCalculator.jsx` y `GaussianQuadratureCalculator.jsx`, todas equipadas con el editor interactivo Photomath, fórmulas y sustituciones en fracciones 2D apiladas y modo aprendizaje paso a paso al hacer clic.
3. **Navegación Global, Tour Guiado y Manuales:**
   - Se añadió la tercera pestaña **`Previo Final`** en el selector central de `src/App.jsx`, los 5 recorridos guiados del bombillo en `GuidedTourModal.jsx` y las secciones correspondientes en el Manual de Usuario y Manual Técnico.

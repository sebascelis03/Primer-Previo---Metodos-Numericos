# PLAN DE IMPLEMENTACIÓN #11: Notación Matemática 2D Unificada en Resultados, Despejes, Fórmulas Teóricas y Paso a Paso

- **Estado:** Aprobado y Ejecutado
- **Fecha:** 29 de noviembre de 2026

## 1. Qué se hizo
1. **Componente `src/components/MathFormula2D.jsx`:** Bloques matemáticos 2D (`MathEq`, `MathFrac`, `MathAbs`, `MathParens`, `MathRadical`) para mostrar fracciones apiladas, barras de valor absoluto y radicales con barra superior en todos los paneles de resultados.
2. **En Previo 1 (`DominanceCard.jsx`, `EmptyState.jsx`, `ResultsTable.jsx`):**
   - El desplegable *"Ver fórmulas despejadas"* muestra las 3 ecuaciones de $x_1, x_2, x_3$ como fracciones 2D apiladas sobre $a_{ii}$.
   - Las fórmulas teóricas de Jacobi, Gauss-Seidel y criterio de parada en `EmptyState` usan fracciones 2D y barras de valor absoluto verticales.
   - Al hacer clic en cualquier iteración $k \ge 1$ de `ResultsTable`, tanto el reemplazo numérico en las 3 ecuaciones como el cálculo de $\varepsilon(x_i)$ se renderizan en fracciones 2D apiladas.
3. **En Previo 2 (`ResultCards.jsx`, `SequentialIterativeCalculator.jsx`, `NewtonRaphsonCalculator.jsx`, `BairstowCalculator.jsx`):**
   - Las tarjetas de resultado muestran en 2D la ecuación evaluada ($g(x)$, $f(x)$, $f'(x)$ o el polinomio $P(x)$ y sus factores cuadráticos).
   - Los estados vacíos y los desarrollos paso a paso al hacer clic en una fila $k$ muestran la fórmula de la tangente, las reglas de Cramer de Bairstow, la fórmula cuadrática con radical y los errores relativos como fracciones 2D apiladas.

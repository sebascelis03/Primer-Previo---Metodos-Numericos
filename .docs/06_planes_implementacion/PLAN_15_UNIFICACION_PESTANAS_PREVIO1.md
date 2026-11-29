# PLAN DE IMPLEMENTACIÓN #15: Unificar `Previo 1` con Barra Superior de Pestañas (Jacobi · Gauss-Seidel · Modo Duelo)

- **Estado:** Aprobado y Ejecutado
- **Fecha:** 29 de noviembre de 2026

## 1. Qué se hizo
- Se agregó en `src/components/previo1/Previo1View.jsx` la barra superior de pestañas (`card grid sm:grid-cols-3`) con **Método de Jacobi**, **Método de Gauss-Seidel** y **Modo Duelo (Comparar)**, igualando el diseño de Previo 2 y Previo Final (y recalculando automáticamente al cambiar de pestaña si ya había resultados).
- Se simplificó `src/components/previo1/MatrixInput.jsx` retirando los 3 botones apilados para dejar un único botón principal dinámico + *Cargar ejemplo* y *Limpiar*.

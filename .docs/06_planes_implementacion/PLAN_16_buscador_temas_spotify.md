# Plan 16 — Buscador Rápido de Temas Estilo Spotify en Encabezado

**Estado:** COMPLETADO

## Cambios aplicados
- Creado `src/components/TopicSearch.jsx`: botón tipo píldora (`Buscar tema...` + atajo `Ctrl K`) ubicado en el encabezado entre el selector de Previos y el botón de Manuales.
- Al abrir (clic o `Ctrl+K`), muestra un buscador flotante estilo Spotify con:
  - Vista inmediata de **Búsquedas recientes** (persistidas en `localStorage`, con botón de limpieza) y **Todos los temas disponibles** (13 entradas cubriendo Previo 1, Previo 2, Previo Final y Manuales) en filas con cuadro de ícono, título en negrita y subtítulo `Módulo · descripción`.
  - Filtrado instantáneo sin distinción de tildes ni mayúsculas por título, módulo y palabras clave.
  - Navegación completa con teclado (`↑`, `↓`, `Enter`, `Esc`) y cierre al hacer clic fuera.
- Actualizados `src/App.jsx`, `src/components/previo1/Previo1View.jsx` y `src/components/manuals/ManualsView.jsx` para soportar navegación directa a cualquier método/pestaña o manual desde el buscador.

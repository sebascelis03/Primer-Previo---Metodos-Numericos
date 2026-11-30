import {
  Activity,
  AreaChart,
  BookOpen,
  Cpu,
  Crosshair,
  Layers,
  Play,
  RefreshCw,
  Sigma,
  Sparkles,
  Swords,
  TrendingUp,
  Zap,
} from 'lucide-react';

/**
 * Secciones desplegables del Menú Hamburguesa móvil/tablet en el orden exacto:
 * 1. Previo 1 (3 opciones)
 * 2. Previo 2 (3 opciones)
 * 3. Previo Final (5 opciones directas)
 * 4. Manuales (2 opciones, debajo de los Previos)
 */
export const MOBILE_SECTIONS = [
  {
    id: 'previo-1',
    title: 'Previo 1',
    subtitle: 'Sistemas lineales 3×3',
    dotClass: 'bg-violet-400',
    badgeClass: 'border-violet-400/30 bg-violet-500/15 text-violet-300',
    headerTextClass: 'text-violet-300',
    activeItemClass: 'border-violet-400/40 bg-violet-500/15 text-white',
    fabAccentClass: 'border-violet-400/45 bg-slate-900/95 text-violet-200 shadow-violet-950/60',
    fabDotClass: 'bg-violet-400',
    tourTarget: 'p1-actions',
    items: [
      {
        id: 'jacobi',
        label: 'Método de Jacobi',
        caption: 'Desplazamientos simultáneos',
        icon: Play,
        target: { type: 'previo-1', mode: 'jacobi' },
      },
      {
        id: 'gauss-seidel',
        label: 'Método de Gauss-Seidel',
        caption: 'Desplazamientos sucesivos',
        icon: Zap,
        target: { type: 'previo-1', mode: 'gauss-seidel' },
      },
      {
        id: 'duel',
        label: 'Modo Duelo (Comparar)',
        caption: 'Jacobi vs. Gauss-Seidel',
        icon: Swords,
        target: { type: 'previo-1', mode: 'duel' },
      },
    ],
  },
  {
    id: 'previo-2',
    title: 'Previo 2',
    subtitle: 'Raíces no lineales y polinomios',
    dotClass: 'bg-sky-400',
    badgeClass: 'border-sky-400/30 bg-sky-500/15 text-sky-300',
    headerTextClass: 'text-sky-300',
    activeItemClass: 'border-sky-400/40 bg-sky-500/15 text-white',
    fabAccentClass: 'border-sky-400/45 bg-slate-900/95 text-sky-200 shadow-sky-950/60',
    fabDotClass: 'bg-sky-400',
    tourTarget: 'p2-tabs',
    items: [
      {
        id: 'fixed-point',
        label: 'Iterativo Secuencial',
        caption: 'Punto fijo x = g(x)',
        icon: RefreshCw,
        target: { type: 'previo-2', method: 'fixed-point' },
      },
      {
        id: 'newton-raphson',
        label: 'Newton-Raphson',
        caption: 'Tangentes sucesivas',
        icon: TrendingUp,
        target: { type: 'previo-2', method: 'newton-raphson' },
      },
      {
        id: 'bairstow',
        label: 'Método de Bairstow',
        caption: 'Raíces reales y complejas',
        icon: Sparkles,
        target: { type: 'previo-2', method: 'bairstow' },
      },
    ],
  },
  {
    id: 'previo-final',
    title: 'Previo Final',
    subtitle: 'Derivación e Integración (5 temas)',
    dotClass: 'bg-emerald-400',
    badgeClass: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
    headerTextClass: 'text-emerald-300',
    activeItemClass: 'border-emerald-400/40 bg-emerald-500/15 text-white',
    fabAccentClass: 'border-emerald-400/45 bg-slate-900/95 text-emerald-200 shadow-emerald-950/60',
    fabDotClass: 'bg-emerald-400',
    tourTarget: 'pf-tabs',
    items: [
      {
        id: 'differentiation',
        label: 'Diferenciación Numérica',
        caption: 'Progresiva, Regresiva, 3 y 5 puntos',
        icon: Activity,
        target: { type: 'previo-final', method: 'differentiation' },
      },
      {
        id: 'trapezoidal',
        label: 'Método del Trapecio',
        caption: 'Simple y compuesto',
        icon: AreaChart,
        target: { type: 'previo-final', method: 'trapezoidal' },
      },
      {
        id: 'simpson',
        label: 'Método de Simpson',
        caption: 'Reglas 1/3 y 3/8',
        icon: Sigma,
        target: { type: 'previo-final', method: 'simpson' },
      },
      {
        id: 'romberg',
        label: 'Integración de Romberg',
        caption: 'Extrapolación de Richardson',
        icon: Layers,
        target: { type: 'previo-final', method: 'romberg' },
      },
      {
        id: 'gauss',
        label: 'Cuadratura Gaussiana',
        caption: 'Gauss-Legendre 2 a 5 puntos',
        icon: Crosshair,
        target: { type: 'previo-final', method: 'gauss' },
      },
    ],
  },
  {
    id: 'manuals',
    title: 'Manuales',
    subtitle: 'Guía de uso y documentación técnica',
    dotClass: 'bg-amber-400',
    badgeClass: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
    headerTextClass: 'text-amber-300',
    activeItemClass: 'border-amber-400/40 bg-amber-500/15 text-white',
    fabAccentClass: 'border-amber-400/45 bg-slate-900/95 text-amber-200 shadow-amber-950/60',
    fabDotClass: 'bg-amber-400',
    tourTarget: null,
    items: [
      {
        id: 'user-manual',
        label: 'Manual de Usuario',
        caption: 'Paso a paso, funciones 2D y ejemplos',
        icon: BookOpen,
        target: { type: 'manual', manualId: 'user-manual' },
      },
      {
        id: 'technical-manual',
        label: 'Manual Técnico',
        caption: 'Arquitectura, parser AST y Big-O',
        icon: Cpu,
        target: { type: 'manual', manualId: 'technical-manual' },
      },
    ],
  },
];

/** Resuelve la sección y la opción actualmente activas en móvil/tablet. */
export function resolveActiveMobileItem({
  activePrevio,
  previo1Mode,
  previo2Method,
  previoFinalMethod,
  isManualsOpen,
  activeManual,
}) {
  if (isManualsOpen) {
    const section = MOBILE_SECTIONS.find((s) => s.id === 'manuals');
    const item = section.items.find((i) => i.id === activeManual) ?? section.items[0];
    return { section, item };
  }

  const section = MOBILE_SECTIONS.find((s) => s.id === activePrevio) ?? MOBILE_SECTIONS[0];
  const currentId =
    section.id === 'previo-1'
      ? previo1Mode
      : section.id === 'previo-2'
        ? previo2Method
        : previoFinalMethod;
  const item = section.items.find((i) => i.id === currentId) ?? section.items[0];

  return { section, item };
}

import { useEffect, useState } from 'react';
import { Activity, AreaChart, Crosshair, Layers, Sigma } from 'lucide-react';
import DifferentiationCalculator from './DifferentiationCalculator.jsx';
import TrapezoidalCalculator from './TrapezoidalCalculator.jsx';
import SimpsonCalculator from './SimpsonCalculator.jsx';
import RombergCalculator from './RombergCalculator.jsx';
import GaussianQuadratureCalculator from './GaussianQuadratureCalculator.jsx';

/**
 * Los 4 métodos del tema 2: Integración Numérica.
 */
const INTEGRATION_METHODS = [
  {
    id: 'trapezoidal',
    label: 'Método del Trapecio',
    caption: 'Simple y compuesto',
    icon: AreaChart,
    Calculator: TrapezoidalCalculator,
  },
  {
    id: 'simpson',
    label: 'Método de Simpson',
    caption: 'Reglas 1/3 y 3/8',
    icon: Sigma,
    Calculator: SimpsonCalculator,
  },
  {
    id: 'romberg',
    label: 'Integración de Romberg',
    caption: 'Trapecio + Richardson',
    icon: Layers,
    Calculator: RombergCalculator,
  },
  {
    id: 'gauss',
    label: 'Cuadratura Gaussiana',
    caption: 'Gauss-Legendre 2 a 5 pts',
    icon: Crosshair,
    Calculator: GaussianQuadratureCalculator,
  },
];

/**
 * Vista del Previo Final organizada jerárquicamente en los 2 Temas Principales:
 *  1. Diferenciación Numérica (Progresiva, Regresiva, 3 puntos y 5 puntos)
 *  2. Integración Numérica (Trapecio, Simpson, Romberg y Cuadratura Gaussiana)
 */
export default function PrevioFinalView({ activeMethod: controlledMethod, onMethodChange }) {
  const [internalMethod, setInternalMethod] = useState('differentiation');
  const [lastIntegrationMethod, setLastIntegrationMethod] = useState('trapezoidal');

  const activeMethod = controlledMethod ?? internalMethod;

  /** Mantiene sincronizado el último sub-método de integración incluso si cambia desde el buscador o los manuales. */
  useEffect(() => {
    if (INTEGRATION_METHODS.some((m) => m.id === activeMethod)) {
      setLastIntegrationMethod(activeMethod);
    }
  }, [activeMethod]);

  const setActiveMethod = (nextId) => {
    if (nextId !== 'differentiation') setLastIntegrationMethod(nextId);
    if (onMethodChange) onMethodChange(nextId);
    else setInternalMethod(nextId);
  };

  const isDifferentiation = activeMethod === 'differentiation';
  const activeIntegration =
    INTEGRATION_METHODS.find((m) => m.id === activeMethod) ?? INTEGRATION_METHODS[0];
  const ActiveCalculator = isDifferentiation ? DifferentiationCalculator : activeIntegration.Calculator;

  return (
    <div className="flex flex-col gap-5">
      {/* ---------------- Nivel 1: Selector de los 2 Temas Principales ---------------- */}
      <nav
        aria-label="Tema del Previo Final"
        data-tour="pf-tabs"
        className="no-print card grid grid-cols-1 gap-1.5 p-1.5 sm:grid-cols-2"
      >
        <button
          type="button"
          aria-current={isDifferentiation ? 'page' : undefined}
          onClick={() => setActiveMethod('differentiation')}
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all active:scale-[0.98] ${
            isDifferentiation
              ? 'bg-gradient-to-r from-emerald-600/90 to-teal-600/90 text-white shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
          }`}
        >
          <Activity className="size-5 shrink-0" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold">1. Diferenciación Numérica</span>
            <span className={`block truncate text-xs ${isDifferentiation ? 'text-white/85' : 'text-slate-500'}`}>
              Fórmula de diferencia (Progresiva y Regresiva), 3 puntos y 5 puntos
            </span>
          </span>
        </button>

        <button
          type="button"
          aria-current={!isDifferentiation ? 'page' : undefined}
          onClick={() => setActiveMethod(lastIntegrationMethod)}
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all active:scale-[0.98] ${
            !isDifferentiation
              ? 'bg-gradient-to-r from-emerald-600/90 to-teal-600/90 text-white shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
          }`}
        >
          <Sigma className="size-5 shrink-0" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold">2. Integración Numérica</span>
            <span className={`block truncate text-xs ${!isDifferentiation ? 'text-white/85' : 'text-slate-500'}`}>
              Trapecio, Simpson (1/3 y 3/8), Romberg y Cuadratura Gaussiana
            </span>
          </span>
        </button>
      </nav>

      {/* ---------------- Nivel 2: Sub-métodos de Integración (solo cuando está en Tema 2) ---------------- */}
      {!isDifferentiation ? (
        <nav
          aria-label="Método de Integración Numérica"
          className="no-print animate-fade grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-slate-900/60 p-1.5 lg:grid-cols-4"
        >
          {INTEGRATION_METHODS.map((method) => {
            const Icon = method.icon;
            const isActive = method.id === activeIntegration.id;

            return (
              <button
                key={method.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveMethod(method.id)}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-all active:scale-[0.98] ${
                  isActive
                    ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-200 shadow-sm'
                    : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold">{method.label}</span>
                  <span className={`block truncate text-[10px] ${isActive ? 'text-emerald-200/75' : 'text-slate-500'}`}>
                    {method.caption}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      ) : null}

      <div key={activeMethod} className="animate-rise">
        <ActiveCalculator />
      </div>
    </div>
  );
}

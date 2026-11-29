import { useState } from 'react';
import { AlertTriangle, BookOpen, Compass, MousePointerClick, TableProperties, X } from 'lucide-react';
import CalculatorLayout from '../previo2/CalculatorLayout.jsx';
import { ActionRow, ExpressionField, NumberField } from '../previo2/FormControls.jsx';
import { ConvergenceCard, ErrorBanner, MethodEmptyState } from '../previo2/ResultCards.jsx';
import MathPreview from '../previo2/MathPreview.jsx';
import { MathEq, MathFrac } from '../MathFormula2D.jsx';
import { fmt, fmtPercent, parseField } from '../previo2/format.js';
import { solveNumericalDifferentiation } from '../../utils/calculusMethods.js';

/** Ejemplo clásico: f(x) = ln(x) + x² en x₀ = 2 con h = 0.1 (f'(2) = 0.5 + 4 = 4.5). */
const EXAMPLE = {
  fExpr: 'ln(x) + x^2',
  x0: '2',
  h: '0.1',
};

const EXAMPLES = ['ln(x) + x^2', 'x * exp(x)', 'x^3 - 2x^2 + 5x', 'sqrt(x^2 + 1)', 'cos(x) / x'];
const H_PRESETS = ['0.2', '0.1', '0.05', '0.01'];

const FOCUS_OPTIONS = [
  { id: 'Todas', label: 'Comparar todas', sub: '2, 3 y 5 puntos' },
  { id: '2 puntos', label: 'Progresiva / Regresiva', sub: '2 puntos · O(h)' },
  { id: '3 puntos', label: 'Fórmula de 3 puntos', sub: 'Centrada y extremo · O(h²)' },
  { id: '5 puntos', label: 'Fórmula de 5 puntos', sub: 'Centrada y extremo · O(h⁴)' },
];

const FORMULAS = [
  {
    name: '1. Fórmula de diferencia (Progresiva y Regresiva · 2 puntos · O(h))',
    accent: 'text-indigo-300',
    border: 'border-indigo-500/20 bg-indigo-500/10',
    formulaNode: (
      <div className="flex flex-wrap items-center gap-5">
        <MathEq size="text-base">
          <span className="math-fn">f′</span>
          <span>(x₀) ≈</span>
          <MathFrac num={<span>f(x₀ + h) − f(x₀)</span>} den={<span className="math-var">h</span>} />
        </MathEq>
        <MathEq size="text-base">
          <span className="math-fn">f′</span>
          <span>(x₀) ≈</span>
          <MathFrac num={<span>f(x₀) − f(x₀ − h)</span>} den={<span className="math-var">h</span>} />
        </MathEq>
      </div>
    ),
    note: 'Aproximan la pendiente usando un paso hacia adelante (progresiva) o hacia atrás (regresiva).',
  },
  {
    name: '2. Fórmula de 3 puntos (Centrada y en el Extremo · O(h²))',
    accent: 'text-cyan-300',
    border: 'border-cyan-500/20 bg-cyan-500/10',
    formulaNode: (
      <div className="flex flex-wrap items-center gap-5">
        <MathEq size="text-base">
          <span className="math-fn">f′</span>
          <span>(x₀) ≈</span>
          <MathFrac num={<span>f(x₀ + h) − f(x₀ − h)</span>} den={<span>2h</span>} />
        </MathEq>
        <MathEq size="text-base">
          <span className="math-fn">f′</span>
          <span>(x₀) ≈</span>
          <MathFrac num={<span>−3f(x₀) + 4f(x₀ + h) − f(x₀ + 2h)</span>} den={<span>2h</span>} />
        </MathEq>
      </div>
    ),
    note: 'Ajustan una parábola por 3 nodos equidistantes, reduciendo el error a segundo orden.',
  },
  {
    name: '3. Fórmula de 5 puntos (Centrada · O(h⁴))',
    accent: 'text-purple-300',
    border: 'border-purple-500/20 bg-purple-500/10',
    formulaNode: (
      <MathEq size="text-base">
        <span className="math-fn">f′</span>
        <span>(x₀) ≈</span>
        <MathFrac
          num={<span>f(x₀ − 2h) − 8f(x₀ − h) + 8f(x₀ + h) − f(x₀ + 2h)</span>}
          den={<span>12h</span>}
        />
      </MathEq>
    ),
    note: 'Combina evaluaciones simétricas alrededor de x₀ logrando exactitud de cuarto orden.',
  },
];

/**
 * Calculadora de Diferenciación Numérica (Progresiva, Regresiva, 3 puntos y 5 puntos)
 * con selector de enfoque, chips rápidos de paso h, tabla de nodos evaluados y
 * manejo tolerante al dominio por nodo.
 */
export default function DifferentiationCalculator() {
  const [fExpr, setFExpr] = useState(EXAMPLE.fExpr);
  const [x0, setX0] = useState(EXAMPLE.x0);
  const [h, setH] = useState(EXAMPLE.h);
  const [activeGroup, setActiveGroup] = useState('Todas');

  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const handleReset = () => {
    setFExpr('');
    setX0('');
    setH('0.1');
    setResult(null);
    setErrorMessage('');
    setSelectedId(null);
  };

  const handleLoadExample = () => {
    setFExpr(EXAMPLE.fExpr);
    setX0(EXAMPLE.x0);
    setH(EXAMPLE.h);
    setResult(null);
    setErrorMessage('');
    setSelectedId(null);
  };

  const handleSolve = () => {
    setErrorMessage('');

    if (String(fExpr).trim() === '') {
      setResult(null);
      setErrorMessage('Escriba la función f(x) que desea derivar.');
      return;
    }

    const point = parseField(x0);
    const step = parseField(h);

    try {
      const solved = solveNumericalDifferentiation({ fExpr, x0: point, h: step });
      setResult({ fExpr, ...solved });

      // Selecciona la primera fórmula válida del grupo activo para mostrar su desarrollo 2D
      const pool =
        activeGroup === 'Todas'
          ? solved.methods
          : solved.methods.filter((m) => m.group === activeGroup);
      const defaultSelected =
        pool.find((m) => m.id === solved.bestId && !m.outOfDomain) ??
        pool.find((m) => !m.outOfDomain) ??
        null;
      setSelectedId(defaultSelected?.id ?? null);
    } catch (error) {
      setResult(null);
      setErrorMessage(error.message);
    }
  };

  const visibleMethods = result
    ? activeGroup === 'Todas'
      ? result.methods
      : result.methods.filter((m) => m.group === activeGroup)
    : [];

  const selectedMethod = result?.methods.find((m) => m.id === selectedId && !m.outOfDomain) ?? null;

  const inputs = (
    <section className="card animate-rise p-5 sm:p-6">
      <header className="mb-5 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
          <Compass className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-100">Diferenciación numérica</h2>
          <p className="text-sm text-slate-400">
            Elige el enfoque deseado y calcula <span className="font-mono font-semibold text-slate-300">f′(x₀)</span> con
            paso <span className="font-mono font-semibold text-slate-300">h</span>.
          </p>
        </div>
      </header>

      <div className="grid gap-5">
        {/* Selector claro de los 3 subtemas + Comparar todas */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Esquema a visualizar
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {FOCUS_OPTIONS.map((opt) => {
              const active = activeGroup === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setActiveGroup(opt.id)}
                  className={`rounded-xl border px-3 py-2 text-left transition active:scale-95 ${
                    active
                      ? 'border-indigo-400/50 bg-indigo-500/20 text-white'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <span className="block truncate text-xs font-bold">{opt.label}</span>
                  <span className={`block truncate text-[10px] ${active ? 'text-indigo-200/80' : 'text-slate-500'}`}>
                    {opt.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <ExpressionField
          id="diff-f"
          label="Función a derivar"
          prefix="f(x) ="
          value={fExpr}
          onChange={setFExpr}
          placeholder="ln(x) + x^2"
          examples={EXAMPLES}
        />

        <div className="grid gap-4 sm:grid-cols-2" data-tour="pf-params">
          <NumberField
            id="diff-x0"
            label="Punto a evaluar x₀"
            value={x0}
            onChange={setX0}
            hint="Punto donde se aproximará f′(x₀)."
          />
          <div>
            <NumberField
              id="diff-h"
              label="Tamaño de paso h"
              value={h}
              onChange={setH}
            />
            <div className="mt-1.5 flex flex-wrap gap-1">
              {H_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setH(preset)}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold transition ${
                    h === preset
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  h={preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ActionRow
          primaryLabel="Calcular derivadas"
          onSolve={handleSolve}
          onLoadExample={handleLoadExample}
          onReset={handleReset}
        />
      </div>
    </section>
  );

  const results = (
    <>
      {errorMessage ? <ErrorBanner title="No fue posible calcular las derivadas" message={errorMessage} /> : null}

      {!result && !errorMessage ? (
        <MethodEmptyState
          title="Sin resultados todavía"
          description="Defina f(x), el punto x₀ y el paso h para obtener la tabla de nodos y comparar las fórmulas Progresiva, Regresiva, de 3 puntos y de 5 puntos."
          formulas={FORMULAS}
        />
      ) : null}

      {result ? (
        <>
          <ConvergenceCard
            status="converged"
            title="Aproximación de la derivada f′(x₀)"
            message={`Con paso h = ${result.h} en x₀ = ${result.x0}, el esquema más preciso disponible (${result.bestMethodName} · ${result.bestOrder}) entrega f′(${result.x0}) ≈ ${fmt(result.bestValue)}.`}
            equationNode={<MathPreview expression={result.fExpr} prefix="f(x) =" />}
            rootLabel={`f′(${result.x0}) ≈ (${result.bestMethodName})`}
            rootValue={fmt(result.bestValue)}
            checkLabel={`Referencia de alta precisión: f′(${result.x0}) ≈ ${fmt(result.reference)}  ·  f(${result.x0}) = ${fmt(result.f0)}`}
            metrics={[
              { label: 'Punto x₀', value: String(result.x0) },
              { label: 'Paso h', value: String(result.h) },
              {
                label: 'Fórmulas válidas',
                value: `${result.methods.filter((m) => !m.outOfDomain).length} / ${result.methods.length}`,
              },
            ]}
          />

          {/* Tabla de Nodos Evaluados x₀ ± k·h (para copiar al cuaderno) */}
          <section className="card animate-rise overflow-hidden">
            <header className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/5 px-4 py-3 sm:px-5">
              <div>
                <h3 className="text-sm font-bold text-slate-100">Tabla de nodos evaluados alrededor de x₀</h3>
                <p className="text-xs text-slate-400">Valores de f(x₀ ± k·h) utilizados en las fórmulas de 2, 3 y 5 puntos</p>
              </div>
            </header>

            <div className="scrollbar-slim overflow-x-auto">
              <table className="w-full border-collapse font-mono text-xs">
                <thead className="bg-slate-800/80 text-[11px] font-bold tracking-wide text-slate-400 uppercase">
                  <tr>
                    <th className="px-3.5 py-2 text-left font-sans">Nodo</th>
                    <th className="px-3.5 py-2 text-right font-sans">x</th>
                    <th className="px-3.5 py-2 text-right font-sans">f(x)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {result.nodes.map((node) => (
                    <tr
                      key={node.k}
                      className={`tabular ${
                        node.k === 0
                          ? 'bg-indigo-500/10 font-semibold'
                          : 'odd:bg-white/[0.02] hover:bg-white/5'
                      }`}
                    >
                      <td className="px-3.5 py-1.5 text-left text-indigo-300">{node.label}</td>
                      <td className="px-3.5 py-1.5 text-right text-slate-200">{fmt(node.x)}</td>
                      <td className="px-3.5 py-1.5 text-right">
                        {node.valid ? (
                          <span className="text-cyan-300">{fmt(node.fx)}</span>
                        ) : (
                          <span className="font-sans text-[11px] text-amber-300">Fuera de dominio</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Tabla comparativa de fórmulas con desglose en Fracción 2D al hacer clic */}
          <section className="card animate-rise overflow-hidden">
            <header className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2.5">
                <TableProperties className="size-4 shrink-0 text-white" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-bold text-white">Fórmulas de Diferenciación (2, 3 y 5 Puntos)</h3>
                  <p className="text-xs text-white/80">Haz clic en cualquier fórmula para ver su reemplazo en fracción 2D</p>
                </div>
              </div>
            </header>

            <div className="flex items-center justify-between gap-2 border-b border-white/5 bg-slate-900/50 px-4 py-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MousePointerClick className="size-3.5 text-indigo-400" aria-hidden="true" />
                Haz clic en cualquier fila válida para desplegar su sustitución numérica en fracción 2D.
              </span>
              {selectedMethod ? (
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="text-[11px] font-semibold text-indigo-300 hover:text-indigo-200"
                >
                  Cerrar paso a paso
                </button>
              ) : null}
            </div>

            <div className="scrollbar-slim overflow-x-auto">
              <table className="w-full border-collapse font-mono text-xs sm:text-sm">
                <thead className="bg-slate-800/95 text-[11px] font-bold tracking-wide text-slate-400 uppercase">
                  <tr>
                    <th className="px-3.5 py-2.5 text-left font-sans">Fórmula</th>
                    <th className="px-3.5 py-2.5 text-center font-sans">Orden</th>
                    <th className="px-3.5 py-2.5 text-right font-sans">f′(x₀) aprox.</th>
                    <th className="px-3.5 py-2.5 text-right font-sans">Error rel. (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {visibleMethods.map((m) => {
                    const isSelected = selectedId === m.id && !m.outOfDomain;
                    return (
                      <tr
                        key={m.id}
                        onClick={() => {
                          if (m.outOfDomain) return;
                          setSelectedId((prev) => (prev === m.id ? null : m.id));
                        }}
                        title={m.outOfDomain ? m.domainNote : `Ver desarrollo 2D de ${m.name}`}
                        className={`tabular transition-colors ${m.outOfDomain ? 'opacity-65' : 'cursor-pointer'} ${
                          isSelected
                            ? 'border-l-2 border-cyan-400 bg-cyan-500/15 font-semibold'
                            : m.id === result.bestId
                              ? 'border-l-2 border-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/15'
                              : 'odd:bg-white/[0.02] hover:bg-white/10'
                        }`}
                      >
                        <td className="px-3.5 py-2.5 font-sans text-xs font-semibold text-slate-200">
                          <span className="mr-2 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-indigo-300">
                            {m.group}
                          </span>
                          {m.name}
                        </td>
                        <td className="px-3.5 py-2.5 text-center text-xs text-cyan-300">{m.order}</td>
                        {m.outOfDomain ? (
                          <td colSpan={2} className="px-3.5 py-2.5 text-right font-sans text-xs text-amber-300">
                            <span className="inline-flex items-center gap-1">
                              <AlertTriangle className="size-3.5" aria-hidden="true" />
                              Nodo extremo fuera de dominio (reduce h)
                            </span>
                          </td>
                        ) : (
                          <>
                            <td className="px-3.5 py-2.5 text-right font-bold text-slate-100">{fmt(m.value)}</td>
                            <td className="px-3.5 py-2.5 text-right text-emerald-300">{fmtPercent(m.error)} %</td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Desarrollo paso a paso en Fracción 2D de la fórmula seleccionada */}
            {selectedMethod ? (
              <div className="animate-fade border-t border-cyan-500/30 bg-slate-900/90 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="size-4 text-cyan-400" aria-hidden="true" />
                    <h4 className="text-sm font-bold text-slate-100">
                      Desarrollo paso a paso · {selectedMethod.name} ({selectedMethod.order})
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-slate-200"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid gap-2.5 text-slate-100">
                  <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                    <p className="mb-2 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                      1. Nodos usados en esta fórmula
                    </p>
                    <div className="flex flex-wrap gap-2 font-mono text-xs">
                      {selectedMethod.terms.map((t) => (
                        <span
                          key={t.label}
                          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-slate-200"
                        >
                          <strong className="text-indigo-300">{t.label}</strong> = f({fmt(t.x)}) ={' '}
                          <strong className="text-cyan-300">{fmt(t.fx)}</strong>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                    <p className="mb-2 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                      2. Sustitución numérica en la fracción 2D
                    </p>
                    <div className="scrollbar-slim flex flex-wrap items-center justify-between gap-3 overflow-x-auto py-1">
                      <MathEq size="text-base">
                        <span className="math-fn text-cyan-300">f′</span>
                        <span>({result.x0}) ≈</span>
                        <MathFrac
                          num={
                            <>
                              {selectedMethod.terms.map((t, idx) => {
                                const sign = t.coef < 0 ? '−' : idx === 0 ? '' : '+';
                                const absCoef = Math.abs(t.coef);
                                return (
                                  <span key={t.label} className="math-row">
                                    {sign ? <span className="math-op">{sign}</span> : null}
                                    {absCoef !== 1 ? (
                                      <>
                                        <span className="math-num">{absCoef}</span>
                                        <span className="math-op-tight">·</span>
                                      </>
                                    ) : null}
                                    <span className="math-num text-indigo-200">({fmt(t.fx)})</span>
                                  </span>
                                );
                              })}
                            </>
                          }
                          den={<span className="math-num text-cyan-300">{fmt(selectedMethod.denominator)}</span>}
                        />
                        <span className="math-op">=</span>
                        <MathFrac
                          num={<span className="math-num">{fmt(selectedMethod.numerator)}</span>}
                          den={<span className="math-num">{fmt(selectedMethod.denominator)}</span>}
                        />
                      </MathEq>

                      <MathEq size="text-lg">
                        <span className="math-op">=</span>
                        <span className="math-num font-bold text-emerald-300">{fmt(selectedMethod.value)}</span>
                      </MathEq>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </section>
        </>
      ) : null}
    </>
  );

  return <CalculatorLayout inputs={inputs} results={results} />;
}

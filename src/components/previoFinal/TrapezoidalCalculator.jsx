import { useState } from 'react';
import { AreaChart, BookOpen, TableProperties } from 'lucide-react';
import CalculatorLayout from '../previo2/CalculatorLayout.jsx';
import { ActionRow, ExpressionField, NumberField } from '../previo2/FormControls.jsx';
import { ConvergenceCard, ErrorBanner, MethodEmptyState } from '../previo2/ResultCards.jsx';
import MathPreview from '../previo2/MathPreview.jsx';
import { MathEq, MathFrac, MathIntegral } from '../MathFormula2D.jsx';
import { fmt, fmtPercent, parseField } from '../previo2/format.js';
import { solveTrapezoidal } from '../../utils/calculusMethods.js';

/** Ejemplo clásico: integral de x³ + 2x entre 0 y 2 con n = 4 (valor exacto = 4 + 4 = 8). */
const EXAMPLE = {
  fExpr: 'x^3 + 2x',
  a: '0',
  b: '2',
  n: '4',
};

const EXAMPLES = ['x^3 + 2x', 'exp(-x^2)', 'sin(x)', '1 / (1 + x^2)', 'sqrt(1 + x^3)'];

const FORMULAS = [
  {
    name: 'Regla del Trapecio Simple (n = 1)',
    accent: 'text-indigo-300',
    border: 'border-indigo-500/20 bg-indigo-500/10',
    formulaNode: (
      <MathEq size="text-lg">
        <span className="math-var">I</span>
        <span className="math-op">≈</span>
        <span>(b − a) ·</span>
        <MathFrac
          num={<span>f(a) + f(b)</span>}
          den={<span className="math-num">2</span>}
        />
      </MathEq>
    ),
    note: 'Reemplaza la curva en todo el intervalo [a, b] por una sola cuerda recta entre (a, f(a)) y (b, f(b)).',
  },
  {
    name: 'Regla del Trapecio Compuesta (n subintervalos)',
    accent: 'text-cyan-300',
    border: 'border-cyan-500/20 bg-cyan-500/10',
    formulaNode: (
      <MathEq size="text-lg">
        <span className="math-var">I</span>
        <span className="math-op">≈</span>
        <MathFrac num={<span className="math-var">h</span>} den={<span className="math-num">2</span>} />
        <span className="math-op-tight">·</span>
        <span>[ f(x₀) + 2 · ∑ f(xᵢ) + f(xₙ) ]</span>
        <span className="ml-3 font-mono text-xs text-slate-400">h = (b − a) / n</span>
      </MathEq>
    ),
    note: 'Divide [a, b] en n trapecios de ancho h. Los extremos pesan ×1 y los nodos interiores pesan ×2.',
  },
];

/**
 * Calculadora del Método del Trapecio (Simple y Compuesto).
 */
export default function TrapezoidalCalculator() {
  const [fExpr, setFExpr] = useState(EXAMPLE.fExpr);
  const [a, setA] = useState(EXAMPLE.a);
  const [b, setB] = useState(EXAMPLE.b);
  const [n, setN] = useState(EXAMPLE.n);

  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleReset = () => {
    setFExpr('');
    setA('0');
    setB('1');
    setN('4');
    setResult(null);
    setErrorMessage('');
  };

  const handleLoadExample = () => {
    setFExpr(EXAMPLE.fExpr);
    setA(EXAMPLE.a);
    setB(EXAMPLE.b);
    setN(EXAMPLE.n);
    setResult(null);
    setErrorMessage('');
  };

  const handleSolve = () => {
    setErrorMessage('');

    if (String(fExpr).trim() === '') {
      setResult(null);
      setErrorMessage('Escriba la función f(x) que desea integrar.');
      return;
    }

    try {
      const solved = solveTrapezoidal({
        fExpr,
        a: parseField(a),
        b: parseField(b),
        n: parseField(n),
      });
      setResult({ fExpr, ...solved });
    } catch (error) {
      setResult(null);
      setErrorMessage(error.message);
    }
  };

  const inputs = (
    <section className="card animate-rise p-5 sm:p-6">
      <header className="mb-5 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
          <AreaChart className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-100">Método del Trapecio</h2>
          <p className="text-sm text-slate-400">
            Aproxima la integral definida <span className="font-mono font-semibold text-slate-300">∫ f(x) dx</span> en{' '}
            <span className="font-mono font-semibold text-slate-300">[a, b]</span> con <span className="font-mono">n</span>{' '}
            trapecios.
          </p>
        </div>
      </header>

      <div className="grid gap-5">
        <ExpressionField
          id="trap-f"
          label="Integrando"
          prefix="f(x) ="
          value={fExpr}
          onChange={setFExpr}
          placeholder="x^3 + 2x"
          examples={EXAMPLES}
        />

        <div className="grid gap-4 sm:grid-cols-3" data-tour="pf-params">
          <NumberField id="trap-a" label="Límite inferior a" value={a} onChange={setA} />
          <NumberField id="trap-b" label="Límite superior b" value={b} onChange={setB} />
          <div>
            <NumberField
              id="trap-n"
              label="Subintervalos n"
              value={n}
              onChange={setN}
              integer
            />
            <div className="mt-1.5 flex flex-wrap gap-1">
              {['1', '2', '4', '8'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setN(preset)}
                  title={preset === '1' ? 'Trapecio simple (n=1)' : `Trapecio compuesto (n=${preset})`}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold transition ${
                    n === preset
                      ? 'border-indigo-400/50 bg-indigo-500/20 text-indigo-200'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {preset === '1' ? 'Simple (1)' : `n=${preset}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ActionRow
          primaryLabel="Calcular integral"
          onSolve={handleSolve}
          onLoadExample={handleLoadExample}
          onReset={handleReset}
        />
      </div>
    </section>
  );

  const results = (
    <>
      {errorMessage ? <ErrorBanner title="No fue posible aplicar el Método del Trapecio" message={errorMessage} /> : null}

      {!result && !errorMessage ? (
        <MethodEmptyState
          title="Sin resultados todavía"
          description="Defina f(x), los límites [a, b] y el número de subintervalos n para obtener el área aproximada y el desarrollo en fracción 2D."
          formulas={FORMULAS}
        />
      ) : null}

      {result ? (
        <>
          <ConvergenceCard
            status="converged"
            title={`Integral aproximada por Trapecio (${result.n === 1 ? 'Simple' : `Compuesto · n = ${result.n}`})`}
            message={`El intervalo [${result.a}, ${result.b}] se dividió en n = ${result.n} ${result.n === 1 ? 'trapecio' : 'trapecios'} de paso h = ${fmt(result.h)}.`}
            equationNode={
              <MathEq size="text-lg">
                <MathIntegral a={result.a} b={result.b}>
                  <MathPreview expression={result.fExpr} compact />
                </MathIntegral>
              </MathEq>
            }
            rootLabel="Valor aproximado I"
            rootValue={fmt(result.integral)}
            checkLabel={`Valor de referencia ≈ ${fmt(result.reference)}  ·  Error relativo ≈ ${fmtPercent(result.referenceError)} %`}
            metrics={[
              { label: 'Paso h = (b−a)/n', value: fmt(result.h) },
              { label: 'Subintervalos n', value: String(result.n) },
              { label: 'Error estimado', value: `${fmtPercent(result.referenceError)} %` },
            ]}
          />

          {/* Desarrollo paso a paso en Fracción 2D */}
          <section className="card animate-rise p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <BookOpen className="size-4 text-indigo-400" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-100">Desarrollo paso a paso en notación 2D</h3>
            </div>

            <div className="grid gap-2.5 text-slate-100">
              <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                  1. Tamaño de paso y suma de nodos interiores
                </p>
                <div className="scrollbar-slim flex flex-wrap items-center gap-6 overflow-x-auto py-1">
                  <MathEq size="text-base">
                    <span className="math-var text-indigo-300">h</span>
                    <span className="math-op">=</span>
                    <MathFrac
                      num={<span>{result.b} − ({result.a})</span>}
                      den={<span>{result.n}</span>}
                    />
                    <span className="math-op">=</span>
                    <span className="math-num font-bold text-cyan-300">{fmt(result.h)}</span>
                  </MathEq>

                  <MathEq size="text-sm" className="text-slate-300">
                    <span>∑ f(xᵢ interiores) =</span>
                    <span className="ml-1.5 font-mono font-bold text-slate-100">{fmt(result.interiorSum)}</span>
                  </MathEq>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                  2. Sustitución en la fórmula del Trapecio
                </p>
                <div className="scrollbar-slim flex flex-wrap items-center justify-between gap-3 overflow-x-auto py-1">
                  <MathEq size="text-base">
                    <span className="math-var text-indigo-300">I</span>
                    <span className="math-op">≈</span>
                    <MathFrac
                      num={<span className="text-cyan-300">{fmt(result.h)}</span>}
                      den={<span>2</span>}
                    />
                    <span className="math-op-tight">·</span>
                    <span>
                      [ {fmt(result.fa)} + 2·({fmt(result.interiorSum)}) + ({fmt(result.fb)}) ]
                    </span>
                    <span className="math-op">=</span>
                    <MathFrac
                      num={<span>{fmt(result.h)} · ({fmt(result.weightedSum)})</span>}
                      den={<span>2</span>}
                    />
                  </MathEq>

                  <MathEq size="text-lg">
                    <span className="math-op">=</span>
                    <span className="math-num font-bold text-emerald-300">{fmt(result.integral)}</span>
                  </MathEq>
                </div>
              </div>
            </div>
          </section>

          {/* Tabla de nodos */}
          <section className="card animate-rise overflow-hidden">
            <header className="flex items-center gap-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 px-4 py-3.5 sm:px-5">
              <TableProperties className="size-4 shrink-0 text-white" aria-hidden="true" />
              <div>
                <h3 className="text-base font-bold text-white">Tabla de nodos del trapecio</h3>
                <p className="text-xs text-white/80">Extremos con peso ×1 y nodos interiores con peso ×2</p>
              </div>
            </header>

            <div className="scrollbar-slim max-h-[24rem] overflow-auto">
              <table className="w-full border-collapse font-mono text-xs sm:text-sm">
                <thead className="sticky top-0 z-10 bg-slate-800/95 backdrop-blur">
                  <tr className="text-[11px] font-bold tracking-wide text-slate-400 uppercase">
                    <th className="px-3 py-2.5 text-left font-sans">i</th>
                    <th className="px-3 py-2.5 text-right font-sans">xᵢ</th>
                    <th className="px-3 py-2.5 text-right font-sans">f(xᵢ)</th>
                    <th className="px-3 py-2.5 text-center font-sans">Peso wᵢ</th>
                    <th className="px-3 py-2.5 text-right font-sans">wᵢ · f(xᵢ)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {result.nodes.map((node) => (
                    <tr key={node.i} className="tabular odd:bg-white/[0.02] hover:bg-white/5">
                      <th scope="row" className="px-3 py-2 text-left font-sans text-xs font-bold text-slate-400">
                        {node.i}
                      </th>
                      <td className="px-3 py-2 text-right text-slate-200">{fmt(node.x)}</td>
                      <td className="px-3 py-2 text-right text-slate-200">{fmt(node.fx)}</td>
                      <td className="px-3 py-2 text-center">
                        <span
                          className={`rounded px-1.5 py-0.5 text-xs font-bold ${
                            node.weight === 1 ? 'bg-indigo-500/20 text-indigo-300' : 'bg-cyan-500/20 text-cyan-300'
                          }`}
                        >
                          ×{node.weight}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-emerald-300">{fmt(node.weighted)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </>
  );

  return <CalculatorLayout inputs={inputs} results={results} />;
}

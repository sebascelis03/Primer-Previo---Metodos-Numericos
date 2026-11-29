import { useState } from 'react';
import { BookOpen, MousePointerClick, Sparkles, TableProperties, X } from 'lucide-react';
import CalculatorLayout from '../previo2/CalculatorLayout.jsx';
import { ActionRow, ExpressionField, NumberField } from '../previo2/FormControls.jsx';
import { ConvergenceCard, ErrorBanner, MethodEmptyState } from '../previo2/ResultCards.jsx';
import MathPreview from '../previo2/MathPreview.jsx';
import { MathEq, MathFrac, MathIntegral } from '../MathFormula2D.jsx';
import { fmt, fmtPercent, parseField } from '../previo2/format.js';
import { solveGaussianQuadrature } from '../../utils/calculusMethods.js';

const POINT_OPTIONS = [2, 3, 4, 5];

const EXAMPLE = {
  fExpr: 'x^3 + 2x',
  a: '0',
  b: '2',
  points: 3,
};

const EXAMPLES = ['x^3 + 2x', 'exp(-x^2)', 'sin(x)', 'ln(x + 2)', '1 / (1 + x^2)'];

const FORMULAS = [
  {
    name: '1. Cambio de intervalo [a, b] → [−1, 1]',
    accent: 'text-indigo-300',
    border: 'border-indigo-500/20 bg-indigo-500/10',
    formulaNode: (
      <div className="flex flex-wrap items-center gap-5">
        <MathEq size="text-base">
          <span className="math-var">x</span>
          <span>(t) =</span>
          <MathFrac num={<span>b − a</span>} den={<span>2</span>} />
          <span className="math-op-tight">·</span>
          <span className="math-var text-indigo-300">t</span>
          <span className="math-op">+</span>
          <MathFrac num={<span>b + a</span>} den={<span>2</span>} />
        </MathEq>
        <MathEq size="text-base">
          <span>dx =</span>
          <MathFrac num={<span>b − a</span>} den={<span>2</span>} />
          <span className="math-op-tight">·</span>
          <span>dt</span>
        </MathEq>
      </div>
    ),
    note: 'Como las raíces de Legendre tᵢ están tabuladas en [−1, 1], primero se transforma linealmente cualquier intervalo [a, b].',
  },
  {
    name: '2. Fórmula de Cuadratura de Gauss-Legendre de n puntos',
    accent: 'text-cyan-300',
    border: 'border-cyan-500/20 bg-cyan-500/10',
    formulaNode: (
      <MathEq size="text-lg">
        <span className="math-var">I</span>
        <span className="math-op">≈</span>
        <MathFrac num={<span>b − a</span>} den={<span>2</span>} />
        <span className="math-op-tight">·</span>
        <span>∑</span>
        <span className="math-sub">i=1…n</span>
        <span className="math-var ml-1 text-cyan-300">c</span>
        <span className="math-sub">i</span>
        <span className="math-op-tight">·</span>
        <span className="math-fn">f</span>
        <span>( x(tᵢ) )</span>
      </MathEq>
    ),
    note: 'Con solo n puntos estratégicos (raíces del polinomio de Legendre), integra de forma exacta cualquier polinomio hasta de grado 2n − 1.',
  },
];

/**
 * Calculadora del Método de Cuadratura Gaussiana (Gauss-Legendre de 2 a 5 puntos).
 */
export default function GaussianQuadratureCalculator() {
  const [fExpr, setFExpr] = useState(EXAMPLE.fExpr);
  const [a, setA] = useState(EXAMPLE.a);
  const [b, setB] = useState(EXAMPLE.b);
  const [points, setPoints] = useState(EXAMPLE.points);

  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(null);

  const handleReset = () => {
    setFExpr('');
    setA('0');
    setB('2');
    setPoints(3);
    setResult(null);
    setErrorMessage('');
    setSelectedIndex(null);
  };

  const handleLoadExample = () => {
    setFExpr(EXAMPLE.fExpr);
    setA(EXAMPLE.a);
    setB(EXAMPLE.b);
    setPoints(EXAMPLE.points);
    setResult(null);
    setErrorMessage('');
    setSelectedIndex(null);
  };

  const handleSolve = () => {
    setErrorMessage('');

    if (String(fExpr).trim() === '') {
      setResult(null);
      setErrorMessage('Escriba la función f(x) que desea integrar.');
      return;
    }

    try {
      const solved = solveGaussianQuadrature({
        fExpr,
        a: parseField(a),
        b: parseField(b),
        points,
      });
      setResult({ fExpr, ...solved });
      setSelectedIndex(1);
    } catch (error) {
      setResult(null);
      setErrorMessage(error.message);
    }
  };

  const selectedNode = result?.nodes.find((node) => node.index === selectedIndex) ?? null;

  const inputs = (
    <section className="card animate-rise p-5 sm:p-6">
      <header className="mb-5 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-100">Cuadratura Gaussiana</h2>
          <p className="text-sm text-slate-400">
            Integración de alta precisión mediante raíces y pesos de <strong className="text-slate-200">Gauss-Legendre</strong>.
          </p>
        </div>
      </header>

      <div className="grid gap-5">
        {/* Selector de número de puntos de Gauss */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Puntos de Gauss-Legendre (n)
          </span>
          <div className="grid grid-cols-4 gap-2" role="group" aria-label="Puntos de Gauss">
            {POINT_OPTIONS.map((option) => {
              const isActive = option === points;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setPoints(option);
                    setResult(null);
                  }}
                  className={`rounded-xl border py-2 font-mono text-xs font-bold transition active:scale-95 ${
                    isActive
                      ? 'border-transparent bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow shadow-indigo-500/20'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  {option} pts
                </button>
              );
            })}
          </div>
        </div>

        <ExpressionField
          id="gauss-f"
          label="Integrando"
          prefix="f(x) ="
          value={fExpr}
          onChange={setFExpr}
          placeholder="x^3 + 2x"
          examples={EXAMPLES}
        />

        <div className="grid gap-4 sm:grid-cols-2" data-tour="pf-params">
          <NumberField id="gauss-a" label="Límite inferior a" value={a} onChange={setA} />
          <NumberField id="gauss-b" label="Límite superior b" value={b} onChange={setB} />
        </div>

        <ActionRow
          primaryLabel={`Calcular con ${points} puntos`}
          onSolve={handleSolve}
          onLoadExample={handleLoadExample}
          onReset={handleReset}
        />
      </div>
    </section>
  );

  const results = (
    <>
      {errorMessage ? <ErrorBanner title="No fue posible aplicar Cuadratura Gaussiana" message={errorMessage} /> : null}

      {!result && !errorMessage ? (
        <MethodEmptyState
          title="Sin resultados todavía"
          description="Elija el número de puntos (2 a 5), defina f(x) y los límites [a, b] para ver el cambio de variable en 2D y la evaluación en los nodos de Legendre."
          formulas={FORMULAS}
        />
      ) : null}

      {result ? (
        <>
          <ConvergenceCard
            status="converged"
            title={`Integral por Cuadratura Gaussiana (${result.points} puntos)`}
            message={`Con ${result.points} puntos de Gauss-Legendre (exacta para polinomios hasta de grado ${result.exactPolynomialDegree}), se obtiene I ≈ ${fmt(result.integral)}.`}
            equationNode={
              <MathEq size="text-lg">
                <MathIntegral a={result.a} b={result.b}>
                  <MathPreview expression={result.fExpr} compact />
                </MathIntegral>
              </MathEq>
            }
            rootLabel="Valor aproximado I"
            rootValue={fmt(result.integral)}
            checkLabel={`Referencia ≈ ${fmt(result.reference)}  ·  Error relativo ≈ ${fmtPercent(result.referenceError)} %`}
            metrics={[
              { label: 'Puntos n', value: String(result.points) },
              { label: 'Exactitud polinomial', value: `Grado ≤ ${result.exactPolynomialDegree}` },
              { label: 'Error estimado', value: `${fmtPercent(result.referenceError)} %` },
            ]}
          />

          {/* Tarjeta con el cambio de variable [a, b] -> [-1, 1] en Fracción 2D */}
          <section className="card animate-rise p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <BookOpen className="size-4 text-emerald-400" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-100">
                Transformación del intervalo [{result.a}, {result.b}] a [−1, 1] en Fracción 2D
              </h3>
            </div>

            <div className="grid gap-2.5 text-slate-100">
              <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                <div className="scrollbar-slim flex flex-wrap items-center justify-between gap-4 overflow-x-auto py-1">
                  <MathEq size="text-base">
                    <span className="math-var text-indigo-300">x</span>
                    <span>(t) =</span>
                    <MathFrac
                      num={<span>{result.b} − ({result.a})</span>}
                      den={<span>2</span>}
                    />
                    <span className="math-op-tight">·</span>
                    <span className="math-var">t</span>
                    <span className="math-op">+</span>
                    <MathFrac
                      num={<span>{result.b} + ({result.a})</span>}
                      den={<span>2</span>}
                    />
                    <span className="math-op">=</span>
                    <span className="math-num font-bold text-cyan-300">{fmt(result.scale)}</span>
                    <span className="math-op-tight">·</span>
                    <span className="math-var">t</span>
                    <span className="math-op">+</span>
                    <span className="math-num font-bold text-indigo-300">{fmt(result.midpoint)}</span>
                  </MathEq>

                  <MathEq size="text-base">
                    <span className="math-var text-emerald-300">I</span>
                    <span className="math-op">≈</span>
                    <span className="math-num">{fmt(result.scale)}</span>
                    <span className="math-op-tight">·</span>
                    <span>({fmt(result.weightedSum)}) =</span>
                    <span className="ml-1 font-bold text-emerald-300">{fmt(result.integral)}</span>
                  </MathEq>
                </div>
              </div>
            </div>
          </section>

          {/* Tabla de abscisas t_i, pesos c_i y puntos transformados x_i */}
          <section className="card animate-rise overflow-hidden">
            <header className="flex items-center gap-2.5 bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-3.5 sm:px-5">
              <TableProperties className="size-4 shrink-0 text-white" aria-hidden="true" />
              <div>
                <h3 className="text-base font-bold text-white">
                  Tabla de Gauss-Legendre ({result.points} puntos)
                </h3>
                <p className="text-xs text-white/80">
                  Haz clic en cualquier punto i para ver su transformación x(tᵢ) paso a paso
                </p>
              </div>
            </header>

            <div className="flex items-center justify-between gap-2 border-b border-white/5 bg-slate-900/50 px-4 py-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MousePointerClick className="size-3.5 text-emerald-400" aria-hidden="true" />
                Haz clic en cualquier fila para ver cómo se transformó la raíz tᵢ al punto xᵢ.
              </span>
              {selectedNode ? (
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  className="text-[11px] font-semibold text-emerald-300 hover:text-emerald-200"
                >
                  Cerrar paso a paso
                </button>
              ) : null}
            </div>

            <div className="scrollbar-slim overflow-x-auto">
              <table className="w-full border-collapse font-mono text-xs sm:text-sm">
                <thead className="bg-slate-800/95 text-[11px] font-bold tracking-wide text-slate-400 uppercase">
                  <tr>
                    <th className="px-3 py-2.5 text-left font-sans">i</th>
                    <th className="px-3 py-2.5 text-right font-sans">Raíz Legendre tᵢ</th>
                    <th className="px-3 py-2.5 text-right font-sans">Peso cᵢ</th>
                    <th className="px-3 py-2.5 text-right font-sans">Punto xᵢ en [a,b]</th>
                    <th className="px-3 py-2.5 text-right font-sans">f(xᵢ)</th>
                    <th className="px-3 py-2.5 text-right font-sans">cᵢ · f(xᵢ)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {result.nodes.map((node) => {
                    const isSelected = selectedIndex === node.index;
                    return (
                      <tr
                        key={node.index}
                        onClick={() => setSelectedIndex((prev) => (prev === node.index ? null : node.index))}
                        className={`cursor-pointer tabular transition-colors ${
                          isSelected
                            ? 'border-l-2 border-emerald-400 bg-emerald-500/15 font-semibold'
                            : 'odd:bg-white/[0.02] hover:bg-white/10'
                        }`}
                      >
                        <th scope="row" className="px-3 py-2 text-left font-sans text-xs font-bold text-slate-400">
                          {node.index}
                        </th>
                        <td className="px-3 py-2 text-right text-indigo-300">{fmt(node.t)}</td>
                        <td className="px-3 py-2 text-right text-cyan-300">{fmt(node.c)}</td>
                        <td className="px-3 py-2 text-right text-slate-200">{fmt(node.x)}</td>
                        <td className="px-3 py-2 text-right text-slate-200">{fmt(node.fx)}</td>
                        <td className="px-3 py-2 text-right font-bold text-emerald-300">{fmt(node.term)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {selectedNode ? (
              <div className="animate-fade border-t border-emerald-500/30 bg-slate-900/90 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="size-4 text-emerald-400" aria-hidden="true" />
                    <h4 className="text-sm font-bold text-slate-100">
                      Desarrollo paso a paso · Nodo de Gauss i = {selectedNode.index}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-slate-200"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid gap-2 text-slate-100">
                  <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                    <div className="scrollbar-slim flex flex-wrap items-center justify-between gap-3 overflow-x-auto py-1">
                      <MathEq size="text-base">
                        <span className="math-var text-indigo-300">x</span>
                        <span className="math-sub">{selectedNode.index}</span>
                        <span className="math-op">=</span>
                        <MathFrac
                          num={<span>{result.b} − ({result.a})</span>}
                          den={<span>2</span>}
                        />
                        <span className="math-op-tight">·</span>
                        <span className="math-num text-indigo-300">({fmt(selectedNode.t)})</span>
                        <span className="math-op">+</span>
                        <MathFrac
                          num={<span>{result.b} + ({result.a})</span>}
                          den={<span>2</span>}
                        />
                        <span className="math-op">=</span>
                        <span className="math-num font-bold text-slate-100">{fmt(selectedNode.x)}</span>
                      </MathEq>

                      <MathEq size="text-base">
                        <span className="math-var text-cyan-300">c</span>
                        <span className="math-sub">{selectedNode.index}</span>
                        <span className="math-op-tight">·</span>
                        <span className="math-fn">f</span>
                        <span>(x</span>
                        <span className="math-sub">{selectedNode.index}</span>
                        <span>) = {fmt(selectedNode.c)} · ({fmt(selectedNode.fx)}) =</span>
                        <span className="ml-1 font-bold text-emerald-300">{fmt(selectedNode.term)}</span>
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

import { useState } from 'react';
import { BookOpen, Layers, MousePointerClick, TableProperties, X } from 'lucide-react';
import CalculatorLayout from '../previo2/CalculatorLayout.jsx';
import { ActionRow, ExpressionField, NumberField } from '../previo2/FormControls.jsx';
import { ConvergenceCard, ErrorBanner, MethodEmptyState } from '../previo2/ResultCards.jsx';
import MathPreview from '../previo2/MathPreview.jsx';
import { MathEq, MathFrac, MathIntegral } from '../MathFormula2D.jsx';
import { fmt, fmtPercent, parseField } from '../previo2/format.js';
import { solveRomberg } from '../../utils/calculusMethods.js';

const EXAMPLE = {
  fExpr: 'x^3 + 2x',
  a: '0',
  b: '2',
  levels: '4',
};

const EXAMPLES = ['x^3 + 2x', 'exp(-x^2)', 'sin(x)', '1 / (1 + x)', 'sqrt(1 + x^2)'];

const FORMULAS = [
  {
    name: 'Primera columna R(k, 1): Trapecio con n = 2^(k−1)',
    accent: 'text-indigo-300',
    border: 'border-indigo-500/20 bg-indigo-500/10',
    formulaNode: (
      <MathEq size="text-base">
        <span className="math-var">R</span>
        <span className="math-sub">k,1</span>
        <span className="math-op">=</span>
        <MathFrac num={<span>hₖ</span>} den={<span>2</span>} />
        <span className="math-op-tight">·</span>
        <span>[ f(a) + 2 · ∑ f(a + i·hₖ) + f(b) ]</span>
      </MathEq>
    ),
    note: 'Cada fila k duplica el número de trapecios (n = 1, 2, 4, 8, 16…), reduciendo el paso h a la mitad.',
  },
  {
    name: 'Extrapolación de Richardson R(k, j)',
    accent: 'text-purple-300',
    border: 'border-purple-500/20 bg-purple-500/10',
    formulaNode: (
      <MathEq size="text-lg">
        <span className="math-var">R</span>
        <span className="math-sub">k,j</span>
        <span className="math-op">=</span>
        <MathFrac
          num={
            <>
              <span className="math-num">4</span>
              <span className="math-sup">j−1</span>
              <span className="math-op-tight">·</span>
              <span className="math-var text-cyan-300">R</span>
              <span className="math-sub">k,j−1</span>
              <span className="math-op">−</span>
              <span className="math-var text-indigo-300">R</span>
              <span className="math-sub">k−1,j−1</span>
            </>
          }
          den={
            <>
              <span className="math-num">4</span>
              <span className="math-sup">j−1</span>
              <span className="math-op">−</span>
              <span className="math-num">1</span>
            </>
          }
        />
      </MathEq>
    ),
    note: 'Combina dos estimaciones de la columna anterior para cancelar el término dominante de error y subir a O(h⁴), O(h⁶), O(h⁸)…',
  },
];

/**
 * Calculadora de Integración de Romberg con matriz triangular clicable.
 */
export default function RombergCalculator() {
  const [fExpr, setFExpr] = useState(EXAMPLE.fExpr);
  const [a, setA] = useState(EXAMPLE.a);
  const [b, setB] = useState(EXAMPLE.b);
  const [levels, setLevels] = useState(EXAMPLE.levels);

  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedCell, setSelectedCell] = useState(null); // { k, j }

  const handleReset = () => {
    setFExpr('');
    setA('0');
    setB('2');
    setLevels('4');
    setResult(null);
    setErrorMessage('');
    setSelectedCell(null);
  };

  const handleLoadExample = () => {
    setFExpr(EXAMPLE.fExpr);
    setA(EXAMPLE.a);
    setB(EXAMPLE.b);
    setLevels(EXAMPLE.levels);
    setResult(null);
    setErrorMessage('');
    setSelectedCell(null);
  };

  const handleSolve = () => {
    setErrorMessage('');

    if (String(fExpr).trim() === '') {
      setResult(null);
      setErrorMessage('Escriba la función f(x) que desea integrar.');
      return;
    }

    try {
      const solved = solveRomberg({
        fExpr,
        a: parseField(a),
        b: parseField(b),
        levels: parseField(levels),
      });
      setResult({ fExpr, ...solved });
      setSelectedCell({ k: solved.levels - 1, j: solved.levels - 1 });
    } catch (error) {
      setResult(null);
      setErrorMessage(error.message);
    }
  };

  const activeCell =
    result && selectedCell ? result.rows[selectedCell.k]?.cells[selectedCell.j] ?? null : null;

  const inputs = (
    <section className="card animate-rise p-5 sm:p-6">
      <header className="mb-5 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-purple-400">
          <Layers className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-100">Integración de Romberg</h2>
          <p className="text-sm text-slate-400">
            Regla del trapecio recursiva acelerada con <strong className="text-slate-200">Extrapolación de Richardson</strong>.
          </p>
        </div>
      </header>

      <div className="grid gap-5">
        <ExpressionField
          id="romb-f"
          label="Integrando"
          prefix="f(x) ="
          value={fExpr}
          onChange={setFExpr}
          placeholder="x^3 + 2x"
          examples={EXAMPLES}
        />

        <div className="grid gap-4 sm:grid-cols-2" data-tour="pf-params">
          <NumberField id="romb-a" label="Límite inferior a" value={a} onChange={setA} />
          <NumberField id="romb-b" label="Límite superior b" value={b} onChange={setB} />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Niveles de extrapolación K
          </span>
          <div className="grid grid-cols-5 gap-1.5">
            {['2', '3', '4', '5', '6'].map((lvl) => {
              const active = levels === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevels(lvl)}
                  className={`rounded-xl border py-2 font-mono text-xs font-bold transition active:scale-95 ${
                    active
                      ? 'border-transparent bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  K = {lvl}
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Con K = {levels} se construye una matriz triangular de {levels}×{levels} (hasta n = {2 ** (Number(levels) - 1)} trapecios).
          </p>
        </div>

        <ActionRow
          primaryLabel="Calcular tabla de Romberg"
          onSolve={handleSolve}
          onLoadExample={handleLoadExample}
          onReset={handleReset}
        />
      </div>
    </section>
  );

  const results = (
    <>
      {errorMessage ? <ErrorBanner title="No fue posible aplicar Romberg" message={errorMessage} /> : null}

      {!result && !errorMessage ? (
        <MethodEmptyState
          title="Sin resultados todavía"
          description="Defina f(x), los límites [a, b] y el número de niveles K para construir la matriz triangular de extrapolación de Romberg."
          formulas={FORMULAS}
        />
      ) : null}

      {result ? (
        <>
          <ConvergenceCard
            status="converged"
            title={`Integral por Romberg R(${result.levels}, ${result.levels})`}
            message={`Tras ${result.levels} niveles de extrapolación (hasta n = ${2 ** (result.levels - 1)} trapecios y orden O(h^${2 * result.levels})), la mejor aproximación es I ≈ ${fmt(result.integral)}.`}
            equationNode={
              <MathEq size="text-lg">
                <MathIntegral a={result.a} b={result.b}>
                  <MathPreview expression={result.fExpr} compact />
                </MathIntegral>
              </MathEq>
            }
            rootLabel={`R(${result.levels}, ${result.levels})`}
            rootValue={fmt(result.integral)}
            checkLabel={`Error diagonal (nivel ${result.levels - 1} → ${result.levels}): ${fmtPercent(result.finalError)} %  ·  Error vs referencia: ${fmtPercent(result.referenceError)} %`}
            metrics={[
              { label: 'Niveles K', value: String(result.levels) },
              { label: 'Orden final', value: `O(h^${2 * result.levels})` },
              { label: 'Error estimado', value: `${fmtPercent(result.referenceError)} %` },
            ]}
          />

          {/* Matriz triangular interactiva de Romberg */}
          <section className="card animate-rise overflow-hidden">
            <header className="flex items-center gap-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3.5 sm:px-5">
              <TableProperties className="size-4 shrink-0 text-white" aria-hidden="true" />
              <div>
                <h3 className="text-base font-bold text-white">Matriz Triangular de Romberg R(k, j)</h3>
                <p className="text-xs text-white/80">
                  Haz clic en cualquier celda R(k, j) para ver su extrapolación en fracción 2D
                </p>
              </div>
            </header>

            <div className="flex items-center justify-between gap-2 border-b border-white/5 bg-slate-900/50 px-4 py-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MousePointerClick className="size-3.5 text-purple-400" aria-hidden="true" />
                Haz clic en cualquier celda de la tabla para ver cómo se calculó en notación 2D.
              </span>
              {activeCell ? (
                <button
                  type="button"
                  onClick={() => setSelectedCell(null)}
                  className="text-[11px] font-semibold text-purple-300 hover:text-purple-200"
                >
                  Cerrar paso a paso
                </button>
              ) : null}
            </div>

            <div className="scrollbar-slim overflow-x-auto">
              <table className="w-full border-collapse font-mono text-xs sm:text-sm">
                <thead className="bg-slate-800/95 text-[11px] font-bold tracking-wide text-slate-400 uppercase">
                  <tr>
                    <th className="px-3 py-2.5 text-left font-sans">Nivel k</th>
                    <th className="px-3 py-2.5 text-right font-sans">n = 2^(k−1)</th>
                    {Array.from({ length: result.levels }, (_, j) => (
                      <th key={`col-${j}`} className="px-3 py-2.5 text-right font-sans">
                        j={j + 1} · O(h^{2 * (j + 1)})
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {result.rows.map((row) => (
                    <tr key={row.k} className="tabular odd:bg-white/[0.02]">
                      <th scope="row" className="px-3 py-2 text-left font-sans text-xs font-bold text-slate-400">
                        k = {row.level}
                      </th>
                      <td className="px-3 py-2 text-right text-slate-400">{row.n}</td>
                      {Array.from({ length: result.levels }, (_, j) => {
                        const cell = row.cells[j];
                        if (!cell) {
                          return (
                            <td key={`empty-${row.k}-${j}`} className="px-3 py-2 text-right text-slate-600">
                              —
                            </td>
                          );
                        }
                        const isSelected = selectedCell?.k === row.k && selectedCell?.j === j;
                        const isFinal = row.k === result.levels - 1 && j === result.levels - 1;
                        return (
                          <td
                            key={`cell-${row.k}-${j}`}
                            onClick={() => setSelectedCell({ k: row.k, j })}
                            title={`Ver cálculo de R(${row.k + 1}, ${j + 1})`}
                            className={`cursor-pointer px-3 py-2 text-right transition ${
                              isSelected
                                ? 'bg-purple-500/25 font-bold text-white ring-1 ring-purple-400 ring-inset'
                                : isFinal
                                  ? 'bg-emerald-500/15 font-bold text-emerald-300 hover:bg-emerald-500/25'
                                  : 'text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            {fmt(cell.value)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Desglose en Fracción 2D de la celda R(k, j) seleccionada */}
            {activeCell ? (
              <div className="animate-fade border-t border-purple-500/30 bg-slate-900/90 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="size-4 text-purple-400" aria-hidden="true" />
                    <h4 className="text-sm font-bold text-slate-100">
                      Cálculo de la celda R({activeCell.k + 1}, {activeCell.j + 1}) · Orden {activeCell.orderLabel}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCell(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-slate-200"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>

                {activeCell.j === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5 text-slate-100">
                    <p className="text-xs text-slate-300">
                      Esta celda pertenece a la primera columna (<strong className="text-indigo-300">j = 1</strong>): se
                      obtiene aplicando la <strong className="text-white">Regla del Trapecio Compuesta</strong> con{' '}
                      <span className="font-mono text-cyan-300">n = {activeCell.n}</span> subintervalos y paso{' '}
                      <span className="font-mono text-cyan-300">h = {fmt(activeCell.h)}</span>:
                    </p>
                    <div className="mt-2">
                      <MathEq size="text-base">
                        <span className="math-var text-indigo-300">R</span>
                        <span className="math-sub">{activeCell.k + 1},1</span>
                        <span className="math-op">=</span>
                        <span className="math-num font-bold text-emerald-300">{fmt(activeCell.value)}</span>
                      </MathEq>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5 text-slate-100">
                    <p className="mb-2 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                      Extrapolación de Richardson combinando R({activeCell.k + 1}, {activeCell.j}) y R({activeCell.k}, {activeCell.j})
                    </p>
                    <div className="scrollbar-slim flex flex-wrap items-center justify-between gap-3 overflow-x-auto py-1">
                      <MathEq size="text-base">
                        <span className="math-var text-purple-300">R</span>
                        <span className="math-sub">
                          {activeCell.k + 1},{activeCell.j + 1}
                        </span>
                        <span className="math-op">=</span>
                        <MathFrac
                          num={
                            <>
                              <span className="math-num">{activeCell.factor}</span>
                              <span className="math-op-tight">·</span>
                              <span className="math-num text-cyan-300">({fmt(activeCell.moreAccurate)})</span>
                              <span className="math-op">−</span>
                              <span className="math-num text-indigo-300">({fmt(activeCell.lessAccurate)})</span>
                            </>
                          }
                          den={<span className="math-num">{activeCell.factor - 1}</span>}
                        />
                      </MathEq>

                      <MathEq size="text-lg">
                        <span className="math-op">=</span>
                        <span className="math-num font-bold text-emerald-300">{fmt(activeCell.value)}</span>
                      </MathEq>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </section>
        </>
      ) : null}
    </>
  );

  return <CalculatorLayout inputs={inputs} results={results} />;
}

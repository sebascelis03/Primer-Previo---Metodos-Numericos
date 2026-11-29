import { useState } from 'react';
import { BookOpen, Spline, TableProperties } from 'lucide-react';
import CalculatorLayout from '../previo2/CalculatorLayout.jsx';
import { ActionRow, ExpressionField, NumberField } from '../previo2/FormControls.jsx';
import { ConvergenceCard, ErrorBanner, MethodEmptyState } from '../previo2/ResultCards.jsx';
import MathPreview from '../previo2/MathPreview.jsx';
import { MathEq, MathFrac, MathIntegral } from '../MathFormula2D.jsx';
import { fmt, fmtPercent, parseField } from '../previo2/format.js';
import { solveSimpson } from '../../utils/calculusMethods.js';

const EXAMPLE = {
  fExpr: 'x^3 + 2x',
  a: '0',
  b: '2',
  n: '4',
  rule: '1/3',
};

const EXAMPLES = ['x^3 + 2x', 'exp(-x^2)', 'sin(x)', '1 / (1 + x^2)', 'ln(x + 2)'];

const FORMULAS = [
  {
    name: 'Regla de Simpson 1/3 Compuesta (n par · O(h⁴))',
    accent: 'text-cyan-300',
    border: 'border-cyan-500/20 bg-cyan-500/10',
    formulaNode: (
      <MathEq size="text-lg">
        <span className="math-var">I</span>
        <span className="math-op">≈</span>
        <MathFrac num={<span className="math-var">h</span>} den={<span className="math-num">3</span>} />
        <span className="math-op-tight">·</span>
        <span>[ f(x₀) + 4 · ∑ f(xᵢ impares) + 2 · ∑ f(xᵢ pares) + f(xₙ) ]</span>
      </MathEq>
    ),
    note: 'Ajusta parábolas de grado 2 cada dos subintervalos. Exige que n sea un número par (n = 2, 4, 6…).',
  },
  {
    name: 'Regla de Simpson 3/8 Compuesta (n múltiplo de 3 · O(h⁴))',
    accent: 'text-purple-300',
    border: 'border-purple-500/20 bg-purple-500/10',
    formulaNode: (
      <MathEq size="text-lg">
        <span className="math-var">I</span>
        <span className="math-op">≈</span>
        <MathFrac num={<span>3h</span>} den={<span className="math-num">8</span>} />
        <span className="math-op-tight">·</span>
        <span>[ f(x₀) + 3 · ∑ f(xᵢ no múlt. 3) + 2 · ∑ f(xᵢ múlt. 3) + f(xₙ) ]</span>
      </MathEq>
    ),
    note: 'Ajusta polinomios cúbicos cada tres subintervalos. Exige que n sea múltiplo de 3 (n = 3, 6, 9…).',
  },
];

/**
 * Calculadora del Método de Simpson (Regla 1/3 y Regla 3/8).
 */
export default function SimpsonCalculator() {
  const [fExpr, setFExpr] = useState(EXAMPLE.fExpr);
  const [a, setA] = useState(EXAMPLE.a);
  const [b, setB] = useState(EXAMPLE.b);
  const [n, setN] = useState(EXAMPLE.n);
  const [rule, setRule] = useState(EXAMPLE.rule);

  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleRuleChange = (nextRule) => {
    setRule(nextRule);
    const currentN = parseField(n);
    if (nextRule === '1/3' && (!Number.isInteger(currentN) || currentN % 2 !== 0)) {
      setN('4');
    } else if (nextRule === '3/8' && (!Number.isInteger(currentN) || currentN % 3 !== 0)) {
      setN('3');
    }
    setResult(null);
    setErrorMessage('');
  };

  const handleReset = () => {
    setFExpr('');
    setA('0');
    setB('2');
    setN(rule === '1/3' ? '4' : '3');
    setResult(null);
    setErrorMessage('');
  };

  const handleLoadExample = () => {
    setFExpr(EXAMPLE.fExpr);
    setA(EXAMPLE.a);
    setB(EXAMPLE.b);
    setN(rule === '1/3' ? '4' : '6');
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
      const solved = solveSimpson({
        fExpr,
        a: parseField(a),
        b: parseField(b),
        n: parseField(n),
        rule,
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
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
          <Spline className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-100">Método de Simpson</h2>
          <p className="text-sm text-slate-400">
            Integración parabólica (<span className="font-mono text-slate-300">Simpson 1/3</span>) y cúbica (
            <span className="font-mono text-slate-300">Simpson 3/8</span>).
          </p>
        </div>
      </header>

      <div className="grid gap-5">
        {/* Selector de variante 1/3 vs 3/8 */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Variante de Simpson
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: '1/3', label: 'Simpson 1/3', sub: 'n par (2, 4, 6…)' },
              { id: '3/8', label: 'Simpson 3/8', sub: 'n múltiplo de 3 (3, 6, 9…)' },
            ].map((option) => {
              const active = rule === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleRuleChange(option.id)}
                  className={`rounded-xl border px-3 py-2 text-left transition active:scale-95 ${
                    active
                      ? 'border-transparent bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow shadow-indigo-500/20'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <span className="block text-xs font-bold">{option.label}</span>
                  <span className={`block text-[10px] ${active ? 'text-white/80' : 'text-slate-500'}`}>
                    {option.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <ExpressionField
          id="simp-f"
          label="Integrando"
          prefix="f(x) ="
          value={fExpr}
          onChange={setFExpr}
          placeholder="x^3 + 2x"
          examples={EXAMPLES}
        />

        <div className="grid gap-4 sm:grid-cols-3" data-tour="pf-params">
          <NumberField id="simp-a" label="Límite inferior a" value={a} onChange={setA} />
          <NumberField id="simp-b" label="Límite superior b" value={b} onChange={setB} />
          <div>
            <NumberField
              id="simp-n"
              label="Subintervalos n"
              value={n}
              onChange={setN}
              integer
            />
            <div className="mt-1.5 flex flex-wrap gap-1">
              {(rule === '1/3' ? ['2', '4', '6', '8'] : ['3', '6', '9', '12']).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setN(preset)}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold transition ${
                    n === preset
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  n={preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ActionRow
          primaryLabel={`Calcular por Simpson ${rule}`}
          onSolve={handleSolve}
          onLoadExample={handleLoadExample}
          onReset={handleReset}
        />
      </div>
    </section>
  );

  const results = (
    <>
      {errorMessage ? <ErrorBanner title="No fue posible aplicar Simpson" message={errorMessage} /> : null}

      {!result && !errorMessage ? (
        <MethodEmptyState
          title="Sin resultados todavía"
          description="Elija Simpson 1/3 o 3/8, defina f(x), los límites [a, b] y el número de subintervalos n para ver el desarrollo en fracción 2D."
          formulas={FORMULAS}
        />
      ) : null}

      {result ? (
        <>
          <ConvergenceCard
            status="converged"
            title={`Integral aproximada por Simpson ${result.rule} (n = ${result.n})`}
            message={`Con paso h = ${fmt(result.h)} y ${result.n} subintervalos, la regla de Simpson ${result.rule} entrega I ≈ ${fmt(result.integral)}.`}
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
              { label: 'Regla', value: `Simpson ${result.rule}` },
              { label: 'Paso h', value: fmt(result.h) },
              { label: 'Error estimado', value: `${fmtPercent(result.referenceError)} %` },
            ]}
          />

          {/* Desarrollo paso a paso en Fracción 2D */}
          <section className="card animate-rise p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <BookOpen className="size-4 text-cyan-400" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-100">
                Desarrollo paso a paso en Fracción 2D · Simpson {result.rule}
              </h3>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5 text-slate-100">
              <div className="scrollbar-slim flex flex-wrap items-center justify-between gap-3 overflow-x-auto py-1">
                <MathEq size="text-base">
                  <span className="math-var text-cyan-300">I</span>
                  <span className="math-op">≈</span>
                  <MathFrac
                    num={
                      <span>
                        {result.factorNum === 1 ? '' : `${result.factorNum} · `}
                        {fmt(result.h)}
                      </span>
                    }
                    den={<span>{result.factorDen}</span>}
                  />
                  <span className="math-op-tight">·</span>
                  <span>
                    [ {fmt(result.fa)} + {result.rule === '1/3' ? '4' : '3'}·({fmt(result.sumOdd)}) + 2·(
                    {fmt(result.sumEven)}) + ({fmt(result.fb)}) ]
                  </span>
                </MathEq>

                <MathEq size="text-lg">
                  <span className="math-op">=</span>
                  <span className="math-num font-bold text-emerald-300">{fmt(result.integral)}</span>
                </MathEq>
              </div>
            </div>
          </section>

          {/* Tabla de nodos y pesos */}
          <section className="card animate-rise overflow-hidden">
            <header className="flex items-center gap-2.5 bg-gradient-to-r from-cyan-600 to-cyan-500 px-4 py-3.5 sm:px-5">
              <TableProperties className="size-4 shrink-0 text-white" aria-hidden="true" />
              <div>
                <h3 className="text-base font-bold text-white">Tabla de nodos y pesos de Simpson {result.rule}</h3>
                <p className="text-xs text-white/80">
                  {result.rule === '1/3'
                    ? 'Patrón de pesos: 1, 4, 2, 4, …, 4, 1'
                    : 'Patrón de pesos: 1, 3, 3, 2, 3, 3, …, 1'}
                </p>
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
                            node.weight === 1
                              ? 'bg-slate-500/20 text-slate-300'
                              : node.weight === 4 || node.weight === 3
                                ? 'bg-cyan-500/20 text-cyan-300'
                                : 'bg-indigo-500/20 text-indigo-300'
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

import { useMemo, useState } from 'react';
import { BookOpen, Dna, MousePointerClick, Sigma, Superscript, X } from 'lucide-react';
import CalculatorLayout from './CalculatorLayout.jsx';
import { ActionRow, NumberField, StopCriteriaFields } from './FormControls.jsx';
import { ConvergenceCard, ErrorBanner, MethodEmptyState } from './ResultCards.jsx';
import MathPreview from './MathPreview.jsx';
import { MathAbs, MathEq, MathFrac, MathRadical } from '../MathFormula2D.jsx';
import { errorTone, fmt, fmtPercent, fmtResidual, parseField } from './format.js';
import { formatPolynomial, solveBairstow } from '../../utils/nonlinearMethods.js';

/** Grados de polinomio ofrecidos por el selector. */
const DEGREES = [2, 3, 4, 5];

/** Potencias en superíndice para las insignias de cada coeficiente. */
const SUPERSCRIPTS = ['⁰', '¹', '²', '³', '⁴', '⁵'];

/**
 * Ejemplo clásico de Chapra: P(x) = x⁴ − 3.5x³ + 2.75x² + 2.125x − 3.875,
 * con dos raíces reales y un par complejo conjugado.
 */
const EXAMPLE = {
  degree: 4,
  coefficients: ['1', '-3.5', '2.75', '2.125', '-3.875'],
  r0: '0',
  s0: '0',
  tolerance: '0.001',
  maxIterations: '50',
};

const FORMULAS = [
  {
    name: 'Factor cuadrático buscado',
    accent: 'text-indigo-300',
    border: 'border-indigo-500/20 bg-indigo-500/10',
    formulaNode: (
      <MathEq size="text-lg">
        <span className="math-var">x</span>
        <span className="math-sup">2</span>
        <span className="math-op">−</span>
        <span className="math-var text-indigo-300">r</span>
        <span className="math-op-tight">·</span>
        <span className="math-var">x</span>
        <span className="math-op">−</span>
        <span className="math-var text-cyan-300">s</span>
        <span className="ml-3 font-sans text-xs text-slate-400">divide exactamente a P(x)</span>
      </MathEq>
    ),
    note: 'Bairstow busca los valores de r y s que anulan el resto de la división, de modo que el trinomio sea un factor del polinomio.',
  },
  {
    name: 'Sistema 2×2 y Regla de Cramer',
    accent: 'text-cyan-300',
    border: 'border-cyan-500/20 bg-cyan-500/10',
    formulaNode: (
      <div className="flex flex-wrap items-center gap-4">
        <MathEq size="text-base">
          <span>Δ</span>
          <span className="math-var">r</span>
          <span className="math-op">=</span>
          <MathFrac
            num={
              <>
                <span className="math-op-tight">−</span>
                <span className="math-var">b</span>
                <span className="math-sub">1</span>
                <span className="math-var">c</span>
                <span className="math-sub">2</span>
                <span className="math-op">+</span>
                <span className="math-var">b</span>
                <span className="math-sub">0</span>
                <span className="math-var">c</span>
                <span className="math-sub">3</span>
              </>
            }
            den={
              <>
                <span className="math-var">c</span>
                <span className="math-sub">2</span>
                <span className="math-sup">2</span>
                <span className="math-op">−</span>
                <span className="math-var">c</span>
                <span className="math-sub">1</span>
                <span className="math-var">c</span>
                <span className="math-sub">3</span>
              </>
            }
          />
        </MathEq>
        <MathEq size="text-base">
          <span>Δ</span>
          <span className="math-var">s</span>
          <span className="math-op">=</span>
          <MathFrac
            num={
              <>
                <span className="math-op-tight">−</span>
                <span className="math-var">b</span>
                <span className="math-sub">0</span>
                <span className="math-var">c</span>
                <span className="math-sub">2</span>
                <span className="math-op">+</span>
                <span className="math-var">b</span>
                <span className="math-sub">1</span>
                <span className="math-var">c</span>
                <span className="math-sub">1</span>
              </>
            }
            den={
              <>
                <span className="math-var">c</span>
                <span className="math-sub">2</span>
                <span className="math-sup">2</span>
                <span className="math-op">−</span>
                <span className="math-var">c</span>
                <span className="math-sub">1</span>
                <span className="math-var">c</span>
                <span className="math-sub">3</span>
              </>
            }
          />
        </MathEq>
      </div>
    ),
    note: 'Los arreglos b y c salen de una doble división sintética. Resolver el sistema entrega las correcciones Δr y Δs de cada iteración.',
  },
  {
    name: 'Raíces del trinomio cuadrático',
    accent: 'text-purple-300',
    border: 'border-purple-500/20 bg-purple-500/10',
    formulaNode: (
      <div className="flex flex-wrap items-center gap-4">
        <MathEq size="text-lg">
          <span className="math-var">x</span>
          <span className="math-op">=</span>
          <MathFrac
            num={
              <>
                <span className="math-var">r</span>
                <span className="math-op">±</span>
                <MathRadical>
                  <span className="math-var">r</span>
                  <span className="math-sup">2</span>
                  <span className="math-op">+</span>
                  <span className="math-num">4</span>
                  <span className="math-var">s</span>
                </MathRadical>
              </>
            }
            den={<span className="math-num">2</span>}
          />
        </MathEq>
      </div>
    ),
    note: 'Si Dq = r² + 4s ≥ 0 las dos raíces son reales; si Dq < 0 forman un par complejo conjugado.',
  },
];

const STOP_CRITERIA_NODE = (
  <div className="flex flex-wrap items-center gap-4">
    <MathEq size="text-base">
      <span className="math-var text-amber-300">ε</span>
      <span className="math-sub">r</span>
      <span className="math-op">=</span>
      <MathAbs>
        <MathFrac num={<span>Δr</span>} den={<span className="math-var">r</span>} />
      </MathAbs>
      <span className="math-op">×</span>
      <span className="math-num">100 %</span>
      <span className="math-op">≤</span>
      <span className="math-num text-emerald-300">tol</span>
    </MathEq>
    <MathEq size="text-base">
      <span className="math-var text-amber-300">ε</span>
      <span className="math-sub">s</span>
      <span className="math-op">=</span>
      <MathAbs>
        <MathFrac num={<span>Δs</span>} den={<span className="math-var">s</span>} />
      </MathAbs>
      <span className="math-op">×</span>
      <span className="math-num">100 %</span>
      <span className="math-op">≤</span>
      <span className="math-num text-emerald-300">tol</span>
    </MathEq>
  </div>
);

/**
 * Construye una expresión compatible con `MathPreview` a partir de los
 * coeficientes del polinomio en orden descendente.
 */
function polynomialToExpr(coefficients) {
  const degree = coefficients.length - 1;
  const terms = [];

  coefficients.forEach((coef, idx) => {
    if (!Number.isFinite(coef) || coef === 0) return;
    const power = degree - idx;
    const abs = Math.abs(coef);
    const sign = coef < 0 ? '-' : '+';
    let term = '';

    if (power === 0) term = `${abs}`;
    else if (power === 1) term = abs === 1 ? 'x' : `${abs}x`;
    else term = abs === 1 ? `x^${power}` : `${abs}x^${power}`;

    if (terms.length === 0) {
      terms.push(coef < 0 ? `-${term}` : term);
    } else {
      terms.push(`${sign} ${term}`);
    }
  });

  return terms.length === 0 ? '0' : terms.join(' ');
}

/**
 * Expresión de un factor extraído lista para `MathPreview`.
 */
function factorToExpr(factor) {
  if (factor.kind === 'zero') return factor.degree > 1 ? `x^${factor.degree}` : 'x';
  if (factor.kind === 'linear') {
    const sign = factor.r < 0 ? '+' : '-';
    return `x ${sign} ${Math.abs(factor.r).toFixed(6)}`;
  }
  const rSign = factor.r < 0 ? '+' : '-';
  const sSign = factor.s < 0 ? '+' : '-';
  return `x^2 ${rSign} ${Math.abs(factor.r).toFixed(6)}x ${sSign} ${Math.abs(factor.s).toFixed(6)}`;
}

/** Subtítulo que describe el tipo de factor en el encabezado de su tarjeta. */
const FACTOR_KIND_LABEL = {
  zero: ' · raíces nulas',
  linear: ' · lineal',
  quadratic: ' · cuadrático',
};

function resizeCoefficients(current, degree) {
  const size = degree + 1;
  if (current.length === size) return current;
  if (current.length > size) return current.slice(current.length - size);
  return [...new Array(size - current.length).fill(''), ...current];
}

/**
 * Calculadora del método de Bairstow: extrae factores cuadráticos de un
 * polinomio de coeficientes reales y entrega todas sus raíces, reales y
 * complejas.
 */
export default function BairstowCalculator() {
  const [degree, setDegree] = useState(EXAMPLE.degree);
  const [coefficients, setCoefficients] = useState(EXAMPLE.coefficients);
  const [r0, setR0] = useState(EXAMPLE.r0);
  const [s0, setS0] = useState(EXAMPLE.s0);
  const [tolerance, setTolerance] = useState(EXAMPLE.tolerance);
  const [maxIterations, setMaxIterations] = useState(EXAMPLE.maxIterations);

  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedStep, setSelectedStep] = useState(null);

  /** Vista previa 2D del polinomio, recalculada al editar cualquier coeficiente. */
  const previewExpr = useMemo(() => {
    const values = coefficients.map((raw) => (String(raw).trim() === '' ? 0 : parseField(raw)));
    if (values.some((value) => !Number.isFinite(value))) return null;
    return polynomialToExpr(values);
  }, [coefficients]);

  const handleDegreeChange = (next) => {
    setDegree(next);
    setCoefficients((previous) => resizeCoefficients(previous, next));
    setResult(null);
    setErrorMessage('');
    setSelectedStep(null);
  };

  const handleCoefficientChange = (index, value) => {
    setCoefficients((previous) => previous.map((cell, i) => (i === index ? value : cell)));
  };

  const handleReset = () => {
    setDegree(EXAMPLE.degree);
    setCoefficients(new Array(EXAMPLE.degree + 1).fill(''));
    setR0('0');
    setS0('0');
    setTolerance('0.001');
    setMaxIterations('50');
    setResult(null);
    setErrorMessage('');
    setSelectedStep(null);
  };

  const handleLoadExample = () => {
    setDegree(EXAMPLE.degree);
    setCoefficients(EXAMPLE.coefficients);
    setR0(EXAMPLE.r0);
    setS0(EXAMPLE.s0);
    setTolerance(EXAMPLE.tolerance);
    setMaxIterations(EXAMPLE.maxIterations);
    setResult(null);
    setErrorMessage('');
    setSelectedStep(null);
  };

  const handleSolve = () => {
    setErrorMessage('');

    const values = coefficients.map((raw) => (String(raw).trim() === '' ? 0 : parseField(raw)));

    if (values.some((value) => !Number.isFinite(value))) {
      setResult(null);
      setErrorMessage('Hay coeficientes con valores no numéricos. Corrija los campos resaltados en rojo.');
      return;
    }
    if (values[0] === 0) {
      setResult(null);
      setErrorMessage(
        `El coeficiente principal a${degree} no puede ser cero: el polinomio dejaría de ser de grado ${degree}. ` +
          'Escriba otro valor o reduzca el grado.'
      );
      return;
    }

    const startR = parseField(r0);
    const startS = parseField(s0);

    if (!Number.isFinite(startR) || !Number.isFinite(startS)) {
      setResult(null);
      setErrorMessage('Los valores iniciales r₀ y s₀ deben ser números reales válidos.');
      return;
    }

    try {
      setSelectedStep(null);
      setResult({
        tolerance: parseField(tolerance),
        polynomial: formatPolynomial(values),
        polynomialExpr: polynomialToExpr(values),
        ...solveBairstow({
          coefficients: values,
          r0: startR,
          s0: startS,
          tol: parseField(tolerance),
          maxIter: parseField(maxIterations),
        }),
      });
    } catch (error) {
      setResult(null);
      setErrorMessage(error.message);
    }
  };

  const inputs = (
    <section className="card animate-rise p-5 sm:p-6">
      <header className="mb-5 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-purple-400">
          <Dna className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-100">Método de Bairstow</h2>
          <p className="text-sm text-slate-400">
            Extrae factores <span className="font-mono font-semibold text-slate-300">x² − rx − s</span> para hallar todas
            las raíces del polinomio, reales y complejas.
          </p>
        </div>
      </header>

      {/* ---------------- Grado del polinomio ---------------- */}
      <div className="mb-5" data-tour="bw-degree">
        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-400 uppercase">
          Grado del polinomio
        </span>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Grado del polinomio">
          {DEGREES.map((option) => {
            const isActive = option === degree;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleDegreeChange(option)}
                className={`rounded-xl border py-2.5 font-mono text-sm font-bold transition active:scale-95 ${
                  isActive
                    ? 'border-transparent bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                }`}
              >
                n = {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------------- Coeficientes ---------------- */}
      <div className="mb-5" data-tour="bw-coeffs">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">Coeficientes</span>
          <span className="font-mono text-xs text-slate-500">aₙ … a₀</span>
        </div>

        <div className="grid gap-2 rounded-2xl border border-white/10 bg-slate-900/40 p-3 sm:p-4">
          {coefficients.map((value, index) => {
            const power = degree - index;
            const raw = String(value).trim();
            const isValid = raw === '' || Number.isFinite(parseField(raw));

            return (
              <div key={`coefficient-${power}`} className="flex items-center gap-2.5">
                <span className="grid w-14 shrink-0 place-items-center rounded-lg border border-indigo-500/25 bg-indigo-500/10 py-1.5 font-mono text-xs font-bold text-indigo-300">
                  x{SUPERSCRIPTS[power]}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  spellCheck="false"
                  value={value}
                  placeholder="0"
                  aria-label={`Coeficiente de x elevado a ${power}`}
                  onChange={(event) => handleCoefficientChange(index, event.target.value)}
                  className={`field-input text-right ${isValid ? '' : 'matrix-cell-invalid'}`}
                />
              </div>
            );
          })}
        </div>

        {/* Vista previa 2D en tiempo real del polinomio escrito. */}
        <div className="mt-2.5 rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5">
          <p className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
            <Sigma className="size-3.5 text-indigo-400" aria-hidden="true" />
            Polinomio en notación 2D
          </p>
          <div className="scrollbar-slim overflow-x-auto text-slate-100">
            {previewExpr === null ? (
              <span className="text-xs text-rose-300">Revise los coeficientes: hay valores no numéricos.</span>
            ) : (
              <MathPreview expression={previewExpr} prefix="P(x) =" />
            )}
          </div>
        </div>
      </div>

      {/* ---------------- Valores iniciales y corte ---------------- */}
      <div className="mb-5 grid gap-4 sm:grid-cols-2" data-tour="bw-initial">
        <NumberField id="bw-r0" label="Valor inicial r₀" value={r0} onChange={setR0} hint="Aproximación inicial de r." />
        <NumberField id="bw-s0" label="Valor inicial s₀" value={s0} onChange={setS0} hint="Aproximación inicial de s." />
      </div>

      <div className="mb-5">
        <StopCriteriaFields
          idPrefix="bw"
          tolerance={tolerance}
          maxIterations={maxIterations}
          onToleranceChange={setTolerance}
          onMaxIterationsChange={setMaxIterations}
        />
      </div>

      <ActionRow
        primaryLabel="Calcular raíces"
        onSolve={handleSolve}
        onLoadExample={handleLoadExample}
        onReset={handleReset}
      />
    </section>
  );

  const results = (
    <>
      {errorMessage ? <ErrorBanner title="No fue posible aplicar Bairstow" message={errorMessage} /> : null}

      {!result && !errorMessage ? (
        <MethodEmptyState
          title="Sin resultados todavía"
          description="Elija el grado, escriba los coeficientes del polinomio y defina r₀ y s₀ para obtener todas las raíces, incluidas las complejas."
          formulas={FORMULAS}
          stopCriteria={{
            title: 'Criterio de parada y deflación',
            formulaNode: STOP_CRITERIA_NODE,
            note: 'Cuando ambos errores cumplen la tolerancia el factor queda hallado; el polinomio se deflaciona con el cociente de la división y el proceso se repite hasta quedar en grado 2 o 1, que se resuelven de forma directa.',
          }}
        />
      ) : null}

      {result ? (
        <>
          <ConvergenceCard
            status={result.status}
            title="Raíces del polinomio"
            message={result.message}
            equationNode={<MathPreview expression={result.polynomialExpr} prefix="P(x) =" />}
            metrics={[
              { label: 'Grado', value: String(result.degree) },
              { label: 'Raíces halladas', value: String(result.allRoots.length) },
              { label: 'Tolerancia', value: `${result.tolerance} %` },
            ]}
          />

          {/* ---------------- Raíces encontradas ---------------- */}
          <section className="card animate-rise overflow-hidden">
            <header className="flex items-center gap-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-3.5 sm:px-5">
              <Superscript className="size-4 shrink-0 text-white" aria-hidden="true" />
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-white">Raíces encontradas</h3>
                <p className="truncate font-mono text-xs text-white/80">P(x) = {result.polynomial}</p>
              </div>
            </header>

            <div className="grid gap-2.5 p-4 sm:grid-cols-2 sm:p-5">
              {result.allRoots.map((root) => (
                <div
                  key={root.index}
                  className={`rounded-xl border px-3.5 py-3 ${
                    root.isComplex
                      ? 'border-purple-500/30 bg-purple-500/10 text-purple-300'
                      : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold">x{SUPERSCRIPTS[root.index] ? `_${root.index}` : root.index}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase">
                      {root.isComplex ? 'Compleja' : 'Real'}
                    </span>
                  </div>
                  <p className="font-mono text-sm font-bold break-all tabular">
                    x<sub>{root.index}</sub> = {root.label}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    |P(x<sub>{root.index}</sub>)| = {fmtResidual(root.residual)}
                  </p>
                </div>
              ))}
            </div>

            <footer className="border-t border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-slate-500 sm:px-5">
              |P(xᵢ)| es la comprobación independiente de cada raíz: cuanto más cerca de cero, mejor la aproximación.
            </footer>
          </section>

          {/* ---------------- Factores cuadráticos ---------------- */}
          {result.factors.map((factor) => (
            <section key={factor.factorIndex} className="card animate-rise overflow-hidden">
              <header className="flex flex-wrap items-center gap-2.5 border-b border-white/10 bg-white/5 px-4 py-3.5 sm:px-5">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-100">
                    Factor {factor.factorIndex}
                    {FACTOR_KIND_LABEL[factor.kind] ?? ''}
                  </h3>
                  <div className="scrollbar-slim overflow-x-auto text-slate-200">
                    <MathPreview expression={factorToExpr(factor)} compact />
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    factor.direct
                      ? 'bg-slate-500/20 text-slate-300'
                      : factor.converged
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-200'
                  }`}
                >
                  {factor.direct ? 'Directo' : factor.converged ? 'Convergió' : 'Sin converger'}
                </span>
              </header>

              {factor.kind === 'quadratic' ? (
                <div className="grid grid-cols-3 divide-x divide-white/10 border-b border-white/10 bg-white/[0.02]">
                  <div className="px-3 py-2.5 text-center">
                    <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">r</p>
                    <p className="font-mono text-sm font-bold text-slate-100 tabular">{fmt(factor.r)}</p>
                  </div>
                  <div className="px-3 py-2.5 text-center">
                    <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">s</p>
                    <p className="font-mono text-sm font-bold text-slate-100 tabular">{fmt(factor.s)}</p>
                  </div>
                  <div className="px-3 py-2.5 text-center">
                    <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Dq = r² + 4s</p>
                    <p
                      className={`font-mono text-sm font-bold tabular ${
                        factor.discriminant < 0 ? 'text-purple-300' : 'text-cyan-300'
                      }`}
                    >
                      {fmt(factor.discriminant)}
                    </p>
                  </div>
                </div>
              ) : null}

              {/* Raíces aportadas por este factor con su fórmula cuadrática 2D */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
                <div className="flex flex-wrap gap-2">
                  {factor.roots.map((root, index) => (
                    <span
                      key={`${factor.factorIndex}-root-${index}`}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-xs ${
                        root.isComplex
                          ? 'border-purple-500/30 bg-purple-500/10 text-purple-300'
                          : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
                      }`}
                    >
                      {root.imag === 0
                        ? root.real.toFixed(6)
                        : `${root.real.toFixed(6)} ${root.imag > 0 ? '+' : '−'} ${Math.abs(root.imag).toFixed(6)} i`}
                    </span>
                  ))}
                </div>

                {factor.kind === 'quadratic' ? (
                  <div className="scrollbar-slim overflow-x-auto text-slate-300">
                    <MathEq size="text-sm">
                      <span className="math-var">x</span>
                      <span className="math-op">=</span>
                      <MathFrac
                        num={
                          <>
                            <span className="math-num">{fmt(factor.r)}</span>
                            <span className="math-op">±</span>
                            <MathRadical>
                              <span className="math-num">{fmt(factor.discriminant)}</span>
                            </MathRadical>
                          </>
                        }
                        den={<span className="math-num">2</span>}
                      />
                    </MathEq>
                  </div>
                ) : null}
              </div>

              {factor.iterationsHistory.length > 0 ? (
                <>
                  <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-slate-900/50 px-4 py-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <MousePointerClick className="size-3.5 text-purple-400" aria-hidden="true" />
                      Haz clic en cualquier iteración <strong className="text-slate-200">k</strong> para ver la doble división sintética y las fracciones de Cramer en 2D.
                    </span>
                    {selectedStep?.factorIndex === factor.factorIndex ? (
                      <button
                        type="button"
                        onClick={() => setSelectedStep(null)}
                        className="text-[11px] font-semibold text-purple-300 hover:text-purple-200"
                      >
                        Cerrar paso a paso
                      </button>
                    ) : null}
                  </div>

                  <div className="scrollbar-slim max-h-[20rem] overflow-auto border-t border-white/5">
                    <table className="w-full border-collapse font-mono text-xs sm:text-sm">
                      <thead className="sticky top-0 z-10 bg-slate-800/95 backdrop-blur">
                        <tr className="text-[11px] font-bold tracking-wide text-slate-400 uppercase">
                          <th scope="col" className="px-3 py-2.5 text-left font-sans">k</th>
                          <th scope="col" className="px-3 py-2.5 text-right font-sans">r</th>
                          <th scope="col" className="px-3 py-2.5 text-right font-sans">s</th>
                          <th scope="col" className="px-3 py-2.5 text-right font-sans">Δr</th>
                          <th scope="col" className="px-3 py-2.5 text-right font-sans">Δs</th>
                          <th scope="col" className="px-3 py-2.5 text-right font-sans">εr (%)</th>
                          <th scope="col" className="px-3 py-2.5 text-right font-sans">εs (%)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {factor.iterationsHistory.map((row) => {
                          const isSelected =
                            selectedStep?.factorIndex === factor.factorIndex && selectedStep?.k === row.k;
                          return (
                            <tr
                              key={row.k}
                              onClick={() =>
                                setSelectedStep((prev) =>
                                  prev?.factorIndex === factor.factorIndex && prev?.k === row.k
                                    ? null
                                    : { factorIndex: factor.factorIndex, k: row.k }
                                )
                              }
                              title={`Ver doble división sintética y sistema 2×2 de k = ${row.k}`}
                              className={`cursor-pointer tabular transition-colors ${
                                isSelected
                                  ? 'border-l-2 border-purple-400 bg-purple-500/20 font-semibold'
                                  : row.isConverged
                                    ? 'animate-converge border-l-2 border-emerald-400 bg-emerald-500/10 font-semibold hover:bg-emerald-500/15'
                                    : row.singular
                                      ? 'border-l-2 border-amber-400 bg-amber-500/10'
                                      : 'odd:bg-white/[0.02] even:bg-transparent hover:bg-white/10'
                              }`}
                            >
                              <th scope="row" className="px-3 py-2 text-left font-sans text-xs font-bold text-slate-400">
                                {row.k}
                              </th>
                              <td className="px-3 py-2 text-right text-slate-200">{fmt(row.r)}</td>
                              <td className="px-3 py-2 text-right text-slate-200">{fmt(row.s)}</td>
                              <td className="px-3 py-2 text-right text-slate-400">{fmt(row.dr)}</td>
                              <td className="px-3 py-2 text-right text-slate-400">{fmt(row.ds)}</td>
                              <td className={`px-3 py-2 text-right ${errorTone(row.errorR, result.tolerance)}`}>
                                {fmtPercent(row.errorR)}
                              </td>
                              <td className={`px-3 py-2 text-right ${errorTone(row.errorS, result.tolerance)}`}>
                                {fmtPercent(row.errorS)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {selectedStep?.factorIndex === factor.factorIndex ? (
                    (() => {
                      const row = factor.iterationsHistory.find((item) => item.k === selectedStep.k);
                      if (!row) return null;
                      return (
                        <div className="animate-fade border-t border-purple-500/30 bg-slate-900/90 p-4 sm:p-5">
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <BookOpen className="size-4 text-purple-400" aria-hidden="true" />
                              <h4 className="text-sm font-bold text-slate-100">
                                Desarrollo paso a paso · Factor {factor.factorIndex} · Iteración k = {row.k}
                              </h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedStep(null)}
                              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-slate-200"
                            >
                              <X className="size-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="grid gap-2.5 text-slate-100">
                            <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5 font-mono text-xs">
                              <p className="font-sans text-[11px] font-semibold text-slate-400 uppercase">
                                1. Doble división sintética con r = {fmt(row.rPrev)} , s = {fmt(row.sPrev)}
                              </p>
                              <p className="mt-1.5 text-slate-300">
                                Coeficientes <strong className="text-indigo-300">b</strong> (bₙ … b₀): [{row.bDesc.map((v) => fmt(v)).join(' , ')}]
                              </p>
                              <p className="mt-1 text-slate-300">
                                Coeficientes <strong className="text-cyan-300">c</strong> (cₙ … c₁): [{row.cDesc.slice(0, -1).map((v) => fmt(v)).join(' , ')}]
                              </p>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                              <p className="mb-2 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                                2. Sistema 2×2 y Fracciones de Cramer para Δr y Δs
                              </p>
                              <p className="font-mono text-xs text-slate-300">
                                Determinante D = c₂² − c₁·c₃ = ({fmt(row.c2)})² − ({fmt(row.c1)})·({fmt(row.c3)}) ={' '}
                                <span className="font-bold text-purple-300">{fmt(row.determinant)}</span>
                              </p>

                              <div className="scrollbar-slim mt-2 grid gap-2 overflow-x-auto border-t border-white/5 pt-2 sm:grid-cols-2">
                                <MathEq size="text-sm">
                                  <span>Δ</span>
                                  <span className="math-var text-indigo-300">r</span>
                                  <span className="math-op">=</span>
                                  <MathFrac
                                    num={
                                      <>
                                        <span>−({fmt(row.b1)})({fmt(row.c2)}) + ({fmt(row.b0)})({fmt(row.c3)})</span>
                                      </>
                                    }
                                    den={<span className="text-purple-300">{fmt(row.determinant)}</span>}
                                  />
                                  <span className="math-op">=</span>
                                  <span className="font-bold text-indigo-300">{fmt(row.dr)}</span>
                                </MathEq>

                                <MathEq size="text-sm">
                                  <span>Δ</span>
                                  <span className="math-var text-cyan-300">s</span>
                                  <span className="math-op">=</span>
                                  <MathFrac
                                    num={
                                      <>
                                        <span>−({fmt(row.b0)})({fmt(row.c2)}) + ({fmt(row.b1)})({fmt(row.c1)})</span>
                                      </>
                                    }
                                    den={<span className="text-purple-300">{fmt(row.determinant)}</span>}
                                  />
                                  <span className="math-op">=</span>
                                  <span className="font-bold text-cyan-300">{fmt(row.ds)}</span>
                                </MathEq>
                              </div>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                              <p className="mb-2 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                                3. Actualización y Errores Relativos en 2D
                              </p>
                              <div className="scrollbar-slim grid gap-2 overflow-x-auto sm:grid-cols-2">
                                <MathEq size="text-sm">
                                  <span className="math-var text-amber-300">ε</span>
                                  <span className="math-sub">r</span>
                                  <span className="math-op">=</span>
                                  <MathAbs>
                                    <MathFrac
                                      num={<span>{fmt(row.dr)}</span>}
                                      den={<span className="text-emerald-300">{fmt(row.r)}</span>}
                                    />
                                  </MathAbs>
                                  <span className="math-op">× 100 =</span>
                                  <span className="font-bold text-cyan-300">{fmtPercent(row.errorR)} %</span>
                                </MathEq>

                                <MathEq size="text-sm">
                                  <span className="math-var text-amber-300">ε</span>
                                  <span className="math-sub">s</span>
                                  <span className="math-op">=</span>
                                  <MathAbs>
                                    <MathFrac
                                      num={<span>{fmt(row.ds)}</span>}
                                      den={<span className="text-emerald-300">{fmt(row.s)}</span>}
                                    />
                                  </MathAbs>
                                  <span className="math-op">× 100 =</span>
                                  <span className="font-bold text-cyan-300">{fmtPercent(row.errorS)} %</span>
                                </MathEq>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : null}
                </>
              ) : null}

              {factor.note ? (
                <p
                  className={`border-t border-white/10 px-4 py-3 text-xs leading-relaxed sm:px-5 ${
                    factor.converged ? 'text-slate-500' : 'bg-amber-500/10 text-amber-200'
                  }`}
                >
                  {factor.note}
                </p>
              ) : null}
            </section>
          ))}
        </>
      ) : null}
    </>
  );

  return <CalculatorLayout inputs={inputs} results={results} />;
}

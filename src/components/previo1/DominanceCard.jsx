import { useState } from 'react';
import { AlertTriangle, ArrowUpDown, BookOpen, CheckCircle2, ChevronDown, OctagonAlert } from 'lucide-react';
import { MathEq, MathFrac } from '../MathFormula2D.jsx';

/**
 * Paleta por estado del diagnóstico de dominancia diagonal.
 */
const STYLES = {
  ok: {
    icon: CheckCircle2,
    wrapper: 'border-emerald-500/20 bg-emerald-500/10',
    badge: 'bg-emerald-500 text-slate-950',
    title: 'text-emerald-300',
    body: 'text-emerald-100/80',
    accent: 'text-emerald-400',
    label: 'Matriz diagonal dominante',
  },
  warn: {
    icon: AlertTriangle,
    wrapper: 'border-amber-500/20 bg-amber-500/10',
    badge: 'bg-amber-500 text-slate-950',
    title: 'text-amber-300',
    body: 'text-amber-100/80',
    accent: 'text-amber-400',
    label: 'Sin dominancia diagonal',
  },
  error: {
    icon: OctagonAlert,
    wrapper: 'border-rose-500/20 bg-rose-500/10',
    badge: 'bg-rose-500 text-slate-950',
    title: 'text-rose-300',
    body: 'text-rose-100/80',
    accent: 'text-rose-400',
    label: 'Diagonal con ceros',
  },
};

const SUB = ['₁', '₂', '₃'];

/**
 * Construye los datos de cada ecuación despejada para renderizarla como una
 * fracción 2D apilada.
 * @param {number[][]} A
 * @param {number[]} b
 */
function buildClearedFormulas(A, b) {
  if (!Array.isArray(A) || !Array.isArray(b)) return [];

  return [0, 1, 2].map((i) => {
    const aii = A[i][i];
    const bi = b[i];
    const others = [0, 1, 2].filter((j) => j !== i);

    const terms = others.map((j) => {
      const coef = A[i][j];
      return {
        varLabel: `x${SUB[j]}`,
        sign: coef >= 0 ? '−' : '+',
        absCoef: Math.abs(coef),
      };
    });

    return {
      index: i + 1,
      variable: `x${SUB[i]}`,
      bi,
      diagonal: aii,
      terms,
    };
  });
}

/**
 * Tarjeta de diagnóstico de dominancia diagonal con:
 * - Detalle fila por fila |a_ii| > Σ|a_ij|.
 * - Botón de reordenamiento automático de filas cuando la matriz puede mejorarse.
 * - Desplegable pedagógico con las 3 fórmulas despejadas en formato 2D apilado.
 */
export default function DominanceCard({ diagnosis, matrixNum, vectorNum, suggestion, onApplyPermutation }) {
  const [showFormulas, setShowFormulas] = useState(false);

  if (!diagnosis) return null;

  const key = diagnosis.hasZeroDiagonal ? 'error' : diagnosis.isDominant ? 'ok' : 'warn';
  const style = STYLES[key];
  const Icon = style.icon;
  const clearedFormulas = buildClearedFormulas(matrixNum, vectorNum);

  return (
    <section className={`animate-rise rounded-2xl border p-4 backdrop-blur-xl sm:p-5 ${style.wrapper}`}>
      <div className="flex items-start gap-3">
        <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${style.badge}`}>
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={`text-sm font-bold ${style.title}`}>{style.label}</h3>

            {clearedFormulas.length > 0 ? (
              <button
                type="button"
                onClick={() => setShowFormulas((open) => !open)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-950/30 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-950/50"
              >
                <BookOpen className="size-3.5 text-indigo-300" aria-hidden="true" />
                {showFormulas ? 'Ocultar despejes' : 'Ver fórmulas despejadas'}
                <ChevronDown
                  className={`size-3.5 transition-transform ${showFormulas ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            ) : null}
          </div>

          <p className={`mt-1 text-sm leading-relaxed ${style.body}`}>{diagnosis.message}</p>

          <ul className="mt-3 grid gap-1.5 sm:grid-cols-3">
            {diagnosis.rows.map((row) => (
              <li
                key={row.index}
                className="flex items-center gap-2 rounded-lg bg-white/5 px-2.5 py-1.5 font-mono text-xs tabular"
              >
                <span className={`font-sans font-semibold ${row.ok ? 'text-emerald-400' : 'text-amber-400'}`}>
                  F{row.index + 1}
                </span>
                <span className="text-slate-300">
                  |{row.diagonal}| {row.ok ? '>' : '≤'} {row.sum}
                </span>
                <span className={`ml-auto ${row.ok ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {row.ok ? '✓' : '✕'}
                </span>
              </li>
            ))}
          </ul>

          {/* Botón de reordenamiento automático si existe una permutación mejor */}
          {suggestion?.canImprove && onApplyPermutation ? (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => onApplyPermutation(suggestion.order)}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-400/25 active:scale-95"
              >
                <ArrowUpDown className="size-3.5" aria-hidden="true" />
                {suggestion.label}
              </button>
            </div>
          ) : null}

          {/* Desplegable con las 3 ecuaciones despejadas en formato matemático 2D */}
          {showFormulas ? (
            <div className="animate-fade mt-3.5 rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                  Ecuaciones despejadas para iterar
                </p>
                <MathEq size="text-sm" className="text-slate-300">
                  <span className="math-var">x</span>
                  <span className="math-sub">i</span>
                  <span className="math-op">=</span>
                  <MathFrac
                    num={
                      <>
                        <span className="math-var">b</span>
                        <span className="math-sub">i</span>
                        <span className="math-op">−</span>
                        <span>∑</span>
                        <span className="math-var ml-1">a</span>
                        <span className="math-sub">ij</span>
                        <span className="math-var">x</span>
                        <span className="math-sub">j</span>
                      </>
                    }
                    den={
                      <>
                        <span className="math-var">a</span>
                        <span className="math-sub">ii</span>
                      </>
                    }
                  />
                </MathEq>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                {clearedFormulas.map((item) => (
                  <div
                    key={item.variable}
                    className="scrollbar-slim flex items-center justify-center overflow-x-auto rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-slate-100"
                  >
                    {item.diagonal === 0 ? (
                      <span className="font-mono text-xs text-rose-300">
                        {item.variable}: No despejable (a{item.index}
                        {item.index} = 0)
                      </span>
                    ) : (
                      <MathEq size="text-base">
                        <span className="math-lhs font-bold text-indigo-300">{item.variable} =</span>
                        <MathFrac
                          num={
                            <>
                              <span className="math-num">{item.bi}</span>
                              {item.terms.map((t) => (
                                <span key={t.varLabel} className="math-row">
                                  <span className="math-op">{t.sign}</span>
                                  <span className="math-num">{t.absCoef}</span>
                                  <span className="math-op-tight">·</span>
                                  <span className="math-var text-cyan-200">{t.varLabel}</span>
                                </span>
                              ))}
                            </>
                          }
                          den={<span className="math-num font-bold text-indigo-300">{item.diagonal}</span>}
                        />
                      </MathEq>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

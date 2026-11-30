import { BookOpen, MousePointerClick } from 'lucide-react';
import { MathAbs, MathEq, MathFrac } from '../MathFormula2D.jsx';

/**
 * Estado inicial del panel de resultados en Previo 1: recordatorio teórico de
 * los métodos renderizado con notación matemática 2D (fracciones apiladas y
 * barras de valor absoluto).
 */
export default function EmptyState() {
  return (
    <section data-empty-state="true" className="card animate-fade p-6 sm:p-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <span className="mb-3 grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/5 text-slate-400">
          <MousePointerClick className="size-7" aria-hidden="true" />
        </span>
        <h2 className="text-lg font-bold text-slate-100">Sin resultados todavía</h2>
        <p className="mt-1 max-w-md text-sm text-slate-400">
          Complete la matriz del sistema y elija un método para ver la tabla de iteraciones, el error relativo
          porcentual y la solución aproximada.
        </p>
      </div>

      <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">
        <BookOpen className="size-3.5" aria-hidden="true" />
        Fórmulas de iteración
      </div>

      <div className="grid gap-3">
        {/* Jacobi */}
        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-4">
          <p className="mb-2 text-sm font-bold text-indigo-300">Jacobi (Desplazamientos simultáneos)</p>
          <div className="scrollbar-slim overflow-x-auto py-1 text-slate-100">
            <MathEq size="text-lg">
              <span className="math-var">x</span>
              <span className="math-sub">i</span>
              <span className="math-sup">(k)</span>
              <span className="math-op">=</span>
              <MathFrac
                num={
                  <>
                    <span className="math-var">b</span>
                    <span className="math-sub">i</span>
                    <span className="math-op">−</span>
                    <span>∑</span>
                    <span className="math-sub">j≠i</span>
                    <span className="math-var ml-1">a</span>
                    <span className="math-sub">ij</span>
                    <span className="math-op-tight">·</span>
                    <span className="math-var text-indigo-300">x</span>
                    <span className="math-sub">j</span>
                    <span className="math-sup text-indigo-300">(k−1)</span>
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
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Usa únicamente los valores de la iteración anterior <span className="font-mono text-indigo-300">(k − 1)</span>.
          </p>
        </div>

        {/* Gauss-Seidel */}
        <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-4">
          <p className="mb-2 text-sm font-bold text-cyan-300">Gauss-Seidel (Desplazamientos sucesivos)</p>
          <div className="scrollbar-slim overflow-x-auto py-1 text-slate-100">
            <MathEq size="text-lg">
              <span className="math-var">x</span>
              <span className="math-sub">i</span>
              <span className="math-sup">(k)</span>
              <span className="math-op">=</span>
              <MathFrac
                num={
                  <>
                    <span className="math-var">b</span>
                    <span className="math-sub">i</span>
                    <span className="math-op">−</span>
                    <span>∑</span>
                    <span className="math-sub">j&lt;i</span>
                    <span className="math-var ml-1">a</span>
                    <span className="math-sub">ij</span>
                    <span className="math-op-tight">·</span>
                    <span className="math-var text-cyan-300">x</span>
                    <span className="math-sub">j</span>
                    <span className="math-sup text-cyan-300">(k)</span>
                    <span className="math-op">−</span>
                    <span>∑</span>
                    <span className="math-sub">j&gt;i</span>
                    <span className="math-var ml-1">a</span>
                    <span className="math-sub">ij</span>
                    <span className="math-op-tight">·</span>
                    <span className="math-var text-indigo-300">x</span>
                    <span className="math-sub">j</span>
                    <span className="math-sup text-indigo-300">(k−1)</span>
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
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Reutiliza de inmediato los valores recién calculados en la misma iteración{' '}
            <span className="font-mono text-cyan-300">(k)</span>, por lo que suele converger más rápido.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="mb-1.5 text-sm font-bold text-slate-100">Criterio de parada</p>
        <div className="scrollbar-slim overflow-x-auto py-1 text-slate-100">
          <MathEq size="text-lg">
            <span className="math-var text-amber-300">ε</span>
            <span className="math-sub">a</span>
            <span className="math-op">=</span>
            <span className="math-fn">máx</span>
            <span className="math-sub">i</span>
            <MathAbs>
              <MathFrac
                num={
                  <>
                    <span className="math-var">x</span>
                    <span className="math-sub">i</span>
                    <span className="math-sup">(k)</span>
                    <span className="math-op">−</span>
                    <span className="math-var">x</span>
                    <span className="math-sub">i</span>
                    <span className="math-sup">(k−1)</span>
                  </>
                }
                den={
                  <>
                    <span className="math-var">x</span>
                    <span className="math-sub">i</span>
                    <span className="math-sup">(k)</span>
                  </>
                }
              />
            </MathAbs>
            <span className="math-op">×</span>
            <span className="math-num">100 %</span>
            <span className="math-op">≤</span>
            <span className="math-num text-emerald-300">tolerancia</span>
          </MathEq>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          El proceso se detiene cuando el mayor error relativo porcentual entre las tres variables cae por debajo de la
          tolerancia indicada, o al alcanzar el máximo de iteraciones.
        </p>
      </div>
    </section>
  );
}

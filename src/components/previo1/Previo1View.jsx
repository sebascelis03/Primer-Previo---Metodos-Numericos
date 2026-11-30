import { useMemo, useState } from 'react';
import { CircleAlert, Play, Swords, Zap } from 'lucide-react';
import MatrixInput from './MatrixInput.jsx';
import DominanceCard from './DominanceCard.jsx';
import ResultsTable from './ResultsTable.jsx';
import DuelCard from './DuelCard.jsx';
import EmptyState from './EmptyState.jsx';
import {
  checkDiagonalDominance,
  findBestRowPermutation,
  residual,
  solveGaussSeidel,
  solveJacobi,
  summarize,
} from '../../utils/numericalMethods.js';

/** Modos disponibles en el Primer Previo, presentados en barra superior de pestañas. */
const MODES = [
  {
    id: 'jacobi',
    label: 'Método de Jacobi',
    caption: 'Desplazamientos simultáneos',
    actionLabel: 'Resolver por Jacobi',
    icon: Play,
  },
  {
    id: 'gauss-seidel',
    label: 'Método de Gauss-Seidel',
    caption: 'Desplazamientos sucesivos',
    actionLabel: 'Resolver por Gauss-Seidel',
    icon: Zap,
  },
  {
    id: 'duel',
    label: 'Modo Duelo (Comparar)',
    caption: 'Jacobi vs. Gauss-Seidel',
    actionLabel: 'Ejecutar Modo Duelo',
    icon: Swords,
  },
];

/** Sistema de ejemplo: diagonal dominante, solución exacta (2, 4, 3). */
const EXAMPLE = {
  matrix: [
    ['4', '-1', '1'],
    ['4', '-8', '1'],
    ['-2', '1', '5'],
  ],
  vector: ['7', '-21', '15'],
};

const EMPTY_MATRIX = [
  ['', '', ''],
  ['', '', ''],
  ['', '', ''],
];

/**
 * Convierte el texto de un campo a número; la cadena vacía cuenta como 0.
 * Se acepta la coma como separador decimal (convención local es-CO).
 */
const toNumber = (raw) => {
  const trimmed = String(raw).trim().replace(',', '.');
  if (trimmed === '') return 0;
  return Number(trimmed);
};

/** true si todos los campos del sistema contienen números reales válidos. */
const areInputsValid = (matrix, vector, initialGuess) =>
  [...matrix.flat(), ...vector, ...initialGuess].every((raw) => Number.isFinite(toNumber(raw)));

/**
 * Vista del Primer Previo: sistemas de ecuaciones lineales 3×3 resueltos por
 * Jacobi, Gauss-Seidel o Modo Duelo, organizados con barra de pestañas superior
 * igual que Previo 2 y Previo Final.
 */
export default function Previo1View({ activeMode: controlledMode, onModeChange } = {}) {
  const [internalMode, setInternalMode] = useState(MODES[0].id);
  const activeMode = controlledMode ?? internalMode;
  const setActiveMode = onModeChange ?? setInternalMode;
  const [matrix, setMatrix] = useState(EXAMPLE.matrix);
  const [vector, setVector] = useState(EXAMPLE.vector);
  const [initialGuess, setInitialGuess] = useState(['0', '0', '0']);
  const [tolerance, setTolerance] = useState('0.001');
  const [maxIterations, setMaxIterations] = useState('50');

  const [results, setResults] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  /** Diagnóstico de dominancia diagonal y sugerencia de reordenamiento. */
  const matrixNum = useMemo(
    () => (areInputsValid(matrix, vector, initialGuess) ? matrix.map((row) => row.map(toNumber)) : null),
    [matrix, vector, initialGuess]
  );
  const vectorNum = useMemo(
    () => (areInputsValid(matrix, vector, initialGuess) ? vector.map(toNumber) : null),
    [matrix, vector, initialGuess]
  );

  const diagnosis = useMemo(() => (matrixNum ? checkDiagonalDominance(matrixNum) : null), [matrixNum]);
  const permutationSuggestion = useMemo(() => (matrixNum ? findBestRowPermutation(matrixNum) : null), [matrixNum]);

  const handleApplyPermutation = (order) => {
    setMatrix((prev) => order.map((idx) => [...prev[idx]]));
    setVector((prev) => order.map((idx) => prev[idx]));
    setResults(null);
    setErrorMessage('');
  };

  const handleMatrixChange = (i, j, value) => {
    setMatrix((previous) => previous.map((row, ri) => (ri === i ? row.map((cell, ci) => (ci === j ? value : cell)) : row)));
  };

  const handleVectorChange = (i, value) => {
    setVector((previous) => previous.map((cell, index) => (index === i ? value : cell)));
  };

  const handleInitialGuessChange = (i, value) => {
    setInitialGuess((previous) => previous.map((cell, index) => (index === i ? value : cell)));
  };

  const handleReset = () => {
    setMatrix(EMPTY_MATRIX);
    setVector(['', '', '']);
    setInitialGuess(['0', '0', '0']);
    setTolerance('0.001');
    setMaxIterations('50');
    setResults(null);
    setErrorMessage('');
  };

  const handleLoadExample = () => {
    setMatrix(EXAMPLE.matrix);
    setVector(EXAMPLE.vector);
    setInitialGuess(['0', '0', '0']);
    setResults(null);
    setErrorMessage('');
  };

  /**
   * Ejecuta el método seleccionado ('jacobi', 'gauss-seidel' o 'duel')
   * validando previamente todos los datos de entrada.
   */
  const handleSolve = (mode = activeMode) => {
    setErrorMessage('');

    if (!areInputsValid(matrix, vector, initialGuess)) {
      setResults(null);
      setErrorMessage('Hay celdas con valores no numéricos. Corrija los campos resaltados en rojo.');
      return;
    }

    const tol = toNumber(tolerance);
    const limit = toNumber(maxIterations);

    if (String(tolerance).trim() === '' || !Number.isFinite(tol) || tol < 0) {
      setResults(null);
      setErrorMessage('La tolerancia debe ser un número mayor o igual a cero.');
      return;
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
      setResults(null);
      setErrorMessage('El máximo de iteraciones debe ser un número entero entre 1 y 500.');
      return;
    }

    const A = matrix.map((row) => row.map(toNumber));
    const b = vector.map(toNumber);
    const x0 = initialGuess.map(toNumber);

    try {
      const build = (history) => {
        const summary = summarize(history);
        return { history, summary, residualVector: residual(A, b, summary.solution) };
      };

      const jacobi = mode !== 'gauss-seidel' ? build(solveJacobi(A, b, x0, tol, limit)) : null;
      const gaussSeidel = mode !== 'jacobi' ? build(solveGaussSeidel(A, b, x0, tol, limit)) : null;

      setResults({ mode, tolerance: tol, jacobi, gaussSeidel });
    } catch (error) {
      setResults(null);
      setErrorMessage(error.message);
    }
  };

  /** Cambia la pestaña activa; si ya había resultados, actualiza la vista al instante. */
  const handleSelectMode = (nextMode) => {
    setActiveMode(nextMode);
    if (results) {
      handleSolve(nextMode);
    }
  };

  const currentMode = MODES.find((item) => item.id === activeMode) ?? MODES[0];

  return (
    <div className="flex flex-col gap-6">
      {/* ---------------- Pestañas de método (mismo diseño que Previo 2 y Previo Final) ---------------- */}
      <nav
        aria-label="Método del Previo 1"
        data-tour="p1-actions"
        className="no-print card grid grid-cols-1 gap-1.5 p-1.5 sm:grid-cols-3"
      >
        {MODES.map((mode) => {
          const Icon = mode.icon;
          const isActive = mode.id === currentMode.id;

          return (
            <button
              key={mode.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleSelectMode(mode.id)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all active:scale-[0.98] ${
                isActive
                  ? 'bg-gradient-to-r from-violet-600/90 to-indigo-600/90 text-white shadow-lg shadow-violet-500/20'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{mode.label}</span>
                <span className={`block truncate text-[11px] ${isActive ? 'text-white/80' : 'text-slate-500'}`}>
                  {mode.caption}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* ---------------- Layout de dos columnas ---------------- */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div className="scrollbar-slim no-print min-w-0 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto lg:pr-1">
          <MatrixInput
            matrix={matrix}
            vector={vector}
            initialGuess={initialGuess}
            tolerance={tolerance}
            maxIterations={maxIterations}
            primaryLabel={currentMode.actionLabel}
            onMatrixChange={handleMatrixChange}
            onVectorChange={handleVectorChange}
            onInitialGuessChange={handleInitialGuessChange}
            onToleranceChange={setTolerance}
            onMaxIterationsChange={setMaxIterations}
            onSolve={() => handleSolve(activeMode)}
            onReset={handleReset}
            onLoadExample={handleLoadExample}
            isBusy={false}
          />
        </div>

        {/* Panel de resultados */}
        <div className="flex min-w-0 flex-col gap-5" data-tour="p1-results">
          <DominanceCard
            diagnosis={diagnosis}
            matrixNum={matrixNum}
            vectorNum={vectorNum}
            suggestion={permutationSuggestion}
            onApplyPermutation={handleApplyPermutation}
          />

          {errorMessage ? (
            <div
              data-answer-anchor="true"
              className="animate-rise flex items-start gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 backdrop-blur-xl"
            >
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-rose-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-rose-300">No fue posible resolver el sistema</p>
                <p className="mt-0.5 text-sm text-rose-200/80">{errorMessage}</p>
              </div>
            </div>
          ) : null}

          {!results && !errorMessage ? <EmptyState /> : null}

          {results ? <div data-answer-anchor="true" className="hidden" aria-hidden="true" /> : null}

          {results?.mode === 'duel' ? (
            <DuelCard
              jacobi={results.jacobi}
              gaussSeidel={results.gaussSeidel}
              tolerance={results.tolerance}
            />
          ) : null}

          {results?.jacobi ? (
            <ResultsTable
              title="Método de Jacobi"
              subtitle="Desplazamientos simultáneos"
              accent="indigo"
              isGaussSeidel={false}
              matrixNum={matrixNum}
              vectorNum={vectorNum}
              history={results.jacobi.history}
              summary={results.jacobi.summary}
              residualVector={results.jacobi.residualVector}
              tolerance={results.tolerance}
            />
          ) : null}

          {results?.gaussSeidel ? (
            <ResultsTable
              title="Método de Gauss-Seidel"
              subtitle="Desplazamientos sucesivos"
              accent="cyan"
              isGaussSeidel={true}
              matrixNum={matrixNum}
              vectorNum={vectorNum}
              history={results.gaussSeidel.history}
              summary={results.gaussSeidel.summary}
              residualVector={results.gaussSeidel.residualVector}
              tolerance={results.tolerance}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

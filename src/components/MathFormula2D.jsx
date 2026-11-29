/**
 * Bloques reutilizables de notación matemática 2D para mostrar fórmulas
 * teóricas, ecuaciones despejadas y sustituciones numéricas paso a paso
 * con el mismo estilo visual que el visor de entrada (fracciones apiladas,
 * radicales con barra superior, barras de valor absoluto y superíndices).
 */

/** Contenedor de línea matemática 2D. */
export function MathEq({ className = '', size = 'text-base', children }) {
  return (
    <span className={`math-preview math-preview-compact inline-flex flex-wrap items-center ${size} ${className}`}>
      {children}
    </span>
  );
}

/** Fracción vertical apilada con barra horizontal divisoria. */
export function MathFrac({ num, den, className = '' }) {
  return (
    <span className={`math-frac ${className}`}>
      <span className="math-frac-num">{num}</span>
      <span className="math-frac-den">{den}</span>
    </span>
  );
}

/** Barras verticales estirables de valor absoluto |x|. */
export function MathAbs({ children }) {
  return (
    <span className="math-row">
      <span className="math-bar" aria-hidden="true" />
      {children}
      <span className="math-bar" aria-hidden="true" />
    </span>
  );
}

/** Paréntesis curvos que se estiran a la altura de su contenido (p. ej. una fracción). */
export function MathParens({ children }) {
  return (
    <span className="math-row">
      <span className="math-fence math-fence-left" aria-hidden="true" />
      {children}
      <span className="math-fence math-fence-right" aria-hidden="true" />
    </span>
  );
}

/** Radical con barra superior (vinculum) e índice opcional. */
export function MathRadical({ index, children }) {
  return (
    <span className="math-row math-radical">
      {index ? <span className="math-root-index">{index}</span> : null}
      <span className="math-radical-sign" aria-hidden="true">
        <svg viewBox="0 0 10 20" preserveAspectRatio="none">
          <path d="M0.6 11.6 L2.7 10.4 L5.3 19.2 L9.5 0.75 L10 0.75" vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
      <span className="math-radicand">{children}</span>
    </span>
  );
}

/** Integral definida 2D con límites inferior (a) y superior (b) reales. */
export function MathIntegral({ a, b, children }) {
  return (
    <span className="math-row items-center gap-1.5">
      <span className="inline-flex items-center">
        <span className="text-[1.85em] leading-none font-normal text-indigo-300" aria-hidden="true">
          ∫
        </span>
        <span className="ml-0.5 inline-flex flex-col justify-between text-[0.62em] leading-tight">
          <span className="text-cyan-300">{b}</span>
          <span className="mt-1 text-indigo-300">{a}</span>
        </span>
      </span>
      <span className="inline-flex items-center">{children}</span>
      <span className="ml-0.5 italic text-slate-300">dx</span>
    </span>
  );
}

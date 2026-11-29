/**
 * Motor matemático puro para el Previo Final:
 *
 *  A. Diferenciación Numérica (tolerante al dominio por nodo):
 *     - Diferencias de 2 puntos (Progresiva y Regresiva) — O(h)
 *     - Fórmulas de 3 puntos (Centrada, Progresiva en extremo y Regresiva) — O(h²)
 *     - Fórmulas de 5 puntos (Centrada, Progresiva en extremo y Regresiva) — O(h⁴)
 *
 *  B. Integración Numérica (con referencia de alta precisión y error relativo):
 *     - Método del Trapecio (Simple n = 1 y Compuesto n ≥ 1)
 *     - Método de Simpson (Regla 1/3 para n par y Regla 3/8 para n múltiplo de 3)
 *     - Integración de Romberg (Trapecio sucesivo + Extrapolación de Richardson)
 *     - Cuadratura Gaussiana (Gauss-Legendre de 2, 3, 4 y 5 puntos con cambio de intervalo)
 */

import { compileExpression } from './mathEvaluator.js';
import { percentError } from './nonlinearMethods.js';

/**
 * Estima el valor de referencia de alta precisión para ∫_a^b f(x) dx mediante
 * Romberg de 7 niveles (64 segmentos). Si algún punto falla en el dominio,
 * devuelve NaN sin interrumpir el cálculo principal.
 *
 * @param {(x:number) => number} f
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function estimateReferenceIntegral(f, a, b) {
  try {
    const levels = 7;
    const table = [];
    for (let k = 0; k < levels; k += 1) {
      const n = 2 ** k;
      const h = (b - a) / n;
      let sum = 0.5 * (f(a) + f(b));
      for (let i = 1; i < n; i += 1) sum += f(a + i * h);
      const row = [h * sum];
      for (let j = 1; j <= k; j += 1) {
        const factor = 4 ** j;
        row.push((factor * row[j - 1] - table[k - 1][j - 1]) / (factor - 1));
      }
      table.push(row);
    }
    const ref = table[levels - 1][levels - 1];
    return Number.isFinite(ref) ? ref : Number.NaN;
  } catch {
    return Number.NaN;
  }
}

/* ------------------------------------------------------------------------- */
/* A. Diferenciación Numérica                                                */
/* ------------------------------------------------------------------------- */

/**
 * Calcula las aproximaciones de la primera derivada f'(x₀) con paso h.
 *
 * Cada nodo x₀ + k·h (k ∈ [-4, 4]) se evalúa de forma independiente: si un
 * nodo extremo cae fuera del dominio (por ejemplo ln(-0.2) en x₀ - 4h), solo
 * las fórmulas que dependen de ese nodo se marcan como `outOfDomain: true` sin
 * bloquear las demás fórmulas válidas.
 *
 * @param {{ fExpr: string, x0: number, h: number }} options
 */
export function solveNumericalDifferentiation({ fExpr, x0, h }) {
  if (!Number.isFinite(x0)) {
    throw new Error('El punto de evaluación x₀ debe ser un número real válido.');
  }
  if (!Number.isFinite(h) || h <= 0) {
    throw new Error('El tamaño de paso h debe ser un número mayor que cero (por ejemplo 0.1).');
  }

  const f = compileExpression(fExpr, 'f(x)');

  // f(x₀) sí es obligatorio para cualquier esquema
  const f0 = f(x0);

  const offsets = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  const nodeMap = {};
  const allNodes = offsets.map((k) => {
    const x = x0 + k * h;
    let fx = Number.NaN;
    let valid = true;
    let errorMsg = '';

    if (k === 0) {
      fx = f0;
    } else {
      try {
        fx = f(x);
      } catch (err) {
        valid = false;
        errorMsg = err.message;
      }
    }

    const label =
      k === 0 ? 'x₀' : k > 0 ? `x₀ + ${k === 1 ? '' : k}h` : `x₀ − ${k === -1 ? '' : Math.abs(k)}h`;
    const entry = { k, label, x, fx, valid, errorMsg };
    nodeMap[k] = entry;
    return entry;
  });

  // Referencia de alta precisión con paso fino h_ref = 1e-5
  let reference = Number.NaN;
  try {
    const hr = 1e-5;
    reference = (-f(x0 + 2 * hr) + 8 * f(x0 + hr) - 8 * f(x0 - hr) + f(x0 - 2 * hr)) / (12 * hr);
  } catch {
    try {
      const hr = 1e-5;
      reference = (f(x0 + hr) - f(x0)) / hr;
    } catch {
      reference = Number.NaN;
    }
  }

  const buildMethod = ({ id, group, name, order, denominator, termSpecs }) => {
    const missing = termSpecs.find((spec) => !nodeMap[spec.k].valid);

    if (missing) {
      const badNode = nodeMap[missing.k];
      return {
        id,
        group,
        name,
        order,
        outOfDomain: true,
        domainNote: `No definida en ${badNode.label} = ${badNode.x.toFixed(4)} (${badNode.errorMsg})`,
        numerator: Number.NaN,
        denominator,
        value: Number.NaN,
        error: null,
        terms: [],
      };
    }

    const terms = termSpecs.map((spec) => ({
      coef: spec.coef,
      label: `f(${nodeMap[spec.k].label})`,
      x: nodeMap[spec.k].x,
      fx: nodeMap[spec.k].fx,
    }));

    const numerator = terms.reduce((acc, item) => acc + item.coef * item.fx, 0);
    const value = numerator / denominator;
    const error = Number.isFinite(reference) ? percentError(reference, value) : null;

    return {
      id,
      group,
      name,
      order,
      outOfDomain: false,
      domainNote: '',
      numerator,
      denominator,
      value,
      error,
      terms,
    };
  };

  const methods = [
    // 1. Diferencias de 2 puntos (Progresiva y Regresiva)
    buildMethod({
      id: 'forward-2',
      group: '2 puntos',
      name: 'Diferencia Progresiva (2 puntos)',
      order: 'O(h)',
      denominator: h,
      termSpecs: [
        { k: 1, coef: 1 },
        { k: 0, coef: -1 },
      ],
    }),
    buildMethod({
      id: 'backward-2',
      group: '2 puntos',
      name: 'Diferencia Regresiva (2 puntos)',
      order: 'O(h)',
      denominator: h,
      termSpecs: [
        { k: 0, coef: 1 },
        { k: -1, coef: -1 },
      ],
    }),

    // 2. Fórmulas de 3 puntos
    buildMethod({
      id: 'central-3',
      group: '3 puntos',
      name: '3 Puntos Centrada (Punto medio)',
      order: 'O(h²)',
      denominator: 2 * h,
      termSpecs: [
        { k: 1, coef: 1 },
        { k: -1, coef: -1 },
      ],
    }),
    buildMethod({
      id: 'forward-3',
      group: '3 puntos',
      name: '3 Puntos Progresiva (Extremo)',
      order: 'O(h²)',
      denominator: 2 * h,
      termSpecs: [
        { k: 0, coef: -3 },
        { k: 1, coef: 4 },
        { k: 2, coef: -1 },
      ],
    }),
    buildMethod({
      id: 'backward-3',
      group: '3 puntos',
      name: '3 Puntos Regresiva (Extremo)',
      order: 'O(h²)',
      denominator: 2 * h,
      termSpecs: [
        { k: -2, coef: 1 },
        { k: -1, coef: -4 },
        { k: 0, coef: 3 },
      ],
    }),

    // 3. Fórmulas de 5 puntos
    buildMethod({
      id: 'central-5',
      group: '5 puntos',
      name: '5 Puntos Centrada (Punto medio)',
      order: 'O(h⁴)',
      denominator: 12 * h,
      termSpecs: [
        { k: -2, coef: 1 },
        { k: -1, coef: -8 },
        { k: 1, coef: 8 },
        { k: 2, coef: -1 },
      ],
    }),
    buildMethod({
      id: 'forward-5',
      group: '5 puntos',
      name: '5 Puntos Progresiva (Extremo)',
      order: 'O(h⁴)',
      denominator: 12 * h,
      termSpecs: [
        { k: 0, coef: -25 },
        { k: 1, coef: 48 },
        { k: 2, coef: -36 },
        { k: 3, coef: 16 },
        { k: 4, coef: -3 },
      ],
    }),
    buildMethod({
      id: 'backward-5',
      group: '5 puntos',
      name: '5 Puntos Regresiva (Extremo)',
      order: 'O(h⁴)',
      denominator: 12 * h,
      termSpecs: [
        { k: -4, coef: 3 },
        { k: -3, coef: -16 },
        { k: -2, coef: 36 },
        { k: -1, coef: -48 },
        { k: 0, coef: 25 },
      ],
    }),
  ];

  // Prioridad para elegir el mejor esquema disponible dentro del dominio
  const priority = ['central-5', 'forward-5', 'backward-5', 'central-3', 'forward-3', 'backward-3', 'forward-2', 'backward-2'];
  const best =
    priority.map((id) => methods.find((m) => m.id === id && !m.outOfDomain)).find(Boolean) ?? methods[0];

  if (best.outOfDomain) {
    throw new Error('Ninguna fórmula de diferenciación pudo evaluarse con ese paso h. Pruebe un paso h más pequeño.');
  }

  return {
    x0,
    h,
    f0,
    reference,
    bestMethodName: best.name,
    bestOrder: best.order,
    bestId: best.id,
    bestValue: best.value,
    nodes: allNodes.filter((n) => Math.abs(n.k) <= 2),
    allNodes,
    methods,
  };
}

/* ------------------------------------------------------------------------- */
/* B1. Integración Numérica — Método del Trapecio                            */
/* ------------------------------------------------------------------------- */

export function solveTrapezoidal({ fExpr, a, b, n = 4 }) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new Error('Los límites de integración a y b deben ser números reales válidos.');
  }
  if (a === b) {
    throw new Error('Los límites a y b no pueden ser iguales (el intervalo tendría longitud cero).');
  }
  if (!Number.isInteger(n) || n < 1 || n > 500) {
    throw new Error('El número de subintervalos n debe ser un entero entre 1 y 500.');
  }

  const f = compileExpression(fExpr, 'f(x)');
  const h = (b - a) / n;

  const nodes = [];
  let interiorSum = 0;
  let weightedSum = 0;

  for (let i = 0; i <= n; i += 1) {
    const x = i === n ? b : a + i * h;
    const fx = f(x);
    const weight = i === 0 || i === n ? 1 : 2;
    const weighted = weight * fx;

    if (i > 0 && i < n) interiorSum += fx;
    weightedSum += weighted;

    nodes.push({
      i,
      x,
      fx,
      weight,
      weighted,
      role: i === 0 ? 'Extremo inicial (×1)' : i === n ? 'Extremo final (×1)' : 'Nodo interior (×2)',
    });
  }

  const integral = (h / 2) * weightedSum;
  const simpleIntegral = ((b - a) / 2) * (nodes[0].fx + nodes[n].fx);
  const reference = estimateReferenceIntegral(f, a, b);
  const referenceError = Number.isFinite(reference) ? percentError(reference, integral) : null;

  return {
    a,
    b,
    n,
    h,
    fa: nodes[0].fx,
    fb: nodes[n].fx,
    interiorSum,
    weightedSum,
    integral,
    simpleIntegral,
    reference,
    referenceError,
    nodes,
  };
}

/* ------------------------------------------------------------------------- */
/* B2. Integración Numérica — Método de Simpson (1/3 y 3/8)                  */
/* ------------------------------------------------------------------------- */

export function solveSimpson({ fExpr, a, b, n = 4, rule = '1/3' }) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new Error('Los límites de integración a y b deben ser números reales válidos.');
  }
  if (a === b) {
    throw new Error('Los límites a y b no pueden ser iguales.');
  }
  if (!Number.isInteger(n) || n < 2 || n > 500) {
    throw new Error('El número de subintervalos n debe ser un entero entre 2 y 500.');
  }

  if (rule === '1/3' && n % 2 !== 0) {
    throw new Error(`La regla de Simpson 1/3 exige un número PAR de subintervalos (n = ${n} es impar). Use por ejemplo n = ${n + 1}.`);
  }
  if (rule === '3/8' && n % 3 !== 0) {
    const nextMultiple = n + (3 - (n % 3));
    throw new Error(
      `La regla de Simpson 3/8 exige que n sea MÚLTIPLO DE 3 (n = ${n} no lo es). Use por ejemplo n = 3 o n = ${nextMultiple}.`
    );
  }

  const f = compileExpression(fExpr, 'f(x)');
  const h = (b - a) / n;

  const nodes = [];
  let sumOdd = 0;
  let sumEven = 0;
  let weightedSum = 0;

  for (let i = 0; i <= n; i += 1) {
    const x = i === n ? b : a + i * h;
    const fx = f(x);
    let weight = 1;
    let role = 'Extremo (×1)';

    if (i > 0 && i < n) {
      if (rule === '1/3') {
        if (i % 2 === 1) {
          weight = 4;
          sumOdd += fx;
          role = 'Índice impar (×4)';
        } else {
          weight = 2;
          sumEven += fx;
          role = 'Índice par (×2)';
        }
      } else if (i % 3 !== 0) {
        weight = 3;
        sumOdd += fx;
        role = 'No múltiplo de 3 (×3)';
      } else {
        weight = 2;
        sumEven += fx;
        role = 'Múltiplo de 3 (×2)';
      }
    }

    const weighted = weight * fx;
    weightedSum += weighted;

    nodes.push({
      i,
      x,
      fx,
      weight,
      weighted,
      role,
    });
  }

  const factorNum = rule === '1/3' ? 1 : 3;
  const factorDen = rule === '1/3' ? 3 : 8;
  const integral = ((factorNum * h) / factorDen) * weightedSum;
  const reference = estimateReferenceIntegral(f, a, b);
  const referenceError = Number.isFinite(reference) ? percentError(reference, integral) : null;

  return {
    a,
    b,
    n,
    h,
    rule,
    factorNum,
    factorDen,
    fa: nodes[0].fx,
    fb: nodes[n].fx,
    sumOdd,
    sumEven,
    weightedSum,
    integral,
    reference,
    referenceError,
    nodes,
  };
}

/* ------------------------------------------------------------------------- */
/* B3. Integración de Romberg (Trapecio + Extrapolación de Richardson)       */
/* ------------------------------------------------------------------------- */

export function solveRomberg({ fExpr, a, b, levels = 4 }) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new Error('Los límites de integración a y b deben ser números reales válidos.');
  }
  if (a === b) {
    throw new Error('Los límites a y b no pueden ser iguales.');
  }
  if (!Number.isInteger(levels) || levels < 2 || levels > 8) {
    throw new Error('El número de niveles de Romberg debe ser un entero entre 2 y 8.');
  }

  const f = compileExpression(fExpr, 'f(x)');
  const table = [];
  const rows = [];

  for (let k = 0; k < levels; k += 1) {
    const n = 2 ** k;
    const h = (b - a) / n;

    let sum = 0.5 * (f(a) + f(b));
    for (let i = 1; i < n; i += 1) {
      sum += f(a + i * h);
    }
    const r0 = h * sum;

    const currentRow = [
      {
        k,
        j: 0,
        orderLabel: 'O(h²)',
        n,
        h,
        value: r0,
        moreAccurate: null,
        lessAccurate: null,
        factor: null,
      },
    ];

    for (let j = 1; j <= k; j += 1) {
      const factor = 4 ** j;
      const moreAccurate = currentRow[j - 1].value;
      const lessAccurate = table[k - 1][j - 1].value;
      const extrapolated = (factor * moreAccurate - lessAccurate) / (factor - 1);

      currentRow.push({
        k,
        j,
        orderLabel: `O(h^${2 * (j + 1)})`,
        n,
        h,
        value: extrapolated,
        moreAccurate,
        lessAccurate,
        factor,
      });
    }

    table.push(currentRow);
    const diagCurrent = currentRow[k].value;
    const diagPrev = k > 0 ? table[k - 1][k - 1].value : null;
    const error = diagPrev !== null ? percentError(diagCurrent, diagPrev) : null;

    rows.push({
      k,
      level: k + 1,
      n,
      h,
      cells: currentRow,
      diagonalValue: diagCurrent,
      error,
    });
  }

  const finalRow = rows[rows.length - 1];
  const reference = estimateReferenceIntegral(f, a, b);
  const referenceError = Number.isFinite(reference) ? percentError(reference, finalRow.diagonalValue) : null;

  return {
    a,
    b,
    levels,
    integral: finalRow.diagonalValue,
    finalError: finalRow.error,
    reference,
    referenceError,
    rows,
  };
}

/* ------------------------------------------------------------------------- */
/* B4. Método de Cuadratura Gaussiana (Gauss-Legendre de 2 a 5 puntos)       */
/* ------------------------------------------------------------------------- */

const GAUSS_LEGENDRE_TABLE = {
  2: [
    { t: -1 / Math.sqrt(3), c: 1.0 },
    { t: 1 / Math.sqrt(3), c: 1.0 },
  ],
  3: [
    { t: -Math.sqrt(3 / 5), c: 5 / 9 },
    { t: 0.0, c: 8 / 9 },
    { t: Math.sqrt(3 / 5), c: 5 / 9 },
  ],
  4: [
    {
      t: -Math.sqrt(3 / 7 + (2 / 7) * Math.sqrt(6 / 5)),
      c: (18 - Math.sqrt(30)) / 36,
    },
    {
      t: -Math.sqrt(3 / 7 - (2 / 7) * Math.sqrt(6 / 5)),
      c: (18 + Math.sqrt(30)) / 36,
    },
    {
      t: Math.sqrt(3 / 7 - (2 / 7) * Math.sqrt(6 / 5)),
      c: (18 + Math.sqrt(30)) / 36,
    },
    {
      t: Math.sqrt(3 / 7 + (2 / 7) * Math.sqrt(6 / 5)),
      c: (18 - Math.sqrt(30)) / 36,
    },
  ],
  5: [
    {
      t: -(1 / 3) * Math.sqrt(5 + 2 * Math.sqrt(10 / 7)),
      c: (322 - 13 * Math.sqrt(70)) / 900,
    },
    {
      t: -(1 / 3) * Math.sqrt(5 - 2 * Math.sqrt(10 / 7)),
      c: (322 + 13 * Math.sqrt(70)) / 900,
    },
    {
      t: 0.0,
      c: 128 / 225,
    },
    {
      t: (1 / 3) * Math.sqrt(5 - 2 * Math.sqrt(10 / 7)),
      c: (322 + 13 * Math.sqrt(70)) / 900,
    },
    {
      t: (1 / 3) * Math.sqrt(5 + 2 * Math.sqrt(10 / 7)),
      c: (322 - 13 * Math.sqrt(70)) / 900,
    },
  ],
};

export function solveGaussianQuadrature({ fExpr, a, b, points = 3 }) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new Error('Los límites de integración a y b deben ser números reales válidos.');
  }
  if (a === b) {
    throw new Error('Los límites a y b no pueden ser iguales.');
  }
  if (!Object.hasOwn(GAUSS_LEGENDRE_TABLE, points)) {
    throw new Error('El número de puntos de Gauss-Legendre debe ser 2, 3, 4 o 5.');
  }

  const f = compileExpression(fExpr, 'f(x)');
  const scale = (b - a) / 2;
  const midpoint = (b + a) / 2;
  const table = GAUSS_LEGENDRE_TABLE[points];

  let weightedSum = 0;
  const nodes = table.map((entry, idx) => {
    const x = scale * entry.t + midpoint;
    const fx = f(x);
    const term = entry.c * fx;
    weightedSum += term;

    return {
      index: idx + 1,
      t: entry.t,
      c: entry.c,
      x,
      fx,
      term,
    };
  });

  const integral = scale * weightedSum;
  const reference = estimateReferenceIntegral(f, a, b);
  const referenceError = Number.isFinite(reference) ? percentError(reference, integral) : null;

  return {
    a,
    b,
    points,
    exactPolynomialDegree: 2 * points - 1,
    scale,
    midpoint,
    weightedSum,
    integral,
    reference,
    referenceError,
    nodes,
  };
}

import * as math from 'mathjs';

/**
 * Safely evaluates a single-variable function f(x)
 * @param {string} funcStr 
 * @param {number} xVal 
 * @returns {number}
 */
export function evalFunction(funcStr, xVal) {
  try {
    const compiled = math.compile(funcStr);
    const result = compiled.evaluate({ x: xVal, e: Math.E, pi: Math.PI });
    if (typeof result !== 'number' || !isFinite(result)) {
      throw new Error('El resultado no es un número real válido.');
    }
    return result;
  } catch (err) {
    throw new Error(`Error al evaluar f(${xVal}): ${err.message}`);
  }
}

/**
 * Safely evaluates a two-variable function f(x, y) for ODEs
 * @param {string} funcStr 
 * @param {number} xVal 
 * @param {number} yVal 
 * @returns {number}
 */
export function evalFunction2D(funcStr, xVal, yVal) {
  try {
    const compiled = math.compile(funcStr);
    const result = compiled.evaluate({ x: xVal, y: yVal, e: Math.E, pi: Math.PI });
    if (typeof result !== 'number' || !isFinite(result)) {
      throw new Error('El resultado de f(x,y) no es un número real válido.');
    }
    return result;
  } catch (err) {
    throw new Error(`Error al evaluar f(${xVal}, ${yVal}): ${err.message}`);
  }
}

/**
 * Numerical derivative approximation using central difference
 */
export function evalDerivative(funcStr, xVal, h = 1e-6) {
  const fPlus = evalFunction(funcStr, xVal + h);
  const fMinus = evalFunction(funcStr, xVal - h);
  return (fPlus - fMinus) / (2 * h);
}

/**
 * NEWTON-RAPHSON SOLVER
 */
export function solveNewtonRaphson({ funcStr, x0, tol = 1e-5, maxIter = 50, userDerivStr = '' }) {
  const iterations = [];
  let currX = parseFloat(x0);
  let converged = false;
  let root = null;

  for (let i = 0; i < maxIter; i++) {
    const fx = evalFunction(funcStr, currX);
    let fprime;

    if (userDerivStr && userDerivStr.trim() !== '') {
      fprime = evalFunction(userDerivStr, currX);
    } else {
      fprime = evalDerivative(funcStr, currX);
    }

    if (Math.abs(fprime) < 1e-12) {
      throw new Error(`Derivada cercana a cero en x = ${currX.toFixed(6)}. El método se detuvo por pendiente nula.`);
    }

    const nextX = currX - (fx / fprime);
    const ea = Math.abs(nextX) > 1e-12 
      ? Math.abs((nextX - currX) / nextX) * 100 
      : Math.abs(nextX - currX);

    iterations.push({
      iter: i + 1,
      x_n: currX,
      fx_n: fx,
      fprime_n: fprime,
      x_next: nextX,
      ea: ea
    });

    if (ea < tol || Math.abs(fx) < tol) {
      converged = true;
      root = nextX;
      break;
    }

    currX = nextX;
  }

  if (!converged) {
    root = currX;
  }

  return { root, converged, iterations };
}

/**
 * LAGRANGE & NEWTON DIVIDED DIFFERENCES INTERPOLATION
 */
export function solveInterpolation(points, xTarget) {
  // Sort points by X
  const pts = [...points].sort((a, b) => a.x - b.x);
  const n = pts.length;

  if (n < 2) {
    throw new Error('Se requieren al menos 2 puntos para interpolar.');
  }

  // --- LAGRANGE ---
  let lagrangeVal = 0;
  const lagrangeTerms = [];

  for (let i = 0; i < n; i++) {
    let termCoeff = 1;
    let numStr = '';
    let denStr = '';

    for (let j = 0; j < n; j++) {
      if (i !== j) {
        termCoeff *= (xTarget - pts[j].x) / (pts[i].x - pts[j].x);
      }
    }
    lagrangeVal += pts[i].y * termCoeff;
    lagrangeTerms.push({ index: i, xi: pts[i].x, yi: pts[i].y, L_i: termCoeff });
  }

  // --- NEWTON DIVIDED DIFFERENCES ---
  // Table size n x n
  const diffTable = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    diffTable[i][0] = pts[i].y;
  }

  for (let j = 1; j < n; j++) {
    for (let i = 0; i < n - j; i++) {
      diffTable[i][j] = (diffTable[i + 1][j - 1] - diffTable[i][j - 1]) / (pts[i + j].x - pts[i].x);
    }
  }

  // Coefficients a_0, a_1, ..., a_{n-1}
  const newtonCoeffs = [];
  for (let j = 0; j < n; j++) {
    newtonCoeffs.push(diffTable[0][j]);
  }

  // Evaluate Newton at xTarget
  let newtonVal = newtonCoeffs[0];
  let product = 1;
  for (let i = 1; i < n; i++) {
    product *= (xTarget - pts[i - 1].x);
    newtonVal += newtonCoeffs[i] * product;
  }

  // Polynomial evaluator for smooth graphing
  const evalPolynomial = (xVal) => {
    let val = newtonCoeffs[0];
    let prod = 1;
    for (let i = 1; i < n; i++) {
      prod *= (xVal - pts[i - 1].x);
      val += newtonCoeffs[i] * prod;
    }
    return val;
  };

  return {
    lagrangeVal,
    newtonVal,
    diffTable,
    newtonCoeffs,
    lagrangeTerms,
    evalPolynomial
  };
}

/**
 * NUMERICAL DIFFERENTIATION SOLVER
 */
export function solveDifferentiation({ funcStr, xVal, hVal, exactDerivStr = '' }) {
  const x = parseFloat(xVal);
  const h = parseFloat(hVal);

  if (h <= 0) {
    throw new Error('El tamaño de paso h debe ser un número positivo.');
  }

  const f_x = evalFunction(funcStr, x);
  const f_x_plus = evalFunction(funcStr, x + h);
  const f_x_minus = evalFunction(funcStr, x - h);
  const f_x_plus2 = evalFunction(funcStr, x + 2 * h);
  const f_x_minus2 = evalFunction(funcStr, x - 2 * h);

  // 1st Derivative Approximations
  const forward1 = (f_x_plus - f_x) / h;
  const backward1 = (f_x - f_x_minus) / h;
  const central1 = (f_x_plus - f_x_minus) / (2 * h);

  // 2nd Derivative Central Approximation
  const central2 = (f_x_plus - 2 * f_x + f_x_minus) / (h * h);

  let exact1 = null;
  let exact2 = null;

  if (exactDerivStr && exactDerivStr.trim() !== '') {
    exact1 = evalFunction(exactDerivStr, x);
  } else {
    // High-precision automatic fallback
    exact1 = evalDerivative(funcStr, x, 1e-7);
  }

  const getError = (approx, exact) => {
    if (exact === null) return null;
    const absErr = Math.abs(exact - approx);
    const relErr = Math.abs(exact) > 1e-12 ? (absErr / Math.abs(exact)) * 100 : absErr;
    return { absErr, relErr };
  };

  return {
    f_x,
    h,
    forward1,
    backward1,
    central1,
    central2,
    exact1,
    errors: {
      forward: getError(forward1, exact1),
      backward: getError(backward1, exact1),
      central: getError(central1, exact1)
    }
  };
}

/**
 * NUMERICAL INTEGRATION SOLVER (TRAPEZOIDAL, SIMPSON 1/3, SIMPSON 3/8)
 */
export function solveIntegration({ funcStr, aVal, bVal, nVal, method = 'trapezoid' }) {
  const a = parseFloat(aVal);
  const b = parseFloat(bVal);
  let n = parseInt(nVal, 10);

  if (a >= b) {
    throw new Error('El límite inferior (a) debe ser menor que el límite superior (b).');
  }

  if (isNaN(n) || n < 1) {
    throw new Error('El número de subintervalos (n) debe ser al menos 1.');
  }

  if (method === 'simpson13' && n % 2 !== 0) {
    throw new Error('La regla de Simpson 1/3 requiere un número PAR de subintervalos (n debe ser par).');
  }

  if (method === 'simpson38' && n % 3 !== 0) {
    throw new Error('La regla de Simpson 3/8 requiere un número de subintervalos múltiplo de 3 (n = 3, 6, 9...).');
  }

  const h = (b - a) / n;
  const points = [];

  for (let i = 0; i <= n; i++) {
    const xi = a + i * h;
    const yi = evalFunction(funcStr, xi);
    points.push({ index: i, x: xi, y: yi });
  }

  let integralResult = 0;
  let formulaDetails = '';

  if (method === 'trapezoid') {
    let sum = points[0].y + points[n].y;
    for (let i = 1; i < n; i++) {
      sum += 2 * points[i].y;
    }
    integralResult = (h / 2) * sum;
    formulaDetails = `I = (h / 2) * [ f(x_0) + 2 Σ f(x_i) + f(x_n) ]`;
  } else if (method === 'simpson13') {
    let sum = points[0].y + points[n].y;
    for (let i = 1; i < n; i++) {
      if (i % 2 === 1) {
        sum += 4 * points[i].y;
      } else {
        sum += 2 * points[i].y;
      }
    }
    integralResult = (h / 3) * sum;
    formulaDetails = `I = (h / 3) * [ f(x_0) + 4 Σ_impar f(x_i) + 2 Σ_par f(x_i) + f(x_n) ]`;
  } else if (method === 'simpson38') {
    let sum = points[0].y + points[n].y;
    for (let i = 1; i < n; i++) {
      if (i % 3 === 0) {
        sum += 2 * points[i].y;
      } else {
        sum += 3 * points[i].y;
      }
    }
    integralResult = ((3 * h) / 8) * sum;
    formulaDetails = `I = (3h / 8) * [ f(x_0) + 3 Σ_no_mult3 f(x_i) + 2 Σ_mult3 f(x_i) + f(x_n) ]`;
  }

  // Precise analytical integral check using 10,000 subintervals Simpson
  const exactN = 10000;
  const exactH = (b - a) / exactN;
  let exactSum = evalFunction(funcStr, a) + evalFunction(funcStr, b);
  for (let i = 1; i < exactN; i++) {
    const xi = a + i * exactH;
    const yi = evalFunction(funcStr, xi);
    exactSum += (i % 2 === 1 ? 4 : 2) * yi;
  }
  const approxExactIntegral = (exactH / 3) * exactSum;

  const absErr = Math.abs(approxExactIntegral - integralResult);
  const relErr = Math.abs(approxExactIntegral) > 1e-12 ? (absErr / Math.abs(approxExactIntegral)) * 100 : absErr;

  return {
    integralResult,
    approxExactIntegral,
    absErr,
    relErr,
    h,
    n,
    points,
    formulaDetails
  };
}

/**
 * RUNGE-KUTTA 4TH ORDER (RK4) SOLVER
 */
export function solveRungeKutta4({ funcStr, x0Val, y0Val, hVal, xEndVal }) {
  const x0 = parseFloat(x0Val);
  const y0 = parseFloat(y0Val);
  const h = parseFloat(hVal);
  const xEnd = parseFloat(xEndVal);

  if (h <= 0) {
    throw new Error('El tamaño de paso h debe ser mayor que 0.');
  }

  if (xEnd <= x0) {
    throw new Error('El punto final (x_final) debe ser mayor que el punto inicial (x_0).');
  }

  const steps = [];
  let currX = x0;
  let currY = y0;
  let iter = 0;

  steps.push({
    step: 0,
    x: currX,
    y: currY,
    k1: 0,
    k2: 0,
    k3: 0,
    k4: 0,
    yNext: currY
  });

  const maxSteps = 1000;

  while (currX < xEnd - 1e-9 && iter < maxSteps) {
    iter++;
    const k1 = evalFunction2D(funcStr, currX, currY);
    const k2 = evalFunction2D(funcStr, currX + h / 2, currY + (h / 2) * k1);
    const k3 = evalFunction2D(funcStr, currX + h / 2, currY + (h / 2) * k2);
    const k4 = evalFunction2D(funcStr, currX + h, currY + h * k3);

    const yNext = currY + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    const xNext = currX + h;

    steps.push({
      step: iter,
      x: xNext,
      y: yNext,
      k1,
      k2,
      k3,
      k4,
      yPrev: currY,
      xPrev: currX
    });

    currX = xNext;
    currY = yNext;
  }

  return { steps, finalY: currY, finalX: currX };
}

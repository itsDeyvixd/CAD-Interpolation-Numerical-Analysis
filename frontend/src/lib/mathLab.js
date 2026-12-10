// Evaluadores numéricos en tiempo real para el laboratorio SVG interactivo.
// Soporta aritmética Float64 (nativa JS) y simulación IEEE 754 Float32 (Math.fround).

import { f32, f32Add, f32Div, f32Mul, f32Sub } from "./float32.js";

export function rungeExact(x) {
  return 1 / (1 + 25 * x * x);
}

export function rungeDerivative(x) {
  const d = 1 + 25 * x * x;
  return (-50 * x) / (d * d);
}

export function cadProfileExact(x) {
  const u = x - 0.2;
  return 1 / (1 + 25 * u * u) + 0.35 * Math.cos(Math.PI * x);
}

export function cadProfileDerivative(x) {
  const u = x - 0.2;
  const d = 1 + 25 * u * u;
  return (-50 * u) / (d * d) - 0.35 * Math.PI * Math.sin(Math.PI * x);
}

export function generateNodes(n, distribution = "equispaced") {
  const nodes = [];
  if (distribution === "chebyshev") {
    for (let k = n; k >= 0; k--) {
      nodes.push(Math.cos(((2 * k + 1) * Math.PI) / (2 * (n + 1))));
    }
  } else {
    for (let i = 0; i <= n; i++) {
      nodes.push(-1 + (2 * i) / n);
    }
  }
  return nodes;
}

export function computeNewtonCoeffs(xs, ys, precision = "float64") {
  const m = xs.length;
  const is32 = precision === "float32";
  const xArr = is32 ? xs.map(f32) : [...xs];
  const c = is32 ? ys.map(f32) : [...ys];

  for (let j = 1; j < m; j++) {
    for (let i = m - 1; i >= j; i--) {
      if (is32) {
        c[i] = f32Div(f32Sub(c[i], c[i - 1]), f32Sub(xArr[i], xArr[i - j]));
      } else {
        c[i] = (c[i] - c[i - 1]) / (xArr[i] - xArr[i - j]);
      }
    }
  }
  return { xs: xArr, coef: c };
}

export function evalNewton(xs, coef, x, precision = "float64") {
  const is32 = precision === "float32";
  const m = coef.length;
  if (is32) {
    const xf = f32(x);
    let acc = f32(coef[m - 1]);
    for (let i = m - 2; i >= 0; i--) {
      acc = f32Add(f32Mul(acc, f32Sub(xf, xs[i])), coef[i]);
    }
    return acc;
  }
  let acc = coef[m - 1];
  for (let i = m - 2; i >= 0; i--) {
    acc = acc * (x - xs[i]) + coef[i];
  }
  return acc;
}

function solveTridiagonal(a, b, c, d, is32) {
  const n = b.length;
  const cp = Array.from({ length: n }, () => 0);
  const dp = Array.from({ length: n }, () => 0);
  const div = is32 ? f32Div : (u, v) => u / v;
  const mul = is32 ? f32Mul : (u, v) => u * v;
  const sub = is32 ? f32Sub : (u, v) => u - v;

  cp[0] = div(c[0], b[0]);
  dp[0] = div(d[0], b[0]);

  for (let i = 1; i < n; i++) {
    const denom = sub(b[i], mul(a[i], cp[i - 1]));
    cp[i] = i < n - 1 ? div(c[i], denom) : 0;
    dp[i] = div(sub(d[i], mul(a[i], dp[i - 1])), denom);
  }

  const x = Array.from({ length: n }, () => 0);
  x[n - 1] = dp[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    x[i] = sub(dp[i], mul(cp[i], x[i + 1]));
  }
  return x;
}

export function buildCubicSpline(xs, ys, mode = "clamped", precision = "float64", fpLeft = 0, fpRight = 0) {
  const n = xs.length - 1;
  const is32 = precision === "float32";
  const cast = is32 ? f32 : (v) => v;
  const add = is32 ? f32Add : (u, v) => u + v;
  const sub = is32 ? f32Sub : (u, v) => u - v;
  const mul = is32 ? f32Mul : (u, v) => u * v;
  const div = is32 ? f32Div : (u, v) => u / v;

  const xp = xs.map(cast);
  const yp = ys.map(cast);
  const h = [];
  for (let i = 0; i < n; i++) h.push(sub(xp[i + 1], xp[i]));

  const zero = cast(0);
  let cVals;

  if (mode === "not_a_knot") {
    const sz = n - 1;
    const a = Array.from({ length: sz }, () => zero);
    const b = Array.from({ length: sz }, () => zero);
    const c = Array.from({ length: sz }, () => zero);
    const rhs = Array.from({ length: sz }, () => zero);

    for (let i = 1; i < n; i++) {
      const idx = i - 1;
      a[idx] = h[i - 1];
      b[idx] = mul(cast(2), add(h[i - 1], h[i]));
      c[idx] = h[i];
      const sr = div(sub(yp[i + 1], yp[i]), h[i]);
      const sl = div(sub(yp[i], yp[i - 1]), h[i - 1]);
      rhs[idx] = mul(cast(3), sub(sr, sl));
    }

    b[0] = add(b[0], div(mul(h[0], add(h[0], h[1])), h[1]));
    c[0] = sub(c[0], div(mul(h[0], h[0]), h[1]));
    a[0] = zero;

    a[sz - 1] = sub(a[sz - 1], div(mul(h[n - 1], h[n - 1]), h[n - 2]));
    b[sz - 1] = add(b[sz - 1], div(mul(h[n - 1], add(h[n - 2], h[n - 1])), h[n - 2]));
    c[sz - 1] = zero;

    const midC = solveTridiagonal(a, b, c, rhs, is32);
    const c0 = sub(
      mul(div(add(h[0], h[1]), h[1]), midC[0]),
      mul(div(h[0], h[1]), midC[1]),
    );
    const cn = sub(
      mul(div(add(h[n - 2], h[n - 1]), h[n - 2]), midC[sz - 1]),
      mul(div(h[n - 1], h[n - 2]), midC[sz - 2]),
    );
    cVals = [c0, ...midC, cn];
  } else {
    const m = n + 1;
    const a = Array.from({ length: m }, () => zero);
    const b = Array.from({ length: m }, () => zero);
    const c = Array.from({ length: m }, () => zero);
    const rhs = Array.from({ length: m }, () => zero);

    if (mode === "natural") {
      b[0] = cast(1);
      b[n] = cast(1);
    } else {
      b[0] = mul(cast(2), h[0]);
      c[0] = h[0];
      rhs[0] = mul(cast(3), sub(div(sub(yp[1], yp[0]), h[0]), cast(fpLeft)));

      a[n] = h[n - 1];
      b[n] = mul(cast(2), h[n - 1]);
      rhs[n] = mul(cast(3), sub(cast(fpRight), div(sub(yp[n], yp[n - 1]), h[n - 1])));
    }

    for (let i = 1; i < n; i++) {
      a[i] = h[i - 1];
      b[i] = mul(cast(2), add(h[i - 1], h[i]));
      c[i] = h[i];
      const sr = div(sub(yp[i + 1], yp[i]), h[i]);
      const sl = div(sub(yp[i], yp[i - 1]), h[i - 1]);
      rhs[i] = mul(cast(3), sub(sr, sl));
    }

    cVals = solveTridiagonal(a, b, c, rhs, is32);
  }

  const segments = [];
  for (let i = 0; i < n; i++) {
    const ai = yp[i];
    const ci = cVals[i];
    const di = div(sub(cVals[i + 1], cVals[i]), mul(cast(3), h[i]));
    const bi = sub(
      div(sub(yp[i + 1], yp[i]), h[i]),
      div(mul(h[i], add(cVals[i + 1], mul(cast(2), cVals[i]))), cast(3)),
    );
    segments.push({ a: ai, b: bi, c: ci, d: di });
  }
  return { xs: xp, segments };
}

export function evalSpline(spline, x, precision = "float64") {
  return evalSplineWithDerivative(spline, x, precision).val;
}

export function evalSplineWithDerivative(spline, x, precision = "float64") {
  const { xs, segments } = spline;
  const n = segments.length;
  let idx = n - 1;
  for (let i = 0; i < n; i++) {
    if (x <= xs[i + 1]) {
      idx = i;
      break;
    }
  }
  const { a, b, c, d } = segments[idx];
  if (precision === "float32") {
    const dx = f32Sub(x, xs[idx]);
    let val = f32Add(c, f32Mul(dx, d));
    val = f32Add(b, f32Mul(dx, val));
    val = f32Add(a, f32Mul(dx, val));

    let d1 = f32Add(f32Mul(2, c), f32Mul(f32Mul(3, d), dx));
    d1 = f32Add(b, f32Mul(dx, d1));
    return { val, d1 };
  }
  const dx = x - xs[idx];
  return {
    val: a + dx * (b + dx * (c + dx * d)),
    d1: b + dx * (2 * c + 3 * d * dx),
  };
}

export function estimateSetupFlops(n) {
  return {
    newton: Math.round((3 * n * (n + 1)) / 2),
    thomas: 28 * n + 12,
  };
}

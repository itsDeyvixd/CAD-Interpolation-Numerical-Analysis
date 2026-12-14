import { useMemo, useState } from "react";
import { Code2 } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Formula from "./Formula.jsx";
import imgConvergencia from "../assets/convergencia-runge-chebyshev.png";
import imgCondicionamiento from "../assets/condicionamiento-y-precision-finita.png";

// Datos exactos de la Tabla 1 (Experimento 1: Float64, Newton)
const EXP1_ROWS = [
  { n: 2,  acos099_u: 1.17e-1, acos099_c: 1.31e-1, acos11_u: 3.31e-1, acos11_c: 3.62e-1, sin_u: 1.00e0,   sin_c: 7.75e-1,  runge_u: 6.46e-1, runge_c: 6.01e-1, rein_u: 2.76e-1, rein_c: 3.02e-1 },
  { n: 4,  acos099_u: 4.78e-2, acos099_c: 4.86e-2, acos11_u: 1.79e-1, acos11_c: 2.06e-1, sin_u: 1.81e-1,  sin_c: 1.16e-1,  runge_u: 4.38e-1, runge_c: 4.02e-1, rein_u: 1.04e-1, rein_c: 8.89e-2 },
  { n: 6,  acos099_u: 2.62e-2, acos099_c: 2.18e-2, acos11_u: 1.31e-1, acos11_c: 1.45e-1, sin_u: 1.89e-2,  sin_c: 7.30e-3,  runge_u: 6.17e-1, runge_c: 2.64e-1, rein_u: 4.27e-2, rein_c: 2.56e-2 },
  { n: 8,  acos099_u: 1.63e-2, acos099_c: 1.07e-2, acos11_u: 1.06e-1, acos11_c: 1.12e-1, sin_u: 1.21e-3,  sin_c: 2.61e-4,  runge_u: 1.05e0,  runge_c: 1.71e-1, rein_u: 1.85e-2, rein_c: 7.39e-3 },
  { n: 10, acos099_u: 1.09e-2, acos099_c: 5.57e-3, acos11_u: 9.10e-2, acos11_c: 9.15e-2, sin_u: 5.16e-5,  sin_c: 6.04e-6,  runge_u: 1.92e0,  runge_c: 1.09e-1, rein_u: 8.28e-3, rein_c: 2.13e-3 },
  { n: 12, acos099_u: 7.58e-3, acos099_c: 3.00e-3, acos11_u: 8.04e-2, acos11_c: 7.73e-2, sin_u: 1.59e-6,  sin_c: 9.76e-8,  runge_u: 3.66e0,  runge_c: 6.92e-2, rein_u: 3.78e-3, rein_c: 6.13e-4 },
  { n: 16, acos099_u: 4.02e-3, acos099_c: 9.46e-4, acos11_u: 6.63e-2, acos11_c: 5.90e-2, sin_u: 6.65e-10, sin_c: 1.07e-11, runge_u: 1.44e1,  runge_c: 3.26e-2, rein_u: 8.23e-4, rein_c: 5.08e-5 },
  { n: 20, acos099_u: 2.31e-3, acos099_c: 3.19e-4, acos11_u: 5.74e-2, acos11_c: 4.77e-2, sin_u: 1.30e-13, sin_c: 1.69e-14, runge_u: 5.98e1,  runge_c: 1.53e-2, rein_u: 1.86e-4, rein_c: 4.22e-6 },
  { n: 24, acos099_u: 1.40e-3, acos099_c: 1.13e-4, acos11_u: 5.10e-2, acos11_c: 4.01e-2, sin_u: 1.13e-12, sin_c: 1.62e-14, runge_u: 2.57e2,  runge_c: 6.95e-3, rein_u: 4.32e-5, rein_c: 3.50e-7 },
];

const EXP1_FUNCS = [
  { id: "runge", label: "Runge [-1, 1]", uKey: "runge_u", cKey: "runge_c" },
  { id: "sin", label: "sin(x) [-π, π]", uKey: "sin_u", cKey: "sin_c" },
  { id: "rein", label: "Reinhard [0, 10]", uKey: "rein_u", cKey: "rein_c" },
  { id: "acos099", label: "arccos(x) [0, 0.99]", uKey: "acos099_u", cKey: "acos099_c" },
  { id: "acos11", label: "arccos(x) [-1, 1]", uKey: "acos11_u", cKey: "acos11_c" },
];

// Datos exactos de la Tabla 2 (Experimento 2: Condicionamiento y Estabilidad en Float32)
const EXP2_ROWS = [
  { caso: "sin(x) [-π, π]", n: 4,  ku: "1.58e+02", kc: "1.25e+02", vand: "1.16e-01", newt: "1.16e-01", bari: "1.16e-01" },
  { caso: "sin(x) [-π, π]", n: 8,  ku: "4.83e+04", kc: "2.68e+04", vand: "2.61e-04", newt: "2.61e-04", bari: "2.61e-04" },
  { caso: "sin(x) [-π, π]", n: 12, ku: "1.99e+07", kc: "7.49e+06", vand: "5.49e-07", newt: "4.26e-06", bari: "3.45e-07" },
  { caso: "sin(x) [-π, π]", n: 16, ku: "9.10e+09", kc: "2.21e+09", vand: "4.60e-07", newt: "7.75e-06", bari: "2.83e-07" },
  { caso: "sin(x) [-π, π]", n: 20, ku: "4.39e+12", kc: "6.73e+11", vand: "4.89e-07", newt: "5.48e-06", bari: "3.96e-07" },
  { caso: "Reinhard [0, 10]", n: 4,  ku: "2.66e+04", kc: "2.79e+04", vand: "8.89e-02", newt: "8.89e-02", bari: "8.89e-02" },
  { caso: "Reinhard [0, 10]", n: 8,  ku: "7.21e+09", kc: "2.38e+09", vand: "7.39e-03", newt: "7.39e-03", bari: "7.39e-03" },
  { caso: "Reinhard [0, 10]", n: 12, ku: "2.88e+15", kc: "2.35e+14", vand: "5.18e-03", newt: "6.13e-04", bari: "6.13e-04" },
  { caso: "Reinhard [0, 10]", n: 16, ku: "5.67e+19", kc: "2.37e+19", vand: "8.93e-01", newt: "5.08e-05", bari: "5.09e-05" },
  { caso: "Reinhard [0, 10]", n: 20, ku: "1.37e+24", kc: "1.48e+25", vand: "4.46e+01", newt: "4.77e-06", bari: "4.23e-06" },
  { caso: "arccos(x) [0, 0.99]", n: 4,  ku: "6.99e+02", kc: "6.38e+02", vand: "4.86e-02", newt: "4.86e-02", bari: "4.86e-02" },
  { caso: "arccos(x) [0, 0.99]", n: 8,  ku: "2.09e+06", kc: "7.12e+05", vand: "1.07e-02", newt: "1.07e-02", bari: "1.07e-02" },
  { caso: "arccos(x) [0, 0.99]", n: 12, ku: "7.18e+09", kc: "8.16e+08", vand: "5.70e-03", newt: "3.00e-03", bari: "3.00e-03" },
  { caso: "arccos(x) [0, 0.99]", n: 16, ku: "2.62e+13", kc: "9.45e+11", vand: "1.40e+00", newt: "9.92e-04", bari: "9.46e-04" },
  { caso: "arccos(x) [0, 0.99]", n: 20, ku: "1.05e+17", kc: "1.10e+15", vand: "3.45e+02", newt: "2.28e-02", bari: "3.19e-04" },
];

// Datos exactos de la Tabla 3 (Experimento 3: Horner Float64 vs Float32 vs Float16)
const EXP3_ROWS = [
  { n: 2,  acos64: 1.31e-1, acos32: 1.31e-1, acos16: 1.31e-1,  sin64: 7.75e-1,  sin32: 7.75e-1, sin16: 7.76e-1, rein64: 3.02e-1, rein32: 3.02e-1, rein16: 3.03e-1 },
  { n: 4,  acos64: 4.86e-2, acos32: 4.86e-2, acos16: 4.82e-2,  sin64: 1.16e-1,  sin32: 1.16e-1, sin16: 1.19e-1, rein64: 8.89e-2, rein32: 8.89e-2, rein16: 8.89e-2 },
  { n: 6,  acos64: 2.18e-2, acos32: 2.18e-2, acos16: 2.07e-2,  sin64: 7.30e-3,  sin32: 7.30e-3, sin16: 1.47e-2, rein64: 2.56e-2, rein32: 2.56e-2, rein16: 2.64e-2, crit16: true },
  { n: 8,  acos64: 1.07e-2, acos32: 1.07e-2, acos16: 1.74e-2,  sin64: 2.61e-4,  sin32: 2.62e-4, sin16: 3.59e-2, rein64: 7.39e-3, rein32: 7.39e-3, rein16: 1.70e-2 },
  { n: 10, acos64: 5.57e-3, acos32: 5.57e-3, acos16: 3.41e-2,  sin64: 6.04e-6,  sin32: 9.97e-6, sin16: 3.04e-2, rein64: 2.13e-3, rein32: 2.13e-3, rein16: 4.37e-2 },
  { n: 12, acos64: 3.00e-3, acos32: 3.00e-3, acos16: 3.28e-1,  sin64: 9.76e-8,  sin32: 6.95e-6, sin16: 4.24e-2, rein64: 6.13e-4, rein32: 6.13e-4, rein16: 3.24e-1, critSin32: true },
  { n: 14, acos64: 1.67e-3, acos32: 1.67e-3, acos16: null,     sin64: 1.17e-9,  sin32: 6.44e-6, sin16: 6.39e-2, rein64: 1.76e-4, rein32: 1.77e-4, rein16: 4.40e-1, critAcos32: true },
  { n: 16, acos64: 9.46e-4, acos32: 9.79e-4, acos16: null,     sin64: 1.07e-11, sin32: 6.13e-6, sin16: 1.36e-1, rein64: 5.08e-5, rein32: 5.08e-5, rein16: 4.66e-1 },
  { n: 18, acos64: 5.46e-4, acos32: 7.33e-3, acos16: null,     sin64: 8.41e-14, sin32: 7.03e-6, sin16: 1.12e-1, rein64: 1.46e-5, rein32: 1.46e-5, rein16: 4.66e-1 },
  { n: 20, acos64: 3.19e-4, acos32: 4.78e-2, acos16: null,     sin64: 1.69e-14, sin32: 6.23e-6, sin16: 1.01e-1, rein64: 4.22e-6, rein32: 4.29e-6, rein16: 4.61e-1 },
];

const EXP3_FUNCS = [
  { id: "sin", label: "sin(x) [-π, π]", k64: "sin64", k32: "sin32", k16: "sin16" },
  { id: "acos", label: "arccos(x) [0, 0.99]", k64: "acos64", k32: "acos32", k16: "acos16" },
  { id: "rein", label: "Reinhard [0, 10]", k64: "rein64", k32: "rein32", k16: "rein16" },
];

const PYTHON_CODE = `import numpy as np

def uniform_nodes(a, b, n):
    """n+1 nodos igualmente espaciados en [a, b]."""
    return np.linspace(a, b, n + 1, dtype=np.float64)

def chebyshev_nodes(a, b, n):
    """n+1 ceros de T_{n+1} mapeados de [-1, 1] a [a, b]."""
    i = np.arange(n + 1, dtype=np.float64)
    x_cheb = np.cos((2.0 * i + 1.0) * np.pi / (2.0 * n + 2.0))
    return 0.5 * (a + b) + 0.5 * (b - a) * x_cheb

def newton_divided_differences(x_nodes, y_nodes, dtype=np.float64):
    """Calcula los coeficientes de la forma de Newton."""
    x = np.asarray(x_nodes, dtype=dtype)
    c = np.asarray(y_nodes, dtype=dtype).copy()
    n = len(x) - 1
    for j in range(1, n + 1):
        for i in range(n, j - 1, -1):
            c[i] = (c[i] - c[i - 1]) / (x[i] - x[i - j])
    return c

def eval_newton_horner(c, x_nodes, x_eval, dtype=np.float64):
    """Evalua la forma de Newton mediante el esquema de Horner generalizado."""
    c_t = np.asarray(c, dtype=dtype)
    xn_t = np.asarray(x_nodes, dtype=dtype)
    xe_t = np.asarray(x_eval, dtype=dtype)
    n = len(c_t) - 1
    p = np.full_like(xe_t, c_t[n], dtype=dtype)
    for k in range(n - 1, -1, -1):
        p = p * (xe_t - xn_t[k]) + c_t[k]
    return p

def vandermonde_coeffs(x_nodes, y_nodes, dtype=np.float64):
    """Resuelve V * a = y en la base monomial y retorna su numero de condicion."""
    x = np.asarray(x_nodes, dtype=dtype)
    y = np.asarray(y_nodes, dtype=dtype)
    V = np.vander(x, increasing=True)
    return np.linalg.solve(V, y), np.linalg.cond(V)

def eval_monomial_horner(a, x_eval, dtype=np.float64):
    """Evalua a_0 + a_1*x + ... + a_n*x^n mediante el esquema de Horner."""
    a_t = np.asarray(a, dtype=dtype)
    xe_t = np.asarray(x_eval, dtype=dtype)
    n = len(a_t) - 1
    p = np.full_like(xe_t, a_t[n], dtype=dtype)
    for k in range(n - 1, -1, -1):
        p = p * xe_t + a_t[k]
    return p

def barycentric_weights(x_nodes, dtype=np.float64):
    """Calcula pesos baricentricos w_i = 1 / prod_{j != i} (x_i - x_j)."""
    x = np.asarray(x_nodes, dtype=dtype)
    n = len(x)
    w = np.ones(n, dtype=dtype)
    for i in range(n):
        for j in range(n):
            if i != j:
                w[i] /= (x[i] - x[j])
    return w

def eval_barycentric(x_nodes, y_nodes, w, x_eval, dtype=np.float64):
    """Evalua el interpolante en la forma baricentrica de Lagrange."""
    xn = np.asarray(x_nodes, dtype=dtype)
    yn = np.asarray(y_nodes, dtype=dtype)
    wt = np.asarray(w, dtype=dtype)
    xe = np.asarray(x_eval, dtype=dtype)
    out = np.empty_like(xe, dtype=dtype)
    for idx, xv in enumerate(xe):
        diff = xv - xn
        zero_idx = np.where(diff == 0)[0]
        if len(zero_idx) > 0:
            out[idx] = yn[zero_idx[0]]
        else:
            terms = wt / diff
            out[idx] = np.sum(terms * yn) / np.sum(terms)
    return out`;

function safeLog10(val) {
  if (val == null || !Number.isFinite(val) || val <= 0) return null;
  return Number(Math.log10(val).toFixed(3));
}

function fmtSci(val) {
  if (val == null) return "nan (overflow)";
  return val.toExponential(2);
}

export default function ChebyshevLab() {
  const [showCode, setShowCode] = useState(false);
  const [exp1Func, setExp1Func] = useState("runge");
  const [exp3Func, setExp3Func] = useState("sin");

  const exp1ChartData = useMemo(() => {
    const meta = EXP1_FUNCS.find((f) => f.id === exp1Func);
    return EXP1_ROWS.map((r) => ({
      n: String(r.n),
      uniforme: safeLog10(r[meta.uKey]),
      chebyshev: safeLog10(r[meta.cKey]),
    }));
  }, [exp1Func]);

  const exp3ChartData = useMemo(() => {
    const meta = EXP3_FUNCS.find((f) => f.id === exp3Func);
    return EXP3_ROWS.map((r) => ({
      n: String(r.n),
      f64: safeLog10(r[meta.k64]),
      f32: safeLog10(r[meta.k32]),
      f16: safeLog10(r[meta.k16]),
    }));
  }, [exp3Func]);

  return (
    <div className="mt-6 space-y-10">
      {/* 1. Diseño Experimental y Metodología Reproducible */}
      <section className="rounded-sm border border-line bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-exact">
              1. Diseño Experimental y Metodología Reproducible
            </span>
            <h3 className="mt-1 font-display text-lg font-medium text-ink">
              Evaluación sobre Malla Densa (4001 puntos) y Referencia Float64
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className="inline-flex items-center gap-2 rounded-sm border border-line bg-bg px-3 py-1.5 font-mono text-xs text-ink-dim transition-colors hover:border-exact/60 hover:text-ink"
          >
            <Code2 size={14} className="text-exact" />
            {showCode ? "Ocultar Código Python" : "Ver Implementación Python"}
          </button>
        </div>

        <p className="text-sm leading-relaxed text-ink-dim">
          Fijamos cinco casos de prueba representativos: <strong className="text-ink">Caso A (PBR)</strong>{" "}
          <Formula tex="f_1(x) = \arccos(x)" /> en <Formula tex="[0, 0.99]" /> y <Formula tex="[-1, 1]" />;{" "}
          <strong className="text-ink">Caso B (Cáusticas)</strong> <Formula tex="f_2(x) = \sin(x)" /> en{" "}
          <Formula tex="[-\pi, \pi]" />; y <strong className="text-ink">Caso C (Mapeo tonal / Runge)</strong>{" "}
          <Formula tex="f_3(x) = (1 + 25x^2)^{-1}" /> en <Formula tex="[-1, 1]" /> y Reinhard{" "}
          <Formula tex="f_4(x) = x / (1 + x)" /> en <Formula tex="[0, 10]" />. La norma{" "}
          <Formula tex="\|f - p_n\|_\infty" /> se mide sobre una malla densa de <strong className="text-ink">4001 puntos</strong>.
        </p>

        {showCode && (
          <div className="overflow-x-auto rounded-sm border border-line bg-bg p-4">
            <pre className="font-mono text-xs leading-relaxed text-ink-dim">{PYTHON_CODE}</pre>
          </div>
        )}
      </section>

      {/* 2. Experimento 1: Nodos Uniformes frente a Chebyshev y Fenómeno de Runge */}
      <section className="rounded-sm border border-line bg-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-runge">
              2. Experimento 1 · Nodos Uniformes vs. Chebyshev
            </span>
            <h3 className="mt-1 font-display text-lg font-medium text-ink">
              Evolución de log₁₀(‖f − pₙ‖∞) en Float64 (Forma de Newton)
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {EXP1_FUNCS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setExp1Func(f.id)}
                className={`rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  exp1Func === f.id
                    ? "border-exact bg-exact/15 text-exact"
                    : "border-line bg-bg text-ink-dim hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full rounded-sm border border-line bg-bg/60 p-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={exp1ChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid stroke="#2b2640" strokeDasharray="3 3" />
              <XAxis dataKey="n" stroke="#9ca3af" fontSize={11} />
              <YAxis stroke="#9ca3af" fontSize={11} unit="" />
              <Tooltip
                contentStyle={{ backgroundColor: "#141124", borderColor: "#332d52", fontSize: "12px" }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line
                type="monotone"
                dataKey="uniforme"
                name="Nodos Uniformes (log₁₀)"
                stroke="#f472b6"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="chebyshev"
                name="Nodos de Chebyshev (log₁₀)"
                stroke="#2dd4bf"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Tabla 1 completa */}
        <div className="space-y-2">
          <h4 className="font-mono text-xs uppercase tracking-wider text-ink-faint">
            Tabla 1 · Error máximo ‖f − pₙ‖∞ en Float64 (Uniforme / Chebyshev)
          </h4>
          <div className="overflow-x-auto rounded-sm border border-line bg-bg/70">
            <table className="w-full text-left font-mono text-[11px]">
              <thead>
                <tr className="border-b border-line text-ink-faint">
                  <th className="px-2.5 py-2 text-center">n</th>
                  <th className="px-2.5 py-2">arccos [0, 0.99]</th>
                  <th className="px-2.5 py-2">arccos [−1, 1]</th>
                  <th className="px-2.5 py-2">sin(x) [−π, π]</th>
                  <th className="px-2.5 py-2 text-runge">Runge [−1, 1]</th>
                  <th className="px-2.5 py-2">Reinhard [0, 10]</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/50 text-ink-dim">
                {EXP1_ROWS.map((r) => (
                  <tr key={r.n} className="hover:bg-surface/60">
                    <td className="px-2.5 py-1.5 text-center font-semibold text-ink">{r.n}</td>
                    <td className="px-2.5 py-1.5">{fmtSci(r.acos099_u)} / <span className="text-exact">{fmtSci(r.acos099_c)}</span></td>
                    <td className="px-2.5 py-1.5">{fmtSci(r.acos11_u)} / <span className="text-exact">{fmtSci(r.acos11_c)}</span></td>
                    <td className="px-2.5 py-1.5">{fmtSci(r.sin_u)} / <span className="text-exact">{fmtSci(r.sin_c)}</span></td>
                    <td className="px-2.5 py-1.5"><span className="text-runge">{fmtSci(r.runge_u)}</span> / <span className="text-exact">{fmtSci(r.runge_c)}</span></td>
                    <td className="px-2.5 py-1.5">{fmtSci(r.rein_u)} / <span className="text-exact">{fmtSci(r.rein_c)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Gráfica original de convergencia */}
        <div className="rounded-sm border border-line bg-bg/80 p-3 text-center">
          <img
            src={imgConvergencia}
            alt="Convergencia Runge vs Chebyshev"
            className="mx-auto max-w-full rounded-sm border border-line/60"
          />
          <p className="mt-2 font-mono text-[11px] text-ink-faint">
            Figura 1 · Comparación experimental de convergencia entre nodos uniformes y nodos de Chebyshev (convergencia-runge-chebyshev.png).
          </p>
        </div>

        {/* 2.1 Análisis de la Subpregunta 1 */}
        <div className="rounded-sm border border-line bg-bg/50 p-4 space-y-2 text-xs leading-relaxed text-ink-dim">
          <span className="font-mono text-[11px] uppercase tracking-wider text-exact">
            2.1. Análisis de la Subpregunta 1 (Divergencia frente a Convergencia)
          </span>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong className="text-ink">Aparición del fenómeno de Runge:</strong> En <Formula tex="f_3(x) = (1+25x^2)^{-1}" /> sobre <Formula tex="[-1, 1]" />, los nodos uniformes alcanzan un mínimo transitorio en <Formula tex="n = 4" /> (0.438) y <strong className="text-runge">divergen desde n = 6</strong> (0.617) hasta <strong className="text-runge">257.21</strong> en <Formula tex="n = 24" />. Chebyshev converge monótonamente hasta <strong className="text-exact">6.95×10⁻³</strong> (mejora de <strong className="text-ink">3.70×10⁴ veces</strong>).
            </li>
            <li>
              <strong className="text-ink">Mapeo tonal y cáusticas:</strong> En Reinhard <Formula tex="[0, 10]" />, Chebyshev alcanza <Formula tex="3.50\times 10^{-7}" /> en <Formula tex="n=24" /> frente a <Formula tex="4.32\times 10^{-5}" /> uniforme (123× mejor). En <Formula tex="\sin(x)" />, Chebyshev mantiene una ventaja de 62× desde <Formula tex="n=16" /> y evita el rebote de <Formula tex="1.13\times 10^{-12}" /> de los nodos uniformes en <Formula tex="n=24" />.
            </li>
            <li>
              <strong className="text-ink">Singularidad en sombreado PBR:</strong> En <Formula tex="\arccos(x)" /> sobre <Formula tex="[-1, 1]" />, la derivada <Formula tex="-(1-x^2)^{-1/2}" /> explota en <Formula tex="\pm 1" /> frenando la convergencia (<Formula tex="4.01\times 10^{-2}" /> en <Formula tex="n=24" />). Al recortar el dominio a <Formula tex="[0, 0.99]" />, Chebyshev recupera convergencia hasta <Formula tex="1.13\times 10^{-4}" /> (12.4× menor que uniforme).
            </li>
          </ul>
        </div>
      </section>

      {/* 3. Experimento 2: Condicionamiento y Estabilidad en Float32 */}
      <section className="rounded-sm border border-line bg-surface p-6 space-y-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-cad">
            3. Experimento 2 · Condicionamiento y Estabilidad en Float32 (Nodos de Chebyshev)
          </span>
          <h3 className="mt-1 font-display text-lg font-medium text-ink">
            Vandermonde vs. Newton vs. Forma Baricéntrica de Lagrange
          </h3>
        </div>

        <div className="overflow-x-auto rounded-sm border border-line bg-bg/70">
          <table className="w-full text-left font-mono text-[11px]">
            <thead>
              <tr className="border-b border-line text-ink-faint">
                <th className="px-2.5 py-2">Caso experimental</th>
                <th className="px-2.5 py-2 text-center">n</th>
                <th className="px-2.5 py-2">κ(V_unif)</th>
                <th className="px-2.5 py-2">κ(V_cheb)</th>
                <th className="px-2.5 py-2 text-runge">Vandermonde (F32)</th>
                <th className="px-2.5 py-2 text-cad">Newton (F32)</th>
                <th className="px-2.5 py-2 text-exact">Baricéntrica (F32)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/50 text-ink-dim">
              {EXP2_ROWS.map((r, i) => (
                <tr key={i} className="hover:bg-surface/60">
                  <td className="px-2.5 py-1.5 text-ink">{r.caso}</td>
                  <td className="px-2.5 py-1.5 text-center">{r.n}</td>
                  <td className="px-2.5 py-1.5">{r.ku}</td>
                  <td className="px-2.5 py-1.5">{r.kc}</td>
                  <td className="px-2.5 py-1.5 text-runge">{r.vand}</td>
                  <td className="px-2.5 py-1.5 text-cad">{r.newt}</td>
                  <td className="px-2.5 py-1.5 text-exact">{r.bari}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-sm border border-line bg-bg/50 p-4 space-y-2 text-xs leading-relaxed text-ink-dim">
          <span className="font-mono text-[11px] uppercase tracking-wider text-cad">
            3.1. Análisis de la Subpregunta 2 (Estabilidad de la Representación)
          </span>
          <p>
            <strong className="text-ink">1. Crecimiento exponencial de κ(V) y colapso en Float32:</strong>{" "}
            En intervalos asimétricos como <Formula tex="[0, 10]" /> (Reinhard) o <Formula tex="[0, 0.99]" /> (<Formula tex="\arccos" />),{" "}
            <Formula tex="\kappa(V)" /> supera <Formula tex="10^8" /> desde <Formula tex="n = 12" />. Como{" "}
            <code className="font-mono">Float32</code> solo tiene ~7 dígitos significativos, la solución monomial diverge hasta{" "}
            <strong className="text-runge">44.57</strong> (Reinhard) y <strong className="text-runge">344.81</strong> (<Formula tex="\arccos" />) en <Formula tex="n = 20" />.
          </p>
          <p>
            <strong className="text-ink">2. Superioridad de Newton y estabilidad baricéntrica:</strong>{" "}
            Newton evita invertir <Formula tex="V" /> y mantiene el error controlado hasta <Formula tex="n = 16" />, aunque en <Formula tex="\arccos" /> (<Formula tex="n=20" />) sube a <Formula tex="2.28\times 10^{-2}" />. La <strong className="text-exact">forma baricéntrica de Lagrange</strong> conserva <Formula tex="3.96\times 10^{-7}" /> (<Formula tex="\sin" />), <Formula tex="4.23\times 10^{-6}" /> (Reinhard) y <Formula tex="3.19\times 10^{-4}" /> (<Formula tex="\arccos" />) en <Formula tex="n = 20" />, casi idénticos a <code className="font-mono">Float64</code>.
          </p>
        </div>
      </section>

      {/* 4. Experimento 3: Techo de Precisión Finita en la Evaluación de Horner */}
      <section className="rounded-sm border border-line bg-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-tangent">
              4. Experimento 3 · Evaluación de Horner en Float64, Float32 y Float16
            </span>
            <h3 className="mt-1 font-display text-lg font-medium text-ink">
              Techo de Precisión Finita y Grado Crítico n*
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {EXP3_FUNCS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setExp3Func(f.id)}
                className={`rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  exp3Func === f.id
                    ? "border-exact bg-exact/15 text-exact"
                    : "border-line bg-bg text-ink-dim hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full rounded-sm border border-line bg-bg/60 p-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={exp3ChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid stroke="#2b2640" strokeDasharray="3 3" />
              <XAxis dataKey="n" stroke="#9ca3af" fontSize={11} />
              <YAxis stroke="#9ca3af" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: "#141124", borderColor: "#332d52", fontSize: "12px" }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line type="monotone" dataKey="f64" name="Float64 (log₁₀)" stroke="#2dd4bf" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="f32" name="Float32 (log₁₀)" stroke="#a855f7" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="f16" name="Float16 (log₁₀)" stroke="#f472b6" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto rounded-sm border border-line bg-bg/70">
          <table className="w-full text-left font-mono text-[11px]">
            <thead>
              <tr className="border-b border-line text-ink-faint">
                <th className="px-2.5 py-2 text-center">n</th>
                <th className="px-2.5 py-2">arccos(x) (F64 / F32 / F16)</th>
                <th className="px-2.5 py-2">sin(x) (F64 / F32 / F16)</th>
                <th className="px-2.5 py-2">Reinhard (F64 / F32 / F16)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/50 text-ink-dim">
              {EXP3_ROWS.map((r) => (
                <tr key={r.n} className="hover:bg-surface/60">
                  <td className="px-2.5 py-1.5 text-center font-semibold text-ink">{r.n}</td>
                  <td className="px-2.5 py-1.5">
                    {fmtSci(r.acos64)} /{" "}
                    <span className={r.critAcos32 ? "font-bold text-cad" : ""}>{fmtSci(r.acos32)}</span> /{" "}
                    <span className={r.crit16 ? "font-bold text-exact" : r.acos16 == null ? "text-runge" : ""}>
                      {fmtSci(r.acos16)}
                    </span>
                  </td>
                  <td className="px-2.5 py-1.5">
                    {fmtSci(r.sin64)} /{" "}
                    <span className={r.critSin32 ? "font-bold text-cad" : ""}>{fmtSci(r.sin32)}</span> /{" "}
                    <span className={r.crit16 ? "font-bold text-exact" : ""}>{fmtSci(r.sin16)}</span>
                  </td>
                  <td className="px-2.5 py-1.5">
                    {fmtSci(r.rein64)} / {fmtSci(r.rein32)} /{" "}
                    <span className={r.crit16 ? "font-bold text-exact" : ""}>{fmtSci(r.rein16)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Gráfica original de condicionamiento y precisión finita */}
        <div className="rounded-sm border border-line bg-bg/80 p-3 text-center">
          <img
            src={imgCondicionamiento}
            alt="Condicionamiento y Precisión Finita"
            className="mx-auto max-w-full rounded-sm border border-line/60"
          />
          <p className="mt-2 font-mono text-[11px] text-ink-faint">
            Figura 2 · Impacto del condicionamiento de Vandermonde y techo de precisión finita en Float16 y Float32 (condicionamiento-y-precision-finita.png).
          </p>
        </div>

        <div className="rounded-sm border border-line bg-bg/50 p-4 space-y-2 text-xs leading-relaxed text-ink-dim">
          <span className="font-mono text-[11px] uppercase tracking-wider text-tangent">
            4.1. Análisis de la Subpregunta 3 (Grado Crítico n*)
          </span>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong className="text-ink">Techo en Float16 (10 bits de mantisa, máx. 65504):</strong> El grado óptimo crítico es <strong className="text-exact">n* = 6</strong> en los tres casos (<Formula tex="2.07\times 10^{-2}" /> en <Formula tex="\arccos" />, <Formula tex="1.47\times 10^{-2}" /> en <Formula tex="\sin" />, <Formula tex="2.64\times 10^{-2}" /> en Reinhard). Desde <Formula tex="n=8" /> el redondeo degrada la curva, y para <Formula tex="\arccos(x)" /> con <Formula tex="n \ge 14" /> ocurre <strong className="text-runge">overflow (nan)</strong>.
            </li>
            <li>
              <strong className="text-ink">Techo en Float32 (23 bits de mantisa):</strong> En <Formula tex="\sin(x)" /> se estanca desde <strong className="text-cad">n* = 12</strong> (<Formula tex="\sim 6.95\times 10^{-6}" />). En <Formula tex="\arccos(x)" /> el óptimo ocurre en <strong className="text-cad">n* = 14–16</strong> (<Formula tex="9.79\times 10^{-4}" />), degradándose a <Formula tex="4.78\times 10^{-2}" /> en <Formula tex="n=20" />.
            </li>
          </ul>
        </div>
      </section>

      {/* 5. Experimento 4: Contraste con Splines Cúbicos por Tramos */}
      <section className="rounded-sm border border-line bg-surface p-6 space-y-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-exact">
            5. Experimento 4 · Contraste con Splines Cúbicos por Tramos
          </span>
          <h3 className="mt-1 font-display text-lg font-medium text-ink">
            Chebyshev Global (n = 8) vs. Splines Cúbicos Naturales (m = 4, 8, 16 tramos)
          </h3>
        </div>

        <div className="overflow-x-auto rounded-sm border border-line bg-bg/70">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-line text-ink-faint">
                <th className="px-3 py-2">Función objetivo</th>
                <th className="px-3 py-2 text-exact">Chebyshev (n = 8)</th>
                <th className="px-3 py-2">Spline cúbico (m = 4)</th>
                <th className="px-3 py-2">Spline cúbico (m = 8)</th>
                <th className="px-3 py-2">Spline cúbico (m = 16)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/50 text-ink-dim">
              <tr>
                <td className="px-3 py-2 text-ink">arccos(x) [0, 0.99]</td>
                <td className="px-3 py-2 font-bold text-exact">1.07×10⁻²</td>
                <td className="px-3 py-2">5.19×10⁻²</td>
                <td className="px-3 py-2">2.56×10⁻²</td>
                <td className="px-3 py-2">1.09×10⁻²</td>
              </tr>
              <tr>
                <td className="px-3 py-2 text-ink">sin(x) [−π, π]</td>
                <td className="px-3 py-2 font-bold text-exact">2.61×10⁻⁴</td>
                <td className="px-3 py-2">1.81×10⁻¹</td>
                <td className="px-3 py-2">7.75×10⁻³</td>
                <td className="px-3 py-2">2.64×10⁻⁴</td>
              </tr>
              <tr>
                <td className="px-3 py-2 text-ink">Reinhard [0, 10]</td>
                <td className="px-3 py-2 font-bold text-exact">7.39×10⁻³</td>
                <td className="px-3 py-2">1.15×10⁻¹</td>
                <td className="px-3 py-2">4.17×10⁻²</td>
                <td className="px-3 py-2">1.03×10⁻²</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs leading-relaxed text-ink-dim">
          Un solo polinomio de Chebyshev de grado 8 iguala o supera la precisión de un <em>spline</em> cúbico de 16 tramos en las tres funciones. Arquitectónicamente en GPU, un <em>spline</em> requiere ramificaciones condicionales o búsquedas en memoria para ubicar el subintervalo de <Formula tex="x" />, penalizando la ejecución SIMD paralela, mientras que Chebyshev de grado 6–8 se evalúa en línea recta con instrucciones aritméticas puras.
        </p>
      </section>
    </div>
  );
}

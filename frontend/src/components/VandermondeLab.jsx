import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Laboratorio de resultados del Módulo 04 (Juan Huertas):
// Vandermonde vs. Newton sobre nodos de Chebyshev de f(x) = 1/(1+25x²),
// leyendo los datos reales generados por scripts/04_vandermonde_float32.py.

function safeLog10(val) {
  if (val == null || !Number.isFinite(val) || val <= 0) return null;
  return Number(Math.log10(val).toFixed(4));
}

function fmtSci(val) {
  if (val == null || !Number.isFinite(val)) return "OVERFLOW";
  return val.toExponential(3);
}

export default function VandermondeLab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [sampleDegree, setSampleDegree] = useState("16");

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/vandermonde_float32.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const meta = data?.metadata;

  // Serie de condicionamiento y error vs grado n (todo en log10).
  const chartRows = useMemo(() => {
    if (!data?.convergence) return [];
    return data.convergence.map((r) => ({
      n: String(r.n),
      logKappa: safeLog10(r.kappa_inf_V),
      vander_f64: safeLog10(r.vandermonde_f64_linf),
      vander_f32: safeLog10(r.vandermonde_f32_linf),
      newton_f64: safeLog10(r.newton_f64_linf),
      newton_f32: safeLog10(r.newton_f32_linf),
    }));
  }, [data]);

  const nCrit = meta?.n_crit_kappa_f32 ?? null;

  const sampleSeries = useMemo(() => {
    const curve = data?.sample_curves?.[sampleDegree];
    if (!curve?.x) return [];
    const clamp = (v) => (v != null && Number.isFinite(v) && Math.abs(v) <= 3 ? v : null);
    return curve.x.map((xv, i) => ({
      x: Number(xv.toFixed(3)),
      exact: curve.exact[i],
      vander_f64: clamp(curve.vandermonde_f64[i]),
      vander_f32: clamp(curve.vandermonde_f32[i]),
      newton_f32: clamp(curve.newton_f32[i]),
    }));
  }, [data, sampleDegree]);

  const sampleDegrees = useMemo(
    () => (data?.sample_curves ? Object.keys(data.sample_curves) : []),
    [data],
  );

  if (error) {
    return (
      <div className="mt-6 rounded-sm border border-runge/50 bg-runge/10 p-4 font-mono text-xs text-runge">
        No se pudo cargar /data/vandermonde_float32.json ({error}). Ejecuta{" "}
        <code>python scripts/04_vandermonde_float32.py</code> para regenerar el dataset.
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mt-6 rounded-sm border border-line bg-surface p-4 font-mono text-xs text-ink-dim">
        Cargando dataset de M04…
      </div>
    );
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-line bg-surface p-4">
        <div className="font-mono text-xs text-ink-dim">
          <span className="text-ink">Grado crítico binary32:</span>{" "}
          <strong className="text-runge">n ≈ {nCrit ?? "—"}</strong> — a partir de ahí{" "}
          κ∞(V)·ε₃₂ ≥ 1 (ε₃₂ ≈ {meta?.f32_epsilon?.toExponential(2)}).
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`${import.meta.env.BASE_URL}data/vandermonde_float32.csv`}
            download="vandermonde_float32.csv"
            className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-bg px-3 py-1.5 font-mono text-xs text-ink hover:border-exact"
          >
            <Download size={13} className="text-exact" />
            Descargar CSV
          </a>
          <a
            href={`${import.meta.env.BASE_URL}data/vandermonde_float32.json`}
            download="vandermonde_float32.json"
            className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-bg px-3 py-1.5 font-mono text-xs text-ink hover:border-cad"
          >
            <Download size={13} className="text-cad" />
            Descargar JSON
          </a>
        </div>
      </div>

      {/* Gráfica 1: crecimiento del número de condición κ∞(V) vs n */}
      <div className="mt-6 rounded-sm border border-line bg-surface p-5">
        <h3 className="font-display text-base font-medium text-ink">
          1. Explosión del Condicionamiento de Vandermonde{" "}
          <span className="font-mono text-xs text-ink-dim">
            log₁₀(κ∞(V)) vs. grado n · umbral binary32 en log₁₀(1/ε₃₂) ≈ 6.92
          </span>
        </h3>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartRows} margin={{ top: 10, right: 20, left: 4, bottom: 8 }}>
              <CartesianGrid stroke="#1f2e43" strokeDasharray="3 3" />
              <XAxis dataKey="n" stroke="#8da0b8" tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} />
              <YAxis stroke="#8da0b8" tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0e1520",
                  borderColor: "#1f2e43",
                  fontFamily: "IBM Plex Mono",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontFamily: "IBM Plex Mono", fontSize: "11px" }} />
              <ReferenceLine
                y={safeLog10(1 / (meta?.f32_epsilon || 1.19e-7))}
                stroke="#f43f5e"
                strokeDasharray="5 4"
                label={{ value: "piso Float32", fill: "#f43f5e", fontSize: 10, position: "insideTopRight" }}
              />
              <Line type="monotone" dataKey="logKappa" name="log₁₀ κ∞(V)" stroke="#fb7185" strokeWidth={2.2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Gráfica 2: error verdadero de ambos métodos en F32 y F64 */}
        <div className="rounded-sm border border-line bg-surface p-5">
          <h3 className="font-display text-base font-medium text-ink">
            2. Error Verdadero ‖f − pₙ‖∞ · Vandermonde vs. Newton
          </h3>
          <p className="mt-1 font-mono text-[11px] text-ink-dim">
            log₁₀(error) — en Float64 ambos convergen; en Float32 colapsan tras n_crit
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartRows} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid stroke="#1f2e43" strokeDasharray="3 3" />
                <XAxis dataKey="n" stroke="#8da0b8" tick={{ fontSize: 10, fontFamily: "IBM Plex Mono" }} />
                <YAxis stroke="#8da0b8" tick={{ fontSize: 10, fontFamily: "IBM Plex Mono" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0e1520",
                    borderColor: "#1f2e43",
                    fontFamily: "IBM Plex Mono",
                    fontSize: "11px",
                  }}
                />
                <Legend wrapperStyle={{ fontFamily: "IBM Plex Mono", fontSize: "10px" }} />
                {nCrit != null && (
                  <ReferenceLine x={String(nCrit)} stroke="#f59e0b" strokeDasharray="4 3" label={{ value: "n_crit", fill: "#f59e0b", fontSize: 10 }} />
                )}
                <Line type="monotone" dataKey="vander_f64" name="Vandermonde F64" stroke="#38bdf8" strokeWidth={2} dot={{ r: 2.5 }} />
                <Line type="monotone" dataKey="newton_f64" name="Newton F64" stroke="#34d399" strokeWidth={2} dot={{ r: 2.5 }} />
                <Line connectNulls={false} type="monotone" dataKey="vander_f32" name="Vandermonde F32" stroke="#fb7185" strokeDasharray="4 3" strokeWidth={2} dot={{ r: 2.5 }} />
                <Line connectNulls={false} type="monotone" dataKey="newton_f32" name="Newton F32" stroke="#f43f5e" strokeDasharray="2 2" strokeWidth={2} dot={{ r: 2.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfica 3: reconstrucción espacial de la curva */}
        <div className="rounded-sm border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-medium text-ink">
                3. Reconstrucción de la Curva (Decimal 80)
              </h3>
              <p className="mt-0.5 font-mono text-[11px] text-ink-dim">
                Comparativa espacial (recortada en |y| ≤ 3)
              </p>
            </div>
            <div className="flex gap-1 font-mono text-[11px]">
              {sampleDegrees.map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setSampleDegree(deg)}
                  className={`rounded-sm border px-2 py-0.5 ${
                    sampleDegree === deg
                      ? "border-cad bg-cad/15 text-ink"
                      : "border-line text-ink-dim"
                  }`}
                >
                  n={deg}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sampleSeries} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid stroke="#1f2e43" strokeDasharray="3 3" />
                <XAxis dataKey="x" stroke="#8da0b8" tick={{ fontSize: 10, fontFamily: "IBM Plex Mono" }} />
                <YAxis stroke="#8da0b8" tick={{ fontSize: 10, fontFamily: "IBM Plex Mono" }} domain={[-0.6, 1.8]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0e1520",
                    borderColor: "#1f2e43",
                    fontFamily: "IBM Plex Mono",
                    fontSize: "11px",
                  }}
                />
                <Legend wrapperStyle={{ fontFamily: "IBM Plex Mono", fontSize: "10px" }} />
                <Line type="monotone" dataKey="exact" name="Exacta" stroke="#34d399" strokeDasharray="4 3" strokeWidth={2} dot={false} />
                <Line connectNulls={false} type="monotone" dataKey="vander_f64" name="Vander F64" stroke="#38bdf8" strokeWidth={1.8} dot={false} />
                <Line connectNulls={false} type="monotone" dataKey="vander_f32" name="Vander F32" stroke="#fb7185" strokeWidth={1.6} dot={false} />
                <Line connectNulls={false} type="monotone" dataKey="newton_f32" name="Newton F32" stroke="#f43f5e" strokeDasharray="3 3" strokeWidth={1.6} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tabla científica completa */}
      <div className="mt-6 overflow-x-auto rounded-sm border border-line bg-surface">
        <table className="w-full border-collapse text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-line bg-surface-2 text-ink-dim">
              <th className="px-3 py-2.5">n</th>
              <th className="px-3 py-2.5 text-runge">κ∞(V)</th>
              <th className="px-3 py-2.5 text-tangent">κ·ε₃₂</th>
              <th className="px-3 py-2.5 text-cad">Vander F64</th>
              <th className="px-3 py-2.5 text-runge">Vander F32</th>
              <th className="px-3 py-2.5 text-exact">Newton F64</th>
              <th className="px-3 py-2.5 text-exact">Newton F32</th>
              <th className="px-3 py-2.5 text-ink-dim">Residuo F64</th>
              <th className="px-3 py-2.5 text-ink-dim">κ·ε₃₂ ≥ 1</th>
            </tr>
          </thead>
          <tbody>
            {data.convergence.map((r) => {
              const unstable = r.kappa_exceeds_f32;
              return (
                <tr
                  key={r.n}
                  className={`border-b border-line/60 hover:bg-bg/50 ${
                    r.n === nCrit ? "bg-tangent/5" : ""
                  }`}
                >
                  <td className="px-3 py-2 text-ink">{r.n}</td>
                  <td className="px-3 py-2 text-ink">{fmtSci(r.kappa_inf_V)}</td>
                  <td className="px-3 py-2 text-ink">{fmtSci(r.kappa_eps32_product)}</td>
                  <td className="px-3 py-2 text-ink">{fmtSci(r.vandermonde_f64_linf)}</td>
                  <td className="px-3 py-2 text-ink">{fmtSci(r.vandermonde_f32_linf)}</td>
                  <td className="px-3 py-2 text-ink">{fmtSci(r.newton_f64_linf)}</td>
                  <td className="px-3 py-2">
                    {r.newton_f32_linf == null ? (
                      <span className="rounded-sm border border-runge/50 bg-runge/15 px-1.5 py-0.5 text-[10px] text-runge">
                        OVERFLOW
                      </span>
                    ) : (
                      <span className={r.newton_f32_linf > 1 ? "text-runge" : "text-ink"}>
                        {fmtSci(r.newton_f32_linf)}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-ink-dim">{fmtSci(r.vandermonde_residual_f64)}</td>
                  <td className="px-3 py-2">
                    {unstable ? (
                      <span className="rounded-sm border border-runge/50 bg-runge/15 px-1.5 py-0.5 text-[10px] text-runge">
                        SÍ
                      </span>
                    ) : (
                      <span className="text-ink-faint">no</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

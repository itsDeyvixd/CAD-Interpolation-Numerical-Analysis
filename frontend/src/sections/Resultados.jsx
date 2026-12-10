import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download, FlaskConical } from "lucide-react";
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
import ModuleSwitcher from "../components/ModuleSwitcher.jsx";
import Section from "../components/Section.jsx";
import { MODULE_CONTENT } from "../lib/moduleContent.js";
import { useActiveModule } from "../lib/useActiveModule.js";

function safeLog10(val) {
  if (val == null || !Number.isFinite(val) || val <= 0) return null;
  return Number(Math.log10(val).toFixed(4));
}

function fmtSci(val) {
  if (val == null || !Number.isFinite(val)) return "OVERFLOW";
  return val.toExponential(3);
}

export default function Resultados() {
  const { activeId, activeModule, setActiveModule } = useActiveModule();
  const content = MODULE_CONTENT[activeId];

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (activeId !== "splines") return;
    let active = true;
    fetch("/data/runge_splines.json")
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
  }, [activeId]);

  const chartRows = useMemo(() => {
    if (!data?.convergence) return [];
    return data.convergence.map((r) => ({
      n: r.n,
      lagrange_f64: safeLog10(r.lagrange_f64_linf),
      newton_f32: safeLog10(r.newton_f32_linf),
      natural_f64: safeLog10(r.natural_spline_f64_linf),
      clamped_f64: safeLog10(r.clamped_spline_f64_linf),
      clamped_f32: safeLog10(r.clamped_spline_f32_linf),
    }));
  }, [data]);

  return (
    <Section
      id="resultados"
      index="02"
      title={`Resultados · ${activeModule.code}: ${activeModule.shortTitle}`}
      subtitle={`Evaluación frente a referencia exacta Decimal(80) — Responsable: ${activeModule.author}.`}
      accent={activeModule.accent}
      variant="page"
    >
      <ModuleSwitcher activeId={activeId} onSelect={setActiveModule} />

      {activeId === "splines" ? (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-line bg-surface p-4">
            <div className="font-mono text-xs text-ink-dim">
              Dataset activo:{" "}
              <span className="text-ink">01_runge_splines.py → runge_splines.json</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/data/runge_splines.csv"
                download="runge_splines.csv"
                className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-bg px-3 py-1.5 font-mono text-xs text-ink hover:border-exact"
              >
                <Download size={13} className="text-exact" />
                Descargar CSV
              </a>
              <a
                href="/data/runge_splines.json"
                download="runge_splines.json"
                className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-bg px-3 py-1.5 font-mono text-xs text-ink hover:border-cad"
              >
                <Download size={13} className="text-cad" />
                Descargar JSON
              </a>
            </div>
          </div>

          {error && (
            <div className="mt-6 rounded-sm border border-runge/50 bg-runge/10 p-4 font-mono text-xs text-runge">
              No se pudo cargar /data/runge_splines.json ({error}). Ejecuta{" "}
              <code>python scripts/01_runge_splines.py</code>.
            </div>
          )}

          {data && (
            <>
              <div className="mt-6 rounded-sm border border-line bg-surface p-5">
                <h3 className="font-display text-base font-medium text-ink">
                  Convergencia de Runge vs. Splines:{" "}
                  <span className="font-mono text-xs text-ink-dim">
                    log₁₀(‖f − pₙ‖∞) respecto al grado / número de segmentos n
                  </span>
                </h3>
                <div className="mt-4 h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartRows} margin={{ top: 10, right: 20, left: 4, bottom: 8 }}>
                      <CartesianGrid stroke="#1f2e43" strokeDasharray="3 3" />
                      <XAxis
                        dataKey="n"
                        stroke="#8da0b8"
                        tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
                        label={{ value: "n (grado / subintervalos)", position: "insideBottom", offset: -4, fill: "#8da0b8", fontSize: 11 }}
                      />
                      <YAxis
                        stroke="#8da0b8"
                        tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
                        label={{ value: "log10(error)", angle: -90, position: "insideLeft", fill: "#8da0b8", fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0e1520",
                          borderColor: "#1f2e43",
                          fontFamily: "IBM Plex Mono",
                          fontSize: "12px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontFamily: "IBM Plex Mono", fontSize: "11px" }} />
                      <Line type="monotone" dataKey="lagrange_f64" name="Global (Float64)" stroke="#f43f5e" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="newton_f32" name="Newton (Float32)" stroke="#fb7185" strokeDasharray="4 4" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="natural_f64" name="Spline Natural (Float64)" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="clamped_f64" name="Spline Clamped (Float64)" stroke="#38bdf8" strokeWidth={2.2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="clamped_f32" name="Spline Clamped (Float32)" stroke="#34d399" strokeDasharray="4 3" strokeWidth={2} dot={{ r: 2.5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-6 overflow-x-auto rounded-sm border border-line bg-surface">
                <table className="w-full border-collapse text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-line bg-surface-2 text-ink-dim">
                      <th className="px-3 py-2.5">n</th>
                      <th className="px-3 py-2.5">h = 2/n</th>
                      <th className="px-3 py-2.5 text-runge">Global F64</th>
                      <th className="px-3 py-2.5 text-runge">Newton F32</th>
                      <th className="px-3 py-2.5 text-tangent">Nat. Spline F64</th>
                      <th className="px-3 py-2.5 text-cad">Clamped F64</th>
                      <th className="px-3 py-2.5 text-exact">Clamped F32</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.convergence.map((r) => (
                      <tr key={r.n} className="border-b border-line/60 hover:bg-bg/50">
                        <td className="px-3 py-2 text-ink">{r.n}</td>
                        <td className="px-3 py-2 text-ink-dim">{r.h.toFixed(4)}</td>
                        <td className="px-3 py-2 text-ink">{fmtSci(r.lagrange_f64_linf)}</td>
                        <td className="px-3 py-2 text-ink">{fmtSci(r.newton_f32_linf)}</td>
                        <td className="px-3 py-2 text-ink">{fmtSci(r.natural_spline_f64_linf)}</td>
                        <td className="px-3 py-2 text-ink">{fmtSci(r.clamped_spline_f64_linf)}</td>
                        <td className="px-3 py-2 text-ink">{fmtSci(r.clamped_spline_f32_linf)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      ) : (
        <div className="mt-6 rounded-sm border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-2.5">
              <FlaskConical size={18} style={{ color: `var(--color-${activeModule.accent})` }} />
              <div>
                <h3 className="font-display text-lg font-medium text-ink">
                  {activeModule.code} · {activeModule.title}
                </h3>
                <p className="font-mono text-xs text-ink-dim">
                  Responsable: {activeModule.author} · Dataset esperado: {content.placeholder.dataset}
                </p>
              </div>
            </div>
            <span className="rounded-sm border border-tangent/40 bg-tangent/10 px-2.5 py-1 font-mono text-xs text-tangent">
              Placeholder Paso 2
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-sm border border-line bg-bg/70 p-4">
              <span className="font-mono text-xs text-cad">Diseño del Experimento</span>
              <dl className="mt-3 space-y-2 font-mono text-xs">
                <div>
                  <dt className="text-ink-faint">Función / Objetivo analítico:</dt>
                  <dd className="text-ink">{activeModule.analyticalTarget}</dd>
                </div>
                <div>
                  <dt className="text-ink-faint">Comparativa:</dt>
                  <dd className="text-ink-dim">{activeModule.comparison}</dd>
                </div>
                <div>
                  <dt className="text-ink-faint">Script generador:</dt>
                  <dd className="text-exact">python {content.placeholder.script}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-sm border border-line bg-bg/70 p-4">
              <span className="font-mono text-xs text-exact">Series y Tablas a Renderizar</span>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-dim">
                {content.placeholder.plannedMetrics.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="text-cad">▸</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 font-mono text-xs">
            <Link
              to={`/intuicion?modulo=${activeId}`}
              className="text-ink-dim hover:text-ink"
            >
              ← Volver al marco teórico de {activeModule.code}
            </Link>
            <Link
              to={`/conclusiones?modulo=${activeId}`}
              className="inline-flex items-center gap-1.5 text-cad hover:underline"
            >
              Ver conclusiones de {activeModule.code}
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      )}
    </Section>
  );
}

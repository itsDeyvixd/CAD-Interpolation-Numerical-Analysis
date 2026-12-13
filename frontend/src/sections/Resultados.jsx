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
import ChebyshevLab from "../components/ChebyshevLab.jsx";
import ModuleSwitcher from "../components/ModuleSwitcher.jsx";
import Section from "../components/Section.jsx";
import VandermondeLab from "../components/VandermondeLab.jsx";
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
  const [profileKey, setProfileKey] = useState("runge");
  const [sampleDegree, setSampleDegree] = useState("10");

  useEffect(() => {
    if (activeId !== "splines") return;
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/runge_splines.json`)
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

  const activeProfile = useMemo(() => {
    if (!data) return null;
    if (data.profiles && data.profiles[profileKey]) {
      return data.profiles[profileKey];
    }
    return {
      label: "Runge clásica",
      exact_endpoints: data.metadata?.exact_endpoints,
      convergence: data.convergence || [],
      sample_curves: data.sample_curves || {},
    };
  }, [data, profileKey]);

  const chartRows = useMemo(() => {
    if (!activeProfile?.convergence) return [];
    return activeProfile.convergence.map((r) => ({
      n: String(r.n),
      logH: Number(Math.log10(r.h).toFixed(4)),
      lagrange_f64: safeLog10(r.lagrange_f64_linf),
      newton_f32: safeLog10(r.newton_f32_linf),
      natural_f64: safeLog10(r.natural_spline_f64_linf),
      clamped_f64: safeLog10(r.clamped_spline_f64_linf),
      clamped_f32: safeLog10(r.clamped_spline_f32_linf),
      not_a_knot_f64: safeLog10(r.not_a_knot_f64_linf),
    }));
  }, [activeProfile]);

  const sampleSeries = useMemo(() => {
    const curves = activeProfile?.sample_curves?.[sampleDegree];
    if (!curves?.x) return [];
    return curves.x.map((xv, i) => ({
      x: Number(xv.toFixed(3)),
      exact: curves.exact[i],
      lagrange_f64:
        curves.lagrange_f64[i] != null && Math.abs(curves.lagrange_f64[i]) <= 3
          ? curves.lagrange_f64[i]
          : null,
      natural_f64: curves.natural_f64[i],
      clamped_f64: curves.clamped_f64[i],
    }));
  }, [activeProfile, sampleDegree]);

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

      {activeId === "vandermonde" ? (
        <VandermondeLab />
      ) : activeId === "chebyshev" ? (
        <ChebyshevLab />
      ) : activeId === "splines" ? (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-line bg-surface p-4">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="text-ink-dim">Perfil analítico:</span>
              <button
                type="button"
                onClick={() => setProfileKey("runge")}
                className={`rounded-sm border px-2.5 py-1 transition-colors ${
                  profileKey === "runge"
                    ? "border-exact bg-exact/15 text-ink"
                    : "border-line bg-bg text-ink-dim hover:text-ink"
                }`}
              >
                f₁: Runge clásica
              </button>
              <button
                type="button"
                onClick={() => setProfileKey("cad_profile")}
                className={`rounded-sm border px-2.5 py-1 transition-colors ${
                  profileKey === "cad_profile"
                    ? "border-tangent bg-tangent/15 text-ink"
                    : "border-line bg-bg text-ink-dim hover:text-ink"
                }`}
              >
                f₂: Silueta CAD + cos(πx)
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={`${import.meta.env.BASE_URL}data/runge_splines.csv`}
                download="runge_splines.csv"
                className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-bg px-3 py-1.5 font-mono text-xs text-ink hover:border-exact"
              >
                <Download size={13} className="text-exact" />
                Descargar CSV
              </a>
              <a
                href={`${import.meta.env.BASE_URL}data/runge_splines.json`}
                download="runge_splines.json"
                className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-bg px-3 py-1.5 font-mono text-xs text-ink hover:border-cad"
              >
                <Download size={13} className="text-cad" />
                Descargar JSON
              </a>
            </div>
          </div>

          {activeProfile?.exact_endpoints && (
            <div className="mt-3 flex flex-wrap gap-4 rounded-sm border border-line bg-bg/70 px-4 py-2 font-mono text-[11px] text-ink-dim">
              <span>
                f&apos;(-1) = <strong className="text-ink">{activeProfile.exact_endpoints.f_prime_minus_1.toFixed(5)}</strong>
              </span>
              <span>
                f&apos;(1) = <strong className="text-ink">{activeProfile.exact_endpoints.f_prime_plus_1.toFixed(5)}</strong>
              </span>
              <span>
                f&apos;&apos;(-1) = <strong className="text-tangent">{activeProfile.exact_endpoints.f_second_minus_1.toFixed(4)}</strong>
              </span>
              <span>
                f&apos;&apos;(1) = <strong className="text-tangent">{activeProfile.exact_endpoints.f_second_plus_1.toFixed(4)}</strong>
              </span>
              <span className="ml-auto text-ink-faint">Malla evaluación: {data?.metadata?.eval_grid_points} pts</span>
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-sm border border-runge/50 bg-runge/10 p-4 font-mono text-xs text-runge">
              No se pudo cargar /data/runge_splines.json ({error}). Ejecuta{" "}
              <code>python scripts/01_runge_splines.py</code>.
            </div>
          )}

          {activeProfile && (
            <>
              {/* Gráfica 1: Convergencia global log10(error) vs n */}
              <div className="mt-6 rounded-sm border border-line bg-surface p-5">
                <h3 className="font-display text-base font-medium text-ink">
                  1. Divergencia Polinomial Global vs. Convergencia de Splines{" "}
                  <span className="font-mono text-xs text-ink-dim">
                    log₁₀(‖f − pₙ‖∞) · (Newton F32 desborda en n ≥ 96)
                  </span>
                </h3>
                <div className="mt-4 h-76 w-full">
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
                      <Line connectNulls={false} type="monotone" dataKey="lagrange_f64" name="Global (Float64)" stroke="#f43f5e" strokeWidth={2} dot={{ r: 3 }} />
                      <Line connectNulls={false} type="monotone" dataKey="newton_f32" name="Newton (Float32)" stroke="#fb7185" strokeDasharray="4 4" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="natural_f64" name="Spline Natural (Float64)" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="clamped_f64" name="Spline Clamped (Float64)" stroke="#38bdf8" strokeWidth={2.2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="clamped_f32" name="Spline Clamped (Float32)" stroke="#34d399" strokeDasharray="4 3" strokeWidth={2} dot={{ r: 2.5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gráfica 2 y 3 en cuadrícula */}
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Gráfica 2: Escala Log-Log para orden O(h^4) vs O(h^2) y piso Float32 */}
                <div className="rounded-sm border border-line bg-surface p-5">
                  <h3 className="font-display text-base font-medium text-ink">
                    2. Orden de Convergencia y Piso Float32
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-ink-dim">
                    log₁₀(‖f − S‖∞) vs. log₁₀(h) — Clamped O(h⁴) vs. Natural O(h²)
                  </p>
                  <div className="mt-4 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartRows} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                        <CartesianGrid stroke="#1f2e43" strokeDasharray="3 3" />
                        <XAxis dataKey="logH" stroke="#8da0b8" tick={{ fontSize: 10, fontFamily: "IBM Plex Mono" }} />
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
                        <Line type="monotone" dataKey="natural_f64" name="Natural F64" stroke="#f59e0b" strokeWidth={2} dot={{ r: 2.5 }} />
                        <Line type="monotone" dataKey="clamped_f64" name="Clamped F64" stroke="#38bdf8" strokeWidth={2.2} dot={{ r: 2.5 }} />
                        <Line type="monotone" dataKey="clamped_f32" name="Clamped F32" stroke="#34d399" strokeDasharray="3 3" strokeWidth={2} dot={{ r: 2 }} />
                        <Line type="monotone" dataKey="not_a_knot_f64" name="Not-a-Knot F64" stroke="#a78bfa" strokeDasharray="4 2" strokeWidth={1.8} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gráfica 3: Perfil muestreado desde Decimal(80) */}
                <div className="rounded-sm border border-line bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-medium text-ink">
                        3. Reconstrucción de Curva (Decimal 80)
                      </h3>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-dim">
                        Comparativa espacial (recortada en |y| ≤ 3)
                      </p>
                    </div>
                    <div className="flex gap-1 font-mono text-[11px]">
                      {["6", "10", "14", "20"].map((deg) => (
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
                        <Line connectNulls={false} type="monotone" dataKey="lagrange_f64" name="Global F64" stroke="#f43f5e" strokeWidth={1.6} dot={false} />
                        <Line type="monotone" dataKey="natural_f64" name="Natural F64" stroke="#f59e0b" strokeWidth={1.6} dot={false} />
                        <Line type="monotone" dataKey="clamped_f64" name="Clamped F64" stroke="#38bdf8" strokeWidth={2} dot={false} />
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
                      <th className="px-3 py-2.5">h</th>
                      <th className="px-3 py-2.5 text-runge">Global F64</th>
                      <th className="px-3 py-2.5 text-runge">Newton F32</th>
                      <th className="px-3 py-2.5 text-tangent">Natural F64</th>
                      <th className="px-3 py-2.5 text-cad">Clamped F64</th>
                      <th className="px-3 py-2.5 text-exact">Clamped F32</th>
                      <th className="px-3 py-2.5 text-ink">Not-a-Knot F64</th>
                      <th className="px-3 py-2.5 text-cad">α(Clamp)</th>
                      <th className="px-3 py-2.5 text-ink-dim">FLOPs (Thomas / Newt)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeProfile.convergence.map((r) => (
                      <tr key={r.n} className="border-b border-line/60 hover:bg-bg/50">
                        <td className="px-3 py-2 text-ink">{r.n}</td>
                        <td className="px-3 py-2 text-ink-dim">{r.h.toFixed(4)}</td>
                        <td className="px-3 py-2 text-ink">{fmtSci(r.lagrange_f64_linf)}</td>
                        <td className="px-3 py-2">
                          {r.newton_f32_linf == null ? (
                            <span className="rounded-sm border border-runge/50 bg-runge/15 px-1.5 py-0.5 text-[10px] text-runge">
                              OVERFLOW
                            </span>
                          ) : (
                            <span className="text-ink">{fmtSci(r.newton_f32_linf)}</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-ink">{fmtSci(r.natural_spline_f64_linf)}</td>
                        <td className="px-3 py-2 text-ink">{fmtSci(r.clamped_spline_f64_linf)}</td>
                        <td className="px-3 py-2 text-ink">{fmtSci(r.clamped_spline_f32_linf)}</td>
                        <td className="px-3 py-2 text-ink">{fmtSci(r.not_a_knot_f64_linf)}</td>
                        <td className="px-3 py-2 text-cad">
                          {r.order_clamped_f64 == null ? "—" : r.order_clamped_f64.toFixed(2)}
                        </td>
                        <td className="px-3 py-2 text-ink-dim">
                          {r.flops_thomas_clamped} / {r.flops_newton_setup}
                        </td>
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

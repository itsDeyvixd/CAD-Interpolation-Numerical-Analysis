import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ModuleSwitcher from "../components/ModuleSwitcher.jsx";
import Section from "../components/Section.jsx";
import { MODULE_CONTENT } from "../lib/moduleContent.js";
import { MODULES } from "../lib/sections.js";
import { useActiveModule } from "../lib/useActiveModule.js";

export default function Conclusiones() {
  const { activeId, activeModule, setActiveModule } = useActiveModule();
  const content = MODULE_CONTENT[activeId];

  return (
    <Section
      id="conclusiones"
      index="03"
      title={`Conclusiones · ${activeModule.code}: ${activeModule.shortTitle}`}
      subtitle={`Conexión entre los hallazgos numéricos de ${activeModule.author} y los motores gráficos, CAD y shaders en tiempo real.`}
      accent={activeModule.accent}
      variant="page"
    >
      <ModuleSwitcher activeId={activeId} onSelect={setActiveModule} />

      {/* Conclusión enfocada en el módulo activo */}
      <div className="mt-6 rounded-sm border border-cad/50 bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="font-mono text-xs uppercase tracking-wider"
            style={{ color: `var(--color-${activeModule.accent})` }}
          >
            {activeModule.code} · {activeModule.author} — {content.conclusion.headline}
          </span>
          <span className="font-mono text-[11px] text-ink-faint">
            {activeModule.status}
          </span>
        </div>
        <p className="mt-3 text-base leading-relaxed text-ink">
          {content.conclusion.summary}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {content.conclusion.engines.map((eng) => (
            <article
              key={eng.title}
              className="rounded-sm border border-line bg-bg/70 p-4"
            >
              <h3 className="font-display text-base font-medium text-ink">
                {eng.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-dim">
                {eng.detail}
              </p>
            </article>
          ))}
        </div>

        {activeId === "chebyshev" && (
          <div className="mt-5 space-y-3 border-t border-line pt-5">
            <span className="font-mono text-xs uppercase tracking-wider text-exact">
              Discusión General, Respuesta a la Pregunta Principal y Aprendizajes (M03)
            </span>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-dim">
              <li>
                <strong className="text-ink">Nodos de Chebyshev frente a uniformes:</strong> Los nodos de Chebyshev superan consistentemente a los uniformes en norma del máximo sobre intervalos acotados, eliminando la divergencia de Runge (reduciendo el error en <strong className="text-exact">3.70×10⁴ veces</strong> para n = 24) y acelerando la convergencia en curvas suaves de mapeo tonal y cáusticas. En arccos(x) sobre [−1, 1], la singularidad en ±1 exige recortar el dominio a [0, 0.99] o factorizar √(1 − x).
              </li>
              <li>
                <strong className="text-ink">Condicionamiento de la representación:</strong> Resolver Vandermonde es inviable en Float32 más allá de n = 8–10 por el crecimiento exponencial de κ(V). Newton es adecuado para grados bajos y medios, mientras la forma baricéntrica de Lagrange preserva estabilidad hasta n = 20.
              </li>
              <li>
                <strong className="text-ink">Grado máximo útil en GPU:</strong> En Float16 el grado óptimo es <strong className="text-exact">n* = 6</strong> (con overflow desde n ≥ 14 en derivadas pronunciadas). En Float32 el piso de redondeo se alcanza entre <strong className="text-cad">n* = 10 y 14</strong>, coincidiendo con la práctica industrial de shaders (Macklin y Drobot) de evaluar polinomios de grado bajo (n = 3 a 6) con el esquema de Horner.
              </li>
            </ol>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 font-mono text-xs">
          <Link
            to={`/resultados?modulo=${activeId}`}
            className="text-ink-dim hover:text-ink"
          >
            ← Revisar datos de {activeModule.code}
          </Link>
          <Link
            to={`/uso-ia?modulo=${activeId}`}
            className="inline-flex items-center gap-1.5 text-cad hover:underline"
          >
            Ir a bitácora IA de {activeModule.code}
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* Síntesis global de la pregunta orientadora */}
      <div className="mt-8 rounded-sm border border-line bg-surface/70 p-6">
        <span className="font-mono text-xs uppercase tracking-wider text-exact">
          Respuesta Integrada a la Pregunta Orientadora
        </span>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-dim">
          Un motor gráfico logra dibujar curvas suaves y animaciones exactas en{" "}
          <span className="font-mono text-runge">Float32</span> porque sustituye la
          extrapolación polinomial global por{" "}
          <strong className="font-medium text-ink">
            localidad geométrica y bases bien condicionadas
          </strong>
          : splines cúbicos por tramos (<span className="font-mono text-cad">M01</span>),
          Hermite cúbico para keyframes (<span className="font-mono text-tangent">M02</span>),
          nodos de Chebyshev en shaders (<span className="font-mono text-exact">M03</span>) y
          evaluación anidada frente a Vandermonde (<span className="font-mono text-runge">M04</span>).
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {MODULES.filter((m) => m.id !== activeId).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveModule(m.id)}
              className="rounded-sm border border-line bg-bg px-3 py-1 font-mono text-xs text-ink-dim hover:border-cad/50 hover:text-ink"
            >
              Cambiar a {m.code} ({m.shortTitle})
            </button>
          ))}
        </div>
      </div>
    </Section>
  );
}

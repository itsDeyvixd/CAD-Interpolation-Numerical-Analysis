import { motion } from "framer-motion";
import { ArrowRight, Cpu, Compass, Sigma, Users } from "lucide-react";
import { Link } from "react-router-dom";
import BlueprintGrid from "../components/BlueprintGrid.jsx";
import ModuleMatrix from "../components/ModuleMatrix.jsx";
import { MODULES } from "../lib/sections.js";
import { useActiveModule } from "../lib/useActiveModule.js";

export default function Inicio() {
  const { activeId } = useActiveModule();

  return (
    <section
      id="inicio"
      className="relative overflow-hidden px-6 pb-20 pt-16 sm:px-10 lg:px-16 lg:py-20"
    >
      <BlueprintGrid />

      <div className="relative mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          {/* Franja de identidad institucional + equipo con igual jerarquía visual */}
          <div className="flex flex-col gap-3">
            <div className="inline-flex w-fit items-center gap-2 rounded-sm border border-cad/50 bg-surface/95 px-3.5 py-1.5 font-mono text-xs text-cad">
              <Compass size={14} />
              <span>Universidad Nacional de Colombia · Curso: Análisis Numérico</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-sm border border-line bg-surface/95 px-3.5 py-1.5 font-mono text-xs text-ink">
                <Users size={14} className="text-exact" />
                <span className="text-ink-dim">Investigadores:</span>
              </div>
              {MODULES.map((m) => (
                <Link
                  key={m.id}
                  to={`/intuicion?modulo=${m.id}`}
                  className="inline-flex items-center gap-2 rounded-sm border border-line bg-surface/95 px-3.5 py-1.5 font-mono text-xs text-ink transition-colors hover:border-cad/60 hover:bg-surface-2"
                >
                  <span style={{ color: `var(--color-${m.accent})` }}>{m.code}</span>
                  <span>{m.author}</span>
                </Link>
              ))}
            </div>
          </div>

          <h1 className="mt-6 max-w-4xl text-balance font-display text-3xl font-medium leading-[1.12] text-ink sm:text-4xl lg:text-5xl">
            ¿Cómo logra un motor gráfico dibujar curvas suaves, fuentes
            tipográficas y animaciones precisas sin que los polinomios
            &lsquo;exploten&rsquo; ni colapsen en{" "}
            <span className="font-mono text-runge">Float32</span>?
          </h1>

          <p className="mt-5 max-w-3xl text-base leading-relaxed text-ink-dim">
            Investigación experimental sobre interpolación y aproximación de
            funciones en Gráficos por Computadora, Diseño CAD y Animación.
            Cada método se contrasta contra{" "}
            <strong className="font-medium text-ink">
              funciones analíticas exactas conocidas
            </strong>{" "}
            (<span className="font-mono text-xs text-exact">Decimal(80)</span>),
            midiendo norma infinito{" "}
            <span className="font-mono text-xs text-ink">‖f − pₙ‖∞</span>,
            condicionamiento <span className="font-mono text-xs text-tangent">κ(V)</span> y
            aritmética IEEE 754{" "}
            <span className="font-mono text-xs text-runge">binary32</span> vs.{" "}
            <span className="font-mono text-xs text-cad">binary64</span>.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to={`/intuicion?modulo=${activeId}`}
              className="inline-flex items-center gap-2 rounded-sm border border-cad bg-cad/15 px-4 py-2.5 font-mono text-xs font-medium text-ink transition-colors hover:bg-cad/25"
            >
              <Sigma size={15} className="text-cad" />
              Explorar Intuición y Laboratorio SVG
              <ArrowRight size={14} />
            </Link>
            <Link
              to={`/resultados?modulo=${activeId}`}
              className="inline-flex items-center gap-2 rounded-sm border border-line bg-surface px-4 py-2.5 font-mono text-xs text-ink-dim transition-colors hover:border-exact/50 hover:text-ink"
            >
              <Cpu size={15} className="text-exact" />
              Ver Convergencia y Datos CSV/JSON
            </Link>
          </div>
        </motion.div>

        <div className="mt-16">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
            <h2 className="font-display text-xl font-medium text-ink">
              Matriz de los 4 Módulos de Investigación
            </h2>
            <span className="font-mono text-xs text-ink-dim">
              4 frentes numéricos · Haz clic en cualquier módulo para navegar sincronizado
            </span>
          </div>
          <ModuleMatrix />
        </div>
      </div>
    </section>
  );
}

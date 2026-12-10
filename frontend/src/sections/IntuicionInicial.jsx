import { useSearchParams } from "react-router-dom";
import Formula from "../components/Formula.jsx";
import RungeSplineLab from "../components/RungeSplineLab.jsx";
import Section from "../components/Section.jsx";
import { MODULES } from "../lib/sections.js";

export default function IntuicionInicial() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeMod = searchParams.get("modulo") || "splines";

  return (
    <Section
      id="intuicion"
      index="01"
      title="Intuición Inicial y Marco Teórico"
      subtitle="Por qué el teorema de Weierstrass no basta en diseño CAD: la diferencia entre existencia matemática y estabilidad numérica en IEEE 754."
      accent="cad"
      variant="page"
    >
      {/* Selector rápido de módulos */}
      <div className="flex flex-wrap gap-2 border-b border-line pb-4">
        {MODULES.map((m) => {
          const selected = activeMod === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSearchParams({ modulo: m.id })}
              className={`rounded-sm border px-3 py-1.5 font-mono text-xs transition-colors ${
                selected
                  ? "border-cad bg-cad/15 text-ink"
                  : "border-line bg-surface text-ink-dim hover:text-ink"
              }`}
            >
              {m.code} · {m.shortTitle}
            </button>
          );
        })}
      </div>

      {/* Marco teórico en KaTeX */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-sm border border-line bg-surface p-5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-runge">
            1. El error de interpolación y el fenómeno de Runge
          </span>
          <p className="mt-2 text-sm leading-relaxed text-ink-dim">
            Para <Formula tex="n+1" /> nodos distintos en <Formula tex="[-1,1]" />, el error
            del polinomio interpolante global <Formula tex="P_n(x)" /> viene acotado por:
          </p>
          <div className="my-3 overflow-x-auto rounded-sm border border-line bg-bg px-4 py-3 text-sm">
            <Formula
              block
              tex="f(x) - P_n(x) = \frac{f^{(n+1)}(\xi(x))}{(n+1)!} \prod_{i=0}^{n}(x - x_i)"
            />
          </div>
          <p className="text-sm leading-relaxed text-ink-dim">
            En la función de Runge{" "}
            <Formula tex="f(x) = \frac{1}{1 + 25x^2}" /> con nodos equiespaciados, las
            derivadas de orden superior crecen factorialmente y el producto nodal oscila en
            los extremos <Formula tex="x \to \pm 1" />, provocando{" "}
            <Formula tex="\lim_{n\to\infty}\|f - P_n\|_\infty = \infty" />.
          </p>
        </div>

        <div className="rounded-sm border border-line bg-surface p-5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-cad">
            2. Alternativa CAD: Splines Cúbicos <Formula tex="C^2" /> y Bases Locales
          </span>
          <p className="mt-2 text-sm leading-relaxed text-ink-dim">
            En lugar de un único polinomio de grado <Formula tex="n" />, los motores CAD
            dividen la silueta en segmentos cúbicos <Formula tex="S_i(x)" /> por subintervalo:
          </p>
          <div className="my-3 overflow-x-auto rounded-sm border border-line bg-bg px-4 py-3 text-sm">
            <Formula
              block
              tex="S_i(x) = a_i + b_i(x - x_i) + c_i(x - x_i)^2 + d_i(x - x_i)^3"
            />
          </div>
          <p className="text-sm leading-relaxed text-ink-dim">
            Al resolver el sistema tridiagonal en <Formula tex="\mathcal{O}(n)" />{" "}
            (algoritmo de Thomas), el spline sujeto (<em>clamped</em>) alcanza convergencia{" "}
            <Formula tex="\|f - S\|_\infty = \mathcal{O}(h^4)" /> sin amplificar
            oscilaciones globales ni saturar la mantisa de 23 bits de{" "}
            <Formula tex="\text{Float32}" />.
          </p>
        </div>
      </div>

      {/* Laboratorio SVG interactivo */}
      <div className="mt-8">
        <RungeSplineLab />
      </div>

      {activeMod !== "splines" && (
        <div className="mt-6 rounded-sm border border-tangent/40 bg-tangent/10 p-4 font-mono text-xs text-ink">
          Módulo seleccionado: <span className="text-tangent">{activeMod}</span>. El
          laboratorio interactivo específico para este módulo se integrará en la siguiente
          fase junto con su script Python correspondiente.
        </div>
      )}
    </Section>
  );
}

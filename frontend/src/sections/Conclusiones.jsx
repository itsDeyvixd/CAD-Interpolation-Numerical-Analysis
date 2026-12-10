import Section from "../components/Section.jsx";

const ENGINE_LINKS = [
  {
    engine: "Blender & Modelado NURBS / CAD",
    module: "M01 · Splines Cúbicos",
    detail:
      "Las mallas suaves y curvas Bézier/NURBS evitan polinomios globales de grado alto usando segmentos cúbicos por tramos con continuidad C² o G¹, garantizando estabilidad O(h⁴) sin fenómeno de Runge.",
  },
  {
    engine: "Graph Editor & Keyframing",
    module: "M02 · Hermite",
    detail:
      "Los animadores controlan posición y tangente en cada keyframe mediante splines de Hermite cúbicos por tramos, evitando el grado 2n−1 global de Lagrange y acotando la sensibilidad ante ajustes de velocidad.",
  },
  {
    engine: "OpenGL / GLSL & Fragment Shaders",
    module: "M03 · Chebyshev",
    detail:
      "Para aproximar funciones trascendentes en millones de píxeles por cuadro, los polinomios minimax y de Chebyshev reducen drásticamente el error máximo ‖f − pₙ‖∞ con grados bajos (n ≤ 7).",
  },
  {
    engine: "Hardware GPU binary32 (Float32)",
    module: "M04 · Vandermonde vs. Newton",
    detail:
      "La aritmética Float32 en GPU (ε ≈ 1.19×10⁻⁷) exige evitar bases monomiales mal condicionadas (Vandermonde, κ(V) exponencial) en favor de formas anidadas como Horner/Newton o segmentos locales.",
  },
];

export default function Conclusiones() {
  return (
    <Section
      id="conclusiones"
      index="03"
      title="Conclusiones e Impacto en Motores Gráficos"
      subtitle="Respuesta integral a la pregunta orientadora: estabilidad, condicionamiento y aritmética IEEE 754 en software real."
      accent="tangent"
      variant="page"
    >
      <div className="rounded-sm border border-cad/40 bg-surface p-6">
        <span className="font-mono text-xs uppercase tracking-wider text-cad">
          Síntesis a la pregunta orientadora
        </span>
        <p className="mt-3 text-base leading-relaxed text-ink">
          Un motor gráfico moderno logra dibujar curvas suaves y animaciones exactas en{" "}
          <span className="font-mono text-runge">Float32</span> porque{" "}
          <strong>sustituye la extrapolación algebraica de grado alto por localidad geométrica y bases bien condicionadas</strong>:
          splines cúbicos por tramos (<span className="font-mono text-cad">C²</span>) para
          siluetas, Hermite cúbico para keyframes, nodos de Chebyshev para aproximaciones en
          shaders y evaluación anidada en lugar de matrices de Vandermonde.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {ENGINE_LINKS.map((item) => (
          <article
            key={item.engine}
            className="rounded-sm border border-line bg-surface p-5"
          >
            <span className="font-mono text-[11px] text-tangent">{item.module}</span>
            <h3 className="mt-1.5 font-display text-lg font-medium text-ink">
              {item.engine}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-dim">{item.detail}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

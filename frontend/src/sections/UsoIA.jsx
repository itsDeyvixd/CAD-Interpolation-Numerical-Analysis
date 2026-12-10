import Section from "../components/Section.jsx";

const LOG_ENTRIES = [
  {
    id: "H01",
    hypothesis:
      "Un polinomio interpolante global de grado n sobre nodos equiespaciados diverge en los extremos de f(x) = 1/(1+25x²), mientras que los splines cúbicos mantienen error O(h⁴) incluso en Float32.",
    verification:
      "Verificado mediante scripts/01_runge_splines.py contra Decimal(80): en n = 32, Lagrange Float64 alcanza 5.059e+03 y Newton Float32 6.022e+03, mientras Spline Clamped desciende a 6.555e-04 tanto en Float64 como en Float32.",
    status: "Verificada experimentalmente",
  },
  {
    id: "H02",
    hypothesis:
      "La interpolación de Hermite en n nodos reduce oscilaciones respecto a Lagrange en 2n nodos, pero es sensible a perturbaciones δ en f'(x_i).",
    verification:
      "Pendiente de ejecución en scripts/02_hermite_keyframes.py con perturbaciones controladas δ = 10⁻ᵏ.",
    status: "En preparación (Paso 2)",
  },
  {
    id: "H03",
    hypothesis:
      "Los nodos de Chebyshev minimizan el factor de Lebesgue Λₙ y permiten aproximar funciones de shaders en Float32 con grados bajos.",
    verification:
      "Pendiente de ejecución en scripts/03_chebyshev_shaders.py sobre sin(x), arctan(x) y exp(−x²).",
    status: "En preparación (Paso 2)",
  },
  {
    id: "H04",
    hypothesis:
      "Resolver el sistema de Vandermonde sobre nodos de Chebyshev colapsa en binary32 antes que las Diferencias Divididas de Newton debido al crecimiento exponencial de κ(V).",
    verification:
      "Pendiente de ejecución en scripts/04_vandermonde_float32.py para identificar el grado crítico exacto n_crit.",
    status: "En preparación (Paso 2)",
  },
];

export default function UsoIA() {
  return (
    <Section
      id="uso-ia"
      index="04"
      title="Bitácora de Uso de IA y Verificación Experimental"
      subtitle="Registro transparente de hipótesis formuladas con asistencia de IA y validadas numéricamente en Python contra referencia exacta."
      accent="runge"
      variant="page"
    >
      <div className="space-y-4">
        {LOG_ENTRIES.map((entry) => (
          <article
            key={entry.id}
            className="rounded-sm border border-line bg-surface p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-cad">
                Hipótesis {entry.id}
              </span>
              <span className="rounded-sm border border-line bg-bg px-2.5 py-0.5 font-mono text-[11px] text-ink-dim">
                {entry.status}
              </span>
            </div>
            <p className="mt-2.5 text-sm text-ink">{entry.hypothesis}</p>
            <p className="mt-2 border-t border-line/70 pt-2.5 font-mono text-xs leading-relaxed text-ink-dim">
              {entry.verification}
            </p>
          </article>
        ))}
      </div>
    </Section>
  );
}

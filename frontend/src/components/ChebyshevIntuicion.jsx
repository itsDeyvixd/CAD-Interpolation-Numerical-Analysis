import { useMemo, useState } from "react";
import Formula from "./Formula.jsx";

export default function ChebyshevIntuicion() {
  const [n, setN] = useState(10);

  const nodes = useMemo(() => {
    const uniform = [];
    const chebyshev = [];
    for (let i = 0; i <= n; i++) {
      uniform.push(-1 + (2 * i) / n);
      const theta = ((2 * i + 1) * Math.PI) / (2 * n + 2);
      chebyshev.push({
        x: Math.cos(theta),
        y: Math.sin(theta),
      });
    }
    return { uniform, chebyshev };
  }, [n]);

  // Mapeo a SVG [-1.1, 1.1] -> [20, 480]
  const toSvgX = (x) => 250 + x * 200;
  const toSvgY = (y) => 150 - y * 120;

  return (
    <div className="mt-8 space-y-8">
      {/* Pregunta Principal y Subpreguntas */}
      <section className="rounded-sm border border-exact/50 bg-surface p-6">
        <span className="font-mono text-xs uppercase tracking-wider text-exact">
          Pregunta de Investigación y Alcance
        </span>
        <blockquote className="mt-3 border-l-2 border-exact pl-4 text-sm leading-relaxed text-ink">
          <strong className="font-medium text-ink">Pregunta principal:</strong> Al aproximar
          funciones suaves no lineales propias del sombreado basado en física, el cálculo de
          cáusticas y el mapeo tonal sobre intervalos acotados mediante polinomios interpolantes de
          grado <Formula tex="n" />, ¿cómo se comportan los nodos uniformes frente a los nodos de
          Chebyshev en términos de error en norma del máximo{" "}
          <Formula tex="\|f - p_n\|_\infty" />, aparición del fenómeno de Runge, condicionamiento
          de la representación polinomial y grado máximo útil antes de que el error de redondeo en
          precisión finita (<code className="font-mono text-xs text-runge">Float16</code> y{" "}
          <code className="font-mono text-xs text-cad">Float32</code>) domine al error de
          truncamiento?
        </blockquote>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-sm border border-line bg-bg/70 p-4">
            <span className="font-mono text-[11px] uppercase tracking-wider text-runge">
              Subpregunta 1 · Divergencia vs. Convergencia
            </span>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-dim">
              ¿A partir de qué grado polinomial <Formula tex="n" /> se manifiestan las oscilaciones
              de Runge con nodos uniformes en funciones racionales de mapeo tonal o funciones
              trigonométricas inversas, y en qué magnitud reduce el error máximo la distribución de
              nodos de Chebyshev?
            </p>
          </div>
          <div className="rounded-sm border border-line bg-bg/70 p-4">
            <span className="font-mono text-[11px] uppercase tracking-wider text-cad">
              Subpregunta 2 · Estabilidad de la Representación
            </span>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-dim">
              ¿Cómo varía el número de condición de la matriz de Vandermonde al crecer{" "}
              <Formula tex="n" /> frente a la estabilidad obtenida al construir el interpolante
              mediante diferencias divididas de Newton o la forma baricéntrica de Lagrange en
              precisión simple?
            </p>
          </div>
          <div className="rounded-sm border border-line bg-bg/70 p-4">
            <span className="font-mono text-[11px] uppercase tracking-wider text-tangent">
              Subpregunta 3 · Techo de Precisión Finita
            </span>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-dim">
              Al evaluar los polinomios interpolantes mediante el esquema de Horner en aritmética{" "}
              <code className="font-mono text-[11px]">Float16</code> y{" "}
              <code className="font-mono text-[11px]">Float32</code> frente a{" "}
              <code className="font-mono text-[11px]">Float64</code>, ¿en qué grado crítico{" "}
              <Formula tex="n^*" /> se estanca o empeora el error debido a la acumulación de
              redondeo?
            </p>
          </div>
        </div>
      </section>

      {/* 1. Motivación y 2. Aplicaciones en Shaders */}
      <section className="rounded-sm border border-line bg-surface p-6 space-y-4">
        <span className="font-mono text-xs uppercase tracking-wider text-cad">
          1. Motivación: El Costo de las Funciones Trascendentes en Shaders GPU
        </span>
        <p className="text-sm leading-relaxed text-ink-dim">
          En los motores de renderizado en tiempo real y en los trazadores de rayos, los{" "}
          <em>shaders</em> evalúan ecuaciones físicas y geométricas de forma masiva para determinar
          el color de millones de píxeles por cuadro. Las bibliotecas estándar (GLibC, OpenLibm, AMD
          LibM) garantizan precisión cercana al último bit en todo el rango flotante mediante
          reducción de rango y ramificaciones condicionales costosas, lo que las convierte en un
          cuello de botella en GPU.
        </p>
        <p className="text-sm leading-relaxed text-ink-dim">
          Sin embargo, la imagen final suele cuantizarse a 8 bits por canal de color. Cuando el
          argumento pertenece a un intervalo cerrado y acotado <Formula tex="[a, b]" />, se
          precalcula fuera de línea un polinomio de grado bajo y se evalúa en el <em>shader</em>{" "}
          mediante el <strong className="font-medium text-ink">esquema de Horner</strong>: Drobot (
          <em>FastMath.hlsl</em>) logra precisiones de <Formula tex="7 \times 10^{-5}" /> rad en{" "}
          <Formula tex="\arccos(x)" /> con 16 instrucciones aritméticas, y Macklin (
          <em>Faster Fog</em>) ahorra cuatro ciclos de reloj por píxel usando Horner de grado 3.
        </p>

        <div className="pt-2">
          <h3 className="font-mono text-xs uppercase tracking-wider text-ink-faint mb-2">
            Tabla 1 · Subaplicaciones Gráficas, Funciones Representativas y Dominios
          </h3>
          <div className="overflow-x-auto rounded-sm border border-line bg-bg/70">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-line text-ink-faint">
                  <th className="px-3 py-2">Subaplicación gráfica</th>
                  <th className="px-3 py-2">Fenómeno físico simulado</th>
                  <th className="px-3 py-2">Función</th>
                  <th className="px-3 py-2">Dominio típico</th>
                  <th className="px-3 py-2">Referencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 text-ink-dim">
                <tr>
                  <td className="px-3 py-2 text-ink">Sombreado basado en física (PBR)</td>
                  <td className="px-3 py-2">Ángulo de incidencia entre normal y vector de luz</td>
                  <td className="px-3 py-2 text-exact">arccos(x)</td>
                  <td className="px-3 py-2">[−1, 1] o [0, 1]</td>
                  <td className="px-3 py-2">Drobot (FastMath.hlsl)</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-ink">Cáusticas y trazado de rayos</td>
                  <td className="px-3 py-2">Proyección angular de fotones refractados y reflejados</td>
                  <td className="px-3 py-2 text-cad">sin(x), cos(x)</td>
                  <td className="px-3 py-2">[−π, π] o [−π/4, π/4]</td>
                  <td className="px-3 py-2">Briggs &amp; Panchekha (POV-Ray)</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-ink">Mapeo tonal y atenuación</td>
                  <td className="px-3 py-2">Compresión HDR a pantalla (Reinhard kx / (1 + kx))</td>
                  <td className="px-3 py-2 text-tangent">x / (1 + x)</td>
                  <td className="px-3 py-2">[0, L_max]</td>
                  <td className="px-3 py-2">Macklin (Faster Fog)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Laboratorio conceptual interactivo: Proyección circular de Chebyshev vs Uniforme */}
      <section className="rounded-sm border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-exact">
              Visualización Conceptual · Distribución Nodal en [−1, 1]
            </span>
            <h3 className="mt-1 font-display text-lg font-medium text-ink">
              Nodos Uniformes vs. Proyección Circular de Chebyshev (n = {n}, {n + 1} nodos)
            </h3>
          </div>
          <label className="flex items-center gap-3 font-mono text-xs text-ink-dim">
            <span>Grado n:</span>
            <input
              type="range"
              min={2}
              max={24}
              step={2}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="accent-exact"
            />
            <span className="w-6 text-right text-exact">{n}</span>
          </label>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-ink-dim">
          Los nodos de Chebyshev <Formula tex="x_i = \cos\!\left(\frac{2i+1}{2n+2}\pi\right)" />{" "}
          corresponden a la proyección ortogonal sobre el eje horizontal de ángulos igualmente
          espaciados en la semicircunferencia unitaria. Esto agrupa los nodos cerca de{" "}
          <Formula tex="\pm 1" /> y evita que el producto nodal <Formula tex="\prod (x - x_i)" />{" "}
          crezca en los bordes.
        </p>

        <div className="mt-4 overflow-x-auto rounded-sm border border-line bg-bg p-3">
          <svg viewBox="0 0 500 220" className="mx-auto w-full max-w-2xl">
            {/* Semicírculo superior */}
            <path
              d="M 50 150 A 200 120 0 0 1 450 150"
              fill="none"
              stroke="var(--color-line)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Eje Chebyshev [-1, 1] */}
            <line
              x1={toSvgX(-1)}
              y1={toSvgY(0)}
              x2={toSvgX(1)}
              y2={toSvgY(0)}
              stroke="var(--color-exact)"
              strokeWidth="1.5"
            />
            {/* Eje Uniforme [-1, 1] */}
            <line
              x1={toSvgX(-1)}
              y1={195}
              x2={toSvgX(1)}
              y2={195}
              stroke="var(--color-runge)"
              strokeWidth="1.5"
            />

            {/* Proyecciones y nodos Chebyshev */}
            {nodes.chebyshev.map((pt, idx) => {
              const cx = toSvgX(pt.x);
              const cy = toSvgY(pt.y);
              const axisY = toSvgY(0);
              return (
                <g key={`c-${idx}`}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={cx}
                    y2={axisY}
                    stroke="var(--color-exact)"
                    strokeOpacity="0.35"
                    strokeDasharray="2 2"
                  />
                  <circle cx={cx} cy={cy} r="3" fill="var(--color-cad)" />
                  <circle cx={cx} cy={axisY} r="4" fill="var(--color-exact)" />
                </g>
              );
            })}

            {/* Nodos uniformes */}
            {nodes.uniform.map((xv, idx) => (
              <circle
                key={`u-${idx}`}
                cx={toSvgX(xv)}
                cy={195}
                r="4"
                fill="var(--color-runge)"
              />
            ))}

            {/* Etiquetas */}
            <text x="16" y="154" fill="var(--color-exact)" fontSize="10" fontFamily="monospace">
              Chebyshev
            </text>
            <text x="16" y="199" fill="var(--color-runge)" fontSize="10" fontFamily="monospace">
              Uniforme
            </text>
            <text x={toSvgX(-1) - 6} y="168" fill="var(--color-ink-faint)" fontSize="10" fontFamily="monospace">
              −1
            </text>
            <text x={toSvgX(0) - 3} y="168" fill="var(--color-ink-faint)" fontSize="10" fontFamily="monospace">
              0
            </text>
            <text x={toSvgX(1) - 3} y="168" fill="var(--color-ink-faint)" fontSize="10" fontFamily="monospace">
              1
            </text>
          </svg>
        </div>
      </section>

      {/* Tabla 2: Casos Experimentales Fijos */}
      <section className="rounded-sm border border-line bg-surface p-6 space-y-3">
        <span className="font-mono text-xs uppercase tracking-wider text-tangent">
          4. Alcance Experimental Fijo (Reproducible)
        </span>
        <p className="text-sm leading-relaxed text-ink-dim">
          En <Formula tex="\arccos(x)" /> se evalúa tanto <Formula tex="[-1, 1]" /> como{" "}
          <Formula tex="[0, 0.99]" /> debido a que <Formula tex="\arccos'(x) = -(1 - x^2)^{-1/2}" />{" "}
          presenta una singularidad en los extremos <Formula tex="\pm 1" />.
        </p>
        <div className="overflow-x-auto rounded-sm border border-line bg-bg/70">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-line text-ink-faint">
                <th className="px-3 py-2">Caso experimental</th>
                <th className="px-3 py-2">Función objetivo</th>
                <th className="px-3 py-2">Intervalo acotado</th>
                <th className="px-3 py-2">Aplicación representada</th>
                <th className="px-3 py-2">Formatos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 text-ink-dim">
              <tr>
                <td className="px-3 py-2 text-ink">Caso A (Sombreado PBR)</td>
                <td className="px-3 py-2 text-exact">f₁(x) = arccos(x)</td>
                <td className="px-3 py-2">[0, 0.99] y [−1, 1]</td>
                <td className="px-3 py-2">Ángulo de incidencia desde producto punto</td>
                <td className="px-3 py-2">Float16, Float32, Float64</td>
              </tr>
              <tr>
                <td className="px-3 py-2 text-ink">Caso B (Cáusticas)</td>
                <td className="px-3 py-2 text-cad">f₂(x) = sin(x)</td>
                <td className="px-3 py-2">[−π, π]</td>
                <td className="px-3 py-2">Proyección angular en trazado de rayos</td>
                <td className="px-3 py-2">Float16, Float32, Float64</td>
              </tr>
              <tr>
                <td className="px-3 py-2 text-ink">Caso C (Mapeo tonal / Runge)</td>
                <td className="px-3 py-2 text-runge">f₃(x) = 1/(1+25x²) · f₄(x) = x/(1+x)</td>
                <td className="px-3 py-2">[−1, 1] y [0, 10]</td>
                <td className="px-3 py-2">Contraste curva Runge vs. curva Reinhard</td>
                <td className="px-3 py-2">Float16, Float32, Float64</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Referencias */}
      <section className="rounded-sm border border-line bg-bg/60 p-5">
        <span className="font-mono text-xs uppercase tracking-wider text-ink-faint">
          Referencias Bibliográficas
        </span>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-ink-dim">
          <li>Briggs, I., &amp; Panchekha, P. (2021). <em>Faster Math Functions, Soundly</em>. arXiv / ACM SIGPLAN.</li>
          <li>Drobot, M. (2014). <em>FastMath.hlsl — Shader Fast Math Lib (v0.41)</em>. Repositorio Patapom/GodComplex, GitHub.</li>
          <li>Galvis, J. (2025). <em>Algunas recomendaciones para escribir textos con contenido matemático</em>. Análisis Numérico, UNAL.</li>
          <li>Galvis, J. (2025). <em>Notas de clase: Aritmética de punto flotante (Flotante 1) e Interpolación polinomial (Interpolación 2 y 3)</em>. UNAL.</li>
          <li>Kincaid, D. R., &amp; Cheney, E. W. (2002). <em>Numerical Analysis: Mathematics of Scientific Computing</em> (3rd ed.). AMS.</li>
          <li>Macklin, M. (2010). <em>Faster Fog — Minimax Polynomials in Shaders</em>. Blog técnico.</li>
          <li>NIST Digital Library of Mathematical Functions (DLMF). <em>§3.11 Approximation Techniques</em>.</li>
          <li>Wikipedia. <em>Remez algorithm</em>.</li>
        </ol>
      </section>
    </div>
  );
}

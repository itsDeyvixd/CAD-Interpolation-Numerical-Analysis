// Contenido teórico, placeholders experimentales, conclusiones e hipótesis
// específicos para cada uno de los 4 módulos de investigación.

export const MODULE_CONTENT = {
  splines: {
    intuicionSubtitle:
      "Por qué el teorema de Weierstrass no basta en diseño CAD: divergencia exponencial de Lagrange vs. optimalidad de curvatura y estabilidad C² de los splines cúbicos.",
    cards: [
      {
        label: "1. Error de Interpolación y Fenómeno de Runge",
        accent: "runge",
        intro: "Para n + 1 nodos equiespaciados en [-1, 1], el error del polinomio global Pₙ(x) está regido por:",
        tex: String.raw`f(x) - P_n(x) = \frac{f^{(n+1)}(\xi(x))}{(n+1)!} \prod_{i=0}^{n}(x - x_i), \quad \Lambda_n^{\text{Unif}} \sim \frac{2^{n+1}}{e\,n\ln n}`,
        outro:
          "En f₁(x) = 1/(1 + 25x²), las derivadas crecen factorialmente y el producto nodal oscila cerca de ±1, haciendo que ||f − Pₙ||∞ → ∞ cuando n → ∞.",
      },
      {
        label: "2. Sistema Tridiagonal de Splines Cúbicos (Natural, Clamped, Not-a-Knot)",
        accent: "cad",
        intro: "Cada segmento Sᵢ(x) = aᵢ + bᵢ(x−xᵢ) + cᵢ(x−xᵢ)² + dᵢ(x−xᵢ)³ impone continuidad C² y resuelve en O(n) vía Thomas:",
        tex: String.raw`h_{i-1} c_{i-1} + 2(h_{i-1} + h_i)c_i + h_i c_{i+1} = 3\!\left(\frac{\Delta y_i}{h_i} - \frac{\Delta y_{i-1}}{h_{i-1}}\right)`,
        outro:
          "El spline Natural fija c₀ = cₙ = 0; Clamped impone las tangentes exactas f'(±1); Not-a-Knot fuerza continuidad de S''' en x₁ y xₙ₋₁ sin requerir derivadas.",
      },
      {
        label: "3. Teorema de Optimalidad de Curvatura (Holladay)",
        accent: "exact",
        intro: "Entre todas las funciones g ∈ C²[-1, 1] que interpolan los puntos de control (con tangentes fijas en el caso Clamped), el spline cúbico minimiza la energía elástica de flexión:",
        tex: String.raw`E[g] = \int_{-1}^{1} [g''(x)]^2 \, dx \quad \text{es mínimo único para } g = S(x)`,
        outro:
          "Físicamente reproduce el fleje elástico de los dibujantes navales y aeronáuticos: evita inflexiones artificiales y garantiza transiciones suaves en superficies CAD.",
      },
      {
        label: "4. Cota de Convergencia O(h⁴) vs. Frontera Natural O(h²)",
        accent: "tangent",
        intro: "Por el teorema de Hall–Meyer (1976), si f ∈ C⁴[-1, 1] y se fijan las tangentes en frontera (Clamped) o Not-a-Knot:",
        tex: String.raw`\|f - S_{\text{clamped}}\|_\infty \le \frac{5}{384}\,h^4\,\|f^{(4)}\|_\infty, \qquad \|f' - S'\|_\infty \le \frac{1}{24}\,h^3\,\|f^{(4)}\|_\infty`,
        outro:
          "Si f''(±1) ≠ 0 (como en f₂(x) con 0.35 cos(πx)), forzar S''(±1)=0 en el spline Natural introduce un error de frontera O(h²) que limita su precisión respecto a Clamped.",
      },
    ],
    conclusion: {
      headline: "Localidad cúbica C², curvatura mínima y estabilidad O(n) en Float32",
      summary:
        "Para siluetas con curvatura pronunciada, la interpolación global equiespaciada colapsa (5.059e+03 en n=32 y OVERFLOW en Newton Float32 desde n=96). Los splines cúbicos Clamped y Not-a-Knot convergen exactamente como O(h⁴) hasta 1.462e-07 (Float64) y 1.688e-07 (Float32) en n=256. En la silueta f₂ con f''(±1) ≈ 3.93 ≠ 0, Clamped alcanza error 80× menor que Natural en n=256 (1.465e-07 vs. 1.178e-05).",
      engines: [
        {
          title: "Blender, Rhino & Modelado NURBS / B-Spline",
          detail:
            "Al dividir la geometría en segmentos cúbicos locales unidos con continuidad C², el costo de construcción cae de O(n²) a O(n) (Thomas) y la matriz tridiagonal estrictamente diagonal dominante evita cancelaciones en Float32.",
        },
        {
          title: "Fuentes TrueType / OpenType y SVG",
          detail:
            "Los contornos tipográficos encadenan curvas Bézier cuadráticas y cúbicas por tramos: añadir nodos en una curva cerrada nunca introduce oscilaciones de Runge en el resto del glifo.",
        },
      ],
    },
    aiLogs: [
      {
        id: "H01-A",
        status: "Verificada experimentalmente",
        hypothesis:
          "Un polinomio interpolante global de grado n sobre nodos equiespaciados diverge exponencialmente en f₁(x)=1/(1+25x²), mientras que los splines cúbicos Clamped convergen como O(h⁴) en O(n) operaciones.",
        verification:
          "Confirmado en scripts/01_runge_splines.py contra Decimal(80): Lagrange Float64 pasa de 4.384e-01 (n=4) a 2.884e+11 (n=64), y Newton Float32 desborda a OVERFLOW en n ≥ 96. Clamped F64 desciende a 1.462e-07 en n=256 con orden empírico α ≈ 4.03.",
      },
      {
        id: "H01-B",
        status: "Verificada experimentalmente",
        hypothesis:
          "Cuando f''(±1) ≠ 0, imponer S''(±1) = 0 en el spline Natural degrada su orden global cerca de los extremos a O(h²), mientras Clamped y Not-a-Knot conservan O(h⁴).",
        verification:
          "Confirmado sobre f₂(x) = 1/(1+25(x-0.2)²) + 0.35·cos(πx) donde f₂''(-1)=3.5600 y f₂''(1)=3.9327: entre n=64 y n=256, Natural F64 baja de 1.887e-04 a 1.178e-05 (factor 16 ≈ (4)², orden O(h²)), mientras Clamped y Not-a-Knot bajan de 4.473e-05 a 1.465e-07 (factor ~305, orden O(h⁴)).",
      },
      {
        id: "H01-C",
        status: "Verificada experimentalmente",
        hypothesis:
          "En subdivisiones finas (h pequeño), la aritmética IEEE 754 binary32 empieza a saturar la precisión de los splines cúbicos cerca de ~10⁻⁷ por el redondeo en las diferencias divididas Δy/h.",
        verification:
          "Confirmado en n=256: sobre f₁ Clamped F64 logra 1.462e-07 frente a 1.688e-07 en F32; sobre f₂ Clamped F64 logra 1.465e-07 frente a 2.009e-07 en F32, marcando el inicio del piso de redondeo binary32.",
      },
    ],
  },

  hermite: {
    intuicionSubtitle:
      "Cómo controlan posición y velocidad tangencial los editores de animación (keyframes) sin pagar el costo ni la inestabilidad de un polinomio global de grado 2n−1.",
    cards: [
      {
        label: "1. Interpolación Osculatoria de Hermite (f y f')",
        accent: "tangent",
        intro: "Con n nodos donde se prescriben posición f(xᵢ) y velocidad tangencial f'(xᵢ), el polinomio de Hermite H₂ₙ₋₁(x) satisface:",
        tex: String.raw`f(x) - H_{2n-1}(x) = \frac{f^{(2n)}(\xi(x))}{(2n)!} \prod_{i=0}^{n-1}(x - x_i)^2`,
        outro:
          "Frente a Lagrange en 2n nodos, Hermite concentra el factor cuadrático (x − xᵢ)² y reproduce exactamente las tangentes de entrada y salida de cada keyframe.",
      },
      {
        label: "2. Perturbación δ = 10⁻ᵏ en Manejadores Tangentes",
        accent: "runge",
        intro: "Al inyectar ruido controlado δ sobre las derivadas f'(xᵢ) en un editor de curvas, medimos el factor de amplificación:",
        tex: String.raw`A(\delta, n) = \frac{\|\tilde{H}_{2n-1} - H_{2n-1}\|_\infty}{\delta}`,
        outro:
          "En grado global alto, pequeñas imprecisiones de un animador o de cuantización Float32 en las derivadas se amplifican drásticamente; por ello los motores usan Hermite cúbico por tramos.",
      },
    ],
    placeholder: {
      script: "scripts/02_hermite_keyframes.py",
      doc: "docs/02_hermite_keyframes.md",
      dataset: "hermite_keyframes.{json,csv}",
      previewTitle: "Vista conceptual M02 · Curva de Keyframes con Tangentes f'(tᵢ) y Perturbación δ",
      plannedMetrics: [
        "Comparativa de error ‖f − H‖∞ (Hermite en n nodos) vs. ‖f − L‖∞ (Lagrange en 2n nodos).",
        "Sensibilidad ante perturbaciones δ ∈ {10⁻¹, 10⁻², ..., 10⁻⁷} en las derivadas.",
        "Amplificación de error en aritmética IEEE 754 Float32 vs. Float64.",
      ],
    },
    conclusion: {
      headline: "Control tangencial local en Graph Editors",
      summary:
        "Pendiente de validación experimental en Paso 2 (scripts/02_hermite_keyframes.py). Se busca cuantificar desde qué número de keyframes n el polinomio global de Hermite amplifica perturbaciones δ en las tangentes respecto a Hermite cúbico por tramos.",
      engines: [
        {
          title: "Graph Editor (Blender / Maya / Unreal Sequencer)",
          detail:
            "Cada keyframe almacena valor y tangentes izquierda/derecha bajo splines cúbicos de Hermite (o Bézier 1D equivalentes), aislando cambios locales de velocidad.",
        },
        {
          title: "Cuantización de Tangentes en Float32 / Float16",
          detail:
            "En motores de videojuegos, las pistas de animación comprimidas deben acotar el error en las derivadas para evitar temblores (jitter) en huesos y cámaras.",
        },
      ],
    },
    aiLogs: [
      {
        id: "H02",
        status: "En preparación (Paso 2)",
        hypothesis:
          "La interpolación de Hermite en n nodos reduce oscilaciones respecto a Lagrange en 2n nodos, pero su forma global amplifica exponencialmente perturbaciones δ = 10⁻ᵏ en f'(xᵢ) conforme crece n.",
        verification:
          "Pendiente de ejecución en scripts/02_hermite_keyframes.py midiendo ||H̃ − H||∞ / δ en Float32 y Float64.",
      },
    ],
  },

  chebyshev: {
    intuicionSubtitle:
      "Aproximación polinomial rápida de funciones suaves y no lineales en shaders (sombreado PBR, cáusticas y mapeo tonal): nodos de Chebyshev vs. uniformes, esquema de Horner y límites en Float16/Float32.",
    cards: [
      {
        label: "1. Error de Interpolación, Nodos Uniformes y Fenómeno de Runge",
        accent: "runge",
        intro: "Si f posee n + 1 derivadas continuas en [a, b], el error puntual del interpolante pₙ(x) se factoriza en regularidad y geometría nodal:",
        tex: String.raw`f(x) - p_n(x) = \frac{1}{(n + 1)!} f^{(n + 1)}(\xi_x) \prod_{i=0}^{n} (x - x_i)`,
        outro:
          "Los nodos uniformes concentran el crecimiento del producto nodal en los extremos, provocando oscilaciones violentas (fenómeno de Runge) en f₃(x) = (1 + 25x²)⁻¹ desde n = 6 hasta alcanzar 257.21 en n = 24.",
      },
      {
        label: "2. Nodos de Chebyshev y Aproximación Casi Minimax",
        accent: "exact",
        intro: "Al elegir las raíces de Tₙ₊₁(x) = cos((n+1) arccos x) trasladadas a [a, b], el producto nodal alcanza su cota mínima posible:",
        tex: String.raw`x_i = \cos\!\left(\frac{2i + 1}{2n + 2}\pi\right), \qquad \max_{x \in [-1,1]} \left|\prod_{i=0}^{n}(x - x_i)\right| = 2^{-n}`,
        outro:
          "Su constante de Lebesgue crece solo logarítmicamente, Λₙ ≤ (2/π) log(n+1) + 1, suprimiendo el fenómeno de Runge y sirviendo de inicialización estándar para el algoritmo minimax de Remez.",
      },
      {
        label: "3. Representación Algebraica y Esquema de Horner",
        accent: "cad",
        intro: "Resolver la base monomial con la matriz de Vandermonde (V a = y) colapsa cuando κ(V) > 10⁷ en Float32. La forma baricéntrica y la de Newton mantienen estabilidad, evaluándose en GPU con Horner:",
        tex: String.raw`p(x) = a_0 + x\big(a_1 + x(\cdots + a_n x)\big), \qquad P_n(x) = \frac{\sum_{i=0}^{n} \frac{w_i}{x - x_i} f(x_i)}{\sum_{i=0}^{n} \frac{w_i}{x - x_i}}`,
        outro:
          "El esquema de Horner anida multiplicaciones y sumas (FMA) para minimizar operaciones y propagación de redondeo en tiempo real.",
      },
      {
        label: "4. Techo de Precisión Finita en GPU (Float16 vs. Float32)",
        accent: "tangent",
        intro: "Los shaders operan en precisión simple (Float32, 23 bits de mantisa, ε ≈ 5.96×10⁻⁸) o precisión media (Float16, 10 bits, ε ≈ 4.88×10⁻⁴, máx. 65504):",
        tex: String.raw`\text{Error Total} = \underbrace{\|f - p_n\|_\infty}_{\text{Truncamiento}} + \underbrace{\delta_{\text{eval}}(\epsilon_{\text{mach}}, n)}_{\text{Redondeo IEEE 754}}`,
        outro:
          "Superado el grado crítico n* (n* = 6 en Float16; n* = 10–14 en Float32), el error de redondeo acumulado supera la ganancia teórica del truncamiento.",
      },
    ],
    conclusion: {
      headline: "Nodos de Chebyshev, base baricéntrica y grados bajos (n* = 6 en F16, 10–14 en F32)",
      summary:
        "Validado en los 4 experimentos sobre arccos(x), sin(x), Runge y Reinhard: los nodos de Chebyshev eliminan la divergencia de Runge (reduciendo el error 3.70×10⁴ veces en n=24) y aceleran la convergencia en curvas suaves. En Float32, Vandermonde colapsa más allá de n = 8–10 por el crecimiento exponencial de κ(V), mientras la forma baricéntrica preserva estabilidad hasta n = 20. En evaluación por Horner, la aritmética finita fija un techo estricto en n* = 6 para Float16 (con overflow en arccos para n ≥ 14) y n* = 10–14 para Float32, validando el uso industrial de polinomios de grado 3–8 en shaders sin ramificaciones.",
      engines: [
        {
          title: "Sombreado PBR, Cáusticas y Mapeo Tonal en GPU",
          detail:
            "En PBR (arccos x en [0, 0.99]), cáusticas (sin x en [-π, π]) y tone mapping Reinhard (x/(1+x) en [0, 10]), un polinomio de Chebyshev de grado 8 iguala o supera a un spline cúbico de 16 tramos sin requerir ramificaciones condicionales ni búsquedas en memoria.",
        },
        {
          title: "Equilibrio de Tres Fuentes de Error en Shaders",
          detail:
            "Diseñar aproximaciones rápidas en GPU exige equilibrar simultáneamente el truncamiento (nodos de Chebyshev y recorte de singularidades como x = ±1 en arccos), el condicionamiento de construcción (evitar Vandermonde) y el piso de redondeo IEEE 754.",
        },
      ],
    },
    aiLogs: [
      {
        id: "H03-A",
        status: "Verificada experimentalmente",
        hypothesis:
          "Los nodos de Chebyshev eliminan las oscilaciones de Runge respecto a nodos uniformes y reducen drásticamente ||f − pₙ||∞ en funciones suaves de sombreado, cáusticas y mapeo tonal.",
        verification:
          "Confirmado: en Runge [-1, 1], los nodos uniformes divergen desde n=6 (0.617) hasta 257.21 (n=24), mientras Chebyshev converge a 6.95×10⁻³ (mejora de 3.70×10⁴×). En Reinhard [0, 10] (n=24), Chebyshev mejora 123× (3.50×10⁻⁷ vs 4.32×10⁻⁵). En arccos [-1, 1] la singularidad de la derivada frena ambos métodos, recuperándose al acotar a [0, 0.99].",
      },
      {
        id: "H03-B",
        status: "Verificada experimentalmente",
        hypothesis:
          "En Float32, resolver la base monomial por Vandermonde colapsa rápidamente por κ(V) > 10⁷, mientras Newton y la forma baricéntrica de Lagrange conservan estabilidad.",
        verification:
          "Confirmado: en Reinhard [0, 10] y arccos [0, 0.99], κ(V) supera 10⁸ desde n=12, llevando a Vandermonde Float32 a errores de 44.57 y 344.81 en n=20. La forma baricéntrica mantiene 3.96×10⁻⁷ en sin(x), 4.23×10⁻⁶ en Reinhard y 3.19×10⁻⁴ en arccos para n=20.",
      },
      {
        id: "H03-C",
        status: "Verificada experimentalmente",
        hypothesis:
          "Al evaluar polinomios con Horner en Float16 y Float32, existe un grado crítico n* a partir del cual el redondeo acumulado detiene o degrada la precisión.",
        verification:
          "Confirmado: en Float16 el grado óptimo es n* = 6 en los tres casos (2.07×10⁻² en arccos, 1.47×10⁻² en sin, 2.64×10⁻² en Reinhard), con overflow/nan en arccos desde n ≥ 14. En Float32, sin(x) se estanca desde n* = 12 (~6.95×10⁻⁶) y arccos(x) alcanza su óptimo en n* = 14–16 antes de degradarse a 4.78×10⁻² en n=20.",
      },
    ],
  },

  vandermonde: {
    intuicionSubtitle:
      "Mismo polinomio único sobre nodos de Chebyshev, dos algoritmos opuestos: por qué la matriz de Vandermonde colapsa en IEEE 754 binary32.",
    cards: [
      {
        label: "1. Mal Condicionamiento de la Matriz de Vandermonde",
        accent: "runge",
        intro: "Expresar el interpolante en la base monomial {1, x, ..., xⁿ} exige resolver el sistema lineal:",
        tex: String.raw`V \mathbf{a} = \mathbf{y}, \quad V_{ij} = x_i^j, \qquad \frac{\|\Delta \mathbf{a}\|}{\|\mathbf{a}\|} \lesssim \kappa(V)\,\epsilon_{\text{mach}}`,
        outro:
          "Cuando κ(V) supera ~10⁷ en Float32 (donde ε_mach ≈ 1.19 × 10⁻⁷), se pierden todas las cifras significativas al invertir o triangular V.",
      },
      {
        label: "2. Diferencias Divididas de Newton y Evaluación Anidada",
        accent: "exact",
        intro: "Construyendo el exactamente mismo polinomio en base de Newton y evaluándolo con esquema anidado (Horner generalizado):",
        tex: String.raw`P_n(x) = c_0 + (x - x_0)\Big(c_1 + (x - x_1)\big(\cdots + c_n(x - x_{n-1})\big)\Big)`,
        outro:
          "Se evita la base monomial colineal y se preserva la estabilidad numérica en Float32 mucho más allá del grado donde Vandermonde ya colapsó.",
      },
    ],
    placeholder: {
      script: "scripts/04_vandermonde_float32.py",
      doc: "docs/04_vandermonde_float32.md",
      dataset: "vandermonde_float32.{json,csv}",
      previewTitle: "Vista conceptual M04 · Pérdida de Mantisa (23 bits) vs. Crecimiento de κ(V)",
      plannedMetrics: [
        "Número de condición κ∞(V) y κ₂(V) en función del grado n.",
        "Error verdadero ‖f − pₙ‖∞ de Vandermonde vs. Newton en Float32 y Float64.",
        "Detección del grado crítico exacto n_crit donde binary32 colapsa.",
      ],
    },
    conclusion: {
      headline: "El condicionamiento fija el grado crítico; en Float32 ambas bases terminan cediendo",
      summary:
        "Validado contra referencia Decimal(80) en scripts/04_vandermonde_float32.py sobre f(x)=1/(1+25x²) con nodos de Chebyshev. En Float64 ambos métodos convergen limpio (error de 4.020e-01 en n=4 a 2.944e-04 en n=40). El punto de quiebre en binary32 es n ≈ 18: ahí κ∞(V) = 2.498e+07 y κ∞(V)·ε₃₂ = 2.98 ≥ 1 por primera vez, de modo que una perturbación del orden de ε₃₂ ya domina la solución. A partir de ese grado la base monomial deja de ser confiable (Vandermonde F32 oscila entre 0.02 y 0.83) y, de hecho, las diferencias divididas de Newton en F32 también colapsan en grados altos sobre la función de Runge (1.966e+00 en n=28, 2.005e+01 en n=32, 8.852e+03 en n=40). Conclusión matizada: la representación importa tanto como el algoritmo, pero una vez que κ(V)·ε₃₂ ≥ 1 ningún esquema en 32 bits salva la curva; la ventaja práctica de Newton es retrasar el colapso, no evitarlo.",
      engines: [
        {
          title: "Pipelines GPU en binary32 (Float32)",
          detail:
            "Con solo 23 bits de mantisa (~7.2 dígitos decimales), resolver sistemas de Vandermonde o evaluar potencias xⁿ altas introduce cancelación catastrófica.",
        },
        {
          title: "Evaluación Anidada (Horner / de Casteljau)",
          detail:
            "Los kernels gráficos evalúan curvas Bézier mediante de Casteljau o Newton/Chebyshev anidado en lugar de expandir coeficientes monomiales.",
        },
      ],
    },
    aiLogs: [
      {
        id: "H04-A",
        status: "Verificada experimentalmente",
        hypothesis:
          "Sobre los mismos nodos de Chebyshev, existe un grado crítico n_crit donde κ∞(V)·ε₃₂ ≥ 1 y la base monomial de Vandermonde deja de ser confiable en IEEE 754 binary32.",
        verification:
          "Confirmado en scripts/04_vandermonde_float32.py contra Decimal(80): κ∞(V) crece de 4.695e+01 (n=4) a 1.044e+16 (n=40). El producto κ∞(V)·ε₃₂ cruza 1 por primera vez en n=18 (2.98), fijando n_crit ≈ 18; desde ese grado la solución monomial en F32 pierde todas las cifras significativas.",
      },
      {
        id: "H04-B",
        status: "Verificada con matices",
        hypothesis:
          "Las Diferencias Divididas de Newton con evaluación anidada mantienen estabilidad en Float32 mucho más allá del grado donde Vandermonde colapsa.",
        verification:
          "Parcial: en Float64 Newton iguala a Vandermonde (ambos ~2.9e-04 en n=40). En Float32 Newton aguanta más grados intermedios, pero sobre la función de Runge termina colapsando incluso peor que Vandermonde en grados altos (1.966e+00 en n=28, 2.005e+01 en n=32, 8.852e+03 en n=40). El cambio de base retrasa el colapso de binary32 pero no lo evita cuando κ(V)·ε₃₂ ≫ 1.",
      },
      {
        id: "H04-C",
        status: "Verificada experimentalmente",
        hypothesis:
          "El colapso es un problema de representación (32 bits), no del algoritmo: en Float64 ambos métodos convergen sin incidentes.",
        verification:
          "Confirmado: en Float64 el residuo ‖V·â − y‖∞ se mantiene entre 4.4e-16 (n=4) y 2.5e-05 (n=40) y el error verdadero decae monótonamente a 2.944e-04 en n=40, mientras los mismos cálculos en F32 divergen a partir de n_crit.",
      },
    ],
  },
};

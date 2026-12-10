// Contenido teórico, placeholders experimentales, conclusiones e hipótesis
// específicos para cada uno de los 4 módulos de investigación.

export const MODULE_CONTENT = {
  splines: {
    intuicionSubtitle:
      "Por qué el teorema de Weierstrass no basta en diseño CAD: divergencia exponencial de Lagrange vs. estabilidad C² de los splines cúbicos.",
    cards: [
      {
        label: "1. El error de interpolación y el fenómeno de Runge",
        accent: "runge",
        intro: "Para n + 1 nodos equiespaciados en [-1, 1], el error del polinomio global Pₙ(x) está regido por:",
        tex: String.raw`f(x) - P_n(x) = \frac{f^{(n+1)}(\xi(x))}{(n+1)!} \prod_{i=0}^{n}(x - x_i)`,
        outro:
          "En f(x) = 1/(1 + 25x²), las derivadas crecen factorialmente y el producto nodal oscila cerca de ±1, haciendo que ||f − Pₙ||∞ → ∞ cuando n → ∞.",
      },
      {
        label: "2. Alternativa CAD: Splines Cúbicos C² y Bases Locales",
        accent: "cad",
        intro: "En lugar de un único polinomio de grado n, los motores CAD particionan el contorno en segmentos cúbicos locales:",
        tex: String.raw`S_i(x) = a_i + b_i(x - x_i) + c_i(x - x_i)^2 + d_i(x - x_i)^3`,
        outro:
          "El sistema tridiagonal se resuelve en O(n) con el algoritmo de Thomas. El spline sujeto (clamped) alcanza convergencia O(h⁴) sin amplificar errores en Float32.",
      },
    ],
    conclusion: {
      headline: "Localidad cúbica C² frente a explosión global",
      summary:
        "Para siluetas con curvatura pronunciada como f(x) = 1/(1 + 25x²), aumentar el grado de un polinomio global sobre nodos equiespaciados empeora exponencialmente el error en los extremos (5.059e+03 en n=32). Los splines cúbicos mantienen error decreciente O(h⁴) (6.555e-04 en n=32) tanto en Float64 como en Float32.",
      engines: [
        {
          title: "Blender & Modelado NURBS / CAD",
          detail:
            "Las curvas Bézier y B-splines/NURBS evitan grados altos uniendo segmentos cúbicos con continuidad C² o G¹, manteniendo control local sin fenómeno de Runge.",
        },
        {
          title: "Tipografía Vectorial TrueType / OpenType",
          detail:
            "Cada glifo se define por tramos cuadráticos o cúbicos por segmentos; añadir puntos de detalle en una letra nunca desestabiliza el resto del contorno.",
        },
      ],
    },
    aiLog: {
      id: "H01",
      status: "Verificada experimentalmente",
      hypothesis:
        "Un polinomio interpolante global de grado n sobre nodos equiespaciados diverge en los extremos de f(x) = 1/(1+25x²), mientras que los splines cúbicos mantienen convergencia O(h⁴) incluso en Float32.",
      verification:
        "Verificado en scripts/01_runge_splines.py contra Decimal(80): en n = 32, Lagrange Float64 alcanza 5.059e+03 y Newton Float32 6.022e+03, mientras Spline Clamped desciende a 6.555e-04 en Float64 y 6.555e-04 en Float32.",
    },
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
    aiLog: {
      id: "H02",
      status: "En preparación (Paso 2)",
      hypothesis:
        "La interpolación de Hermite en n nodos reduce oscilaciones respecto a Lagrange en 2n nodos, pero su forma global amplifica exponencialmente perturbaciones δ = 10⁻ᵏ en f'(xᵢ) conforme crece n.",
      verification:
        "Pendiente de ejecución en scripts/02_hermite_keyframes.py midiendo ||H̃ − H||∞ / δ en Float32 y Float64.",
    },
  },

  chebyshev: {
    intuicionSubtitle:
      "Aproximación polinomial rápida de funciones trascendentes costosas en fragment shaders (sin x, arctan x, exp(−x²)) eligiendo nodos óptimos.",
    cards: [
      {
        label: "1. Nodos de Chebyshev y Minimización del Producto Nodal",
        accent: "exact",
        intro: "Elegir las raíces del polinomio de Chebyshev Tₙ₊₁(x) en [-1, 1] minimiza la norma infinito del factor nodal:",
        tex: String.raw`x_k = \cos\!\left(\frac{(2k+1)\pi}{2(n+1)}\right), \qquad \max_{x \in [-1,1]} \left|\prod_{k=0}^{n}(x - x_k)\right| = \frac{1}{2^n}`,
        outro:
          "Al agrupar nodos cerca de los extremos ±1, se suprime el fenómeno de Runge y se logra una aproximación casi minimax.",
      },
      {
        label: "2. Constante de Lebesgue Λₙ y Presupuesto en Shaders",
        accent: "cad",
        intro: "La cota de estabilidad respecto al mejor polinomio uniforme p*ₙ depende logarítmicamente de n:",
        tex: String.raw`\|f - P_n\|_\infty \le (1 + \Lambda_n)\,\|f - p_n^*\|_\infty, \qquad \Lambda_n^{\text{Cheb}} \sim \frac{2}{\pi}\ln n`,
        outro:
          "En contraste, nodos equiespaciados crecen como Λₙ ~ 2ⁿ⁺¹/(e·n·ln n), haciendo inviable aproximar sin(x), arctan(x) o e⁻ˣ² en GPU con nodos uniformes.",
      },
    ],
    placeholder: {
      script: "scripts/03_chebyshev_shaders.py",
      doc: "docs/03_chebyshev_shaders.md",
      dataset: "chebyshev_shaders.{json,csv}",
      previewTitle: "Vista conceptual M03 · Distribución Nodal Uniforme vs. Proyección Circular de Chebyshev",
      plannedMetrics: [
        "Convergencia de ‖f − pₙ‖∞ para sin(x), arctan(x) y exp(−x²).",
        "Contraste directo entre nodos equiespaciados y nodos de Chebyshev.",
        "Saturación de precisión en piso IEEE 754 Float32 (~10⁻⁷) para fragment shaders.",
      ],
    },
    conclusion: {
      headline: "Polinomios rápidos casi minimax para GPU",
      summary:
        "Pendiente de validación experimental en Paso 2 (scripts/03_chebyshev_shaders.py). Se determinará el grado mínimo n que alcanza precisión de Float32 (~10⁻⁷) para sin(x), arctan(x) y e⁻ˣ² en shaders.",
      engines: [
        {
          title: "OpenGL / GLSL / HLSL Fragment Shaders",
          detail:
            "Sustituye llamadas costosas a funciones trascendentes en iluminación PBR, tonemapping o blur gaussiano por pocos ciclos FMA (Fused Multiply-Add).",
        },
        {
          title: "Aproximaciones Minimax (Remez / Chebyshev)",
          detail:
            "Garantiza cota uniforme en todo el rango del píxel sin picos de error en los bordes del intervalo de evaluación.",
        },
      ],
    },
    aiLog: {
      id: "H03",
      status: "En preparación (Paso 2)",
      hypothesis:
        "Los nodos de Chebyshev mantienen la constante de Lebesgue Λₙ en crecimiento logarítmico y permiten alcanzar el piso de precisión de Float32 en sin(x), arctan(x) y exp(−x²) con grado polinomial bajo.",
      verification:
        "Pendiente de ejecución en scripts/03_chebyshev_shaders.py comparando nodos equiespaciados vs. Chebyshev en Float32 y Float64.",
    },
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
      headline: "El algoritmo importa tanto como la aritmética Float32",
      summary:
        "Pendiente de validación experimental en Paso 2 (scripts/04_vandermonde_float32.py). Se identificará el grado n exacto donde κ(V)·ε₃₂ ≥ 1 destruye la solución monomial mientras Newton sigue estable.",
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
    aiLog: {
      id: "H04",
      status: "En preparación (Paso 2)",
      hypothesis:
        "Sobre los mismos nodos de Chebyshev, la matriz de Vandermonde colapsa en IEEE 754 Float32 en un grado bajo n_crit debido a κ(V)·ε₃₂ ~ 1, mientras Diferencias Divididas de Newton mantiene estabilidad.",
      verification:
        "Pendiente de ejecución en scripts/04_vandermonde_float32.py midiendo κ(V) y el grado exacto de colapso en binary32.",
    },
  },
};

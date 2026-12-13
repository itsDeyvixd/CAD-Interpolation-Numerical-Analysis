// Fuente única de verdad para la navegación principal y la matriz de módulos.

export const SECTIONS = [
  { id: "inicio", index: "00", label: "Inicio", accent: "ink", kind: "anchor" },
  { id: "intuicion", index: "01", label: "Intuición inicial", accent: "cad", kind: "route", path: "/intuicion" },
  { id: "resultados", index: "02", label: "Resultados", accent: "exact", kind: "route", path: "/resultados" },
  { id: "conclusiones", index: "03", label: "Conclusiones", accent: "tangent", kind: "route", path: "/conclusiones" },
  { id: "uso-ia", index: "04", label: "Uso de IA", accent: "runge", kind: "route", path: "/uso-ia" },
];

export const MODULES = [
  {
    id: "splines",
    code: "M01",
    author: "Deyvi Ardila",
    title: "Siluetas y Fenómeno de Runge (Splines)",
    shortTitle: "Runge vs. Splines",
    accent: "cad",
    status: "Completado · Lab + Docs",
    analyticalTarget: "f(x) = 1 / (1 + 25x²)",
    comparison: "Polinomio global vs. Splines cúbicos (Natural y Clamped)",
    metric: "‖f − pₙ‖∞, error RMS, O(h⁴) vs. divergencia exponencial",
    summary:
      "Reconstrucción de perfiles curvos con nodos equiespaciados. Explica por qué los motores CAD y las fuentes tipográficas dividen el dominio en segmentos cúbicos C².",
  },
  {
    id: "hermite",
    code: "M02",
    author: "German Rodriguez",
    title: "Animación y Keyframes (Hermite vs. Lagrange)",
    shortTitle: "Hermite vs. Lagrange",
    accent: "tangent",
    status: "Plantilla lista",
    analyticalTarget: "Trayectorias analíticas f(t), f'(t)",
    comparison: "Hermite (n nodos con f, f') vs. Lagrange (2n nodos)",
    metric: "Amplificación del error ante perturbación δ = 10⁻ᵏ en derivadas",
    summary:
      "Control de posición y velocidad tangencial en curvas de animación (Graph Editor) y sensibilidad numérica de los manejadores tangentes.",
  },
  {
    id: "chebyshev",
    code: "M03",
    author: "Nicolas Betancur",
    title: "Aproximación de Funciones en Shaders (Chebyshev vs. Uniforme)",
    shortTitle: "Nodos de Chebyshev",
    accent: "exact",
    status: "Completado · Lab + Docs",
    analyticalTarget: "arccos(x), sin(x), Runge, Reinhard",
    comparison: "Nodos equiespaciados vs. Chebyshev · Vandermonde vs. Newton vs. Baricéntrica",
    metric: "Convergencia ‖f − pₙ‖∞, κ(V), techo Float16/Float32 y Horner",
    summary:
      "Aproximación polinomial rápida de funciones trascendentes y no lineales en fragment shaders (PBR, cáusticas y mapeo tonal) evaluando nodos uniformes vs. Chebyshev y límites de precisión finita.",
  },
  {
    id: "vandermonde",
    code: "M04",
    author: "Juan Huertas",
    title: "Precisión de GPU Float32 vs. Float64 (Vandermonde vs. Newton)",
    shortTitle: "Vandermonde vs. Newton",
    accent: "runge",
    status: "Completado · Lab + Docs",
    analyticalTarget: "Polinomio único sobre nodos de Chebyshev",
    comparison: "Matriz de Vandermonde vs. Diferencias Divididas de Newton",
    metric: "Número de condición κ(V) y grado n exacto de colapso en binary32",
    summary:
      "Mismo polinomio, distinta formulación numérica: cuándo colapsa la base monomial en Float32 frente a la evaluación anidada de Newton.",
  },
];

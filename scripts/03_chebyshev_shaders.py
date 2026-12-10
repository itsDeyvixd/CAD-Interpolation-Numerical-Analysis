"""Módulo 03 — Aproximación de Funciones en Shaders (`chebyshev`).

Plantilla base para el experimento de aproximación polinomial en GPU/Shaders:
  - Funciones objetivo: sin(x), arctan(x), exp(-x^2).
  - Comparar convergencia de ||f - p_n||_inf usando nodos equiespaciados vs.
    nodos de Chebyshev (primera y segunda especie).
  - Evaluar precisión en IEEE 754 Float32 (típica de fragment shaders) vs. Float64.

Pendiente de implementación completa en el Paso 2.
"""

from __future__ import annotations

from common.ieee754 import F32_EPSILON, F64_EPSILON


def main() -> None:
    print("[TODO] Módulo 03 (chebyshev): pendiente de implementación completa.")
    print(f"       eps_f32 = {F32_EPSILON:.3e}, eps_f64 = {F64_EPSILON:.3e}")


if __name__ == "__main__":
    main()

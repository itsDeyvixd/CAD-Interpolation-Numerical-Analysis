"""Módulo 04 — Precisión de GPU Float32 vs. Float64 (`vandermonde`).

Plantilla base para el experimento de condicionamiento de bases polinomiales:
  - Construir el mismo polinomio interpolante sobre nodos de Chebyshev mediante:
      a) Matriz de Vandermonde (base monomial 1, x, ..., x^n)
      b) Diferencias Divididas de Newton + evaluación anidada (Horner generalizado)
  - Medir el número de condición kappa(V) y detectar el grado n exacto donde
    IEEE 754 binary32 (Float32) colapsa.

Pendiente de implementación completa en el Paso 2.
"""

from __future__ import annotations

from common.ieee754 import float_to_hex32


def main() -> None:
    print("[TODO] Módulo 04 (vandermonde): pendiente de implementación completa.")
    print(f"       Hex binary32(1.0) = {float_to_hex32(1.0)}")


if __name__ == "__main__":
    main()

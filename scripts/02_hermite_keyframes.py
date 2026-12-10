"""Módulo 02 — Animación y Keyframes (`hermite`).

Plantilla base para el experimento de interpolación de Hermite vs. Lagrange:
  - Comparar Hermite (n nodos con f y f') vs. Lagrange (2n nodos).
  - Evaluar error máximo ||f - H||_inf contra referencia analítica en Decimal(80).
  - Inyectar perturbaciones controladas delta = 10^{-k} en las derivadas f'(x_i)
    y medir el factor de amplificación del error.

Pendiente de implementación completa en el Paso 2.
"""

from __future__ import annotations

from common.ieee754 import f32, f64


def main() -> None:
    print("[TODO] Módulo 02 (hermite): pendiente de implementación completa.")
    print(f"       Referencia Float32(0.1) = {f32(0.1):.10g}, Float64(0.1) = {f64(0.1):.17g}")


if __name__ == "__main__":
    main()

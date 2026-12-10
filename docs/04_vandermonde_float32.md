# Módulo 04 — Precisión de GPU `Float32` vs. `Float64` (`vandermonde`)

**Responsable:** Juan Huertas · **Institución:** Universidad Nacional de Colombia · **Curso:** Análisis Numérico  
**Script:** `scripts/04_vandermonde_float32.py`

## 1. Objetivo y Contexto de Hardware Gráfico
Demostrar que **la representación importa tanto como el algoritmo**: construir el *mismo* polinomio interpolante único sobre nodos de Chebyshev mediante dos métodos algebraicamente equivalentes pero numéricamente opuestos, detectando el grado exacto donde `IEEE 754 binary32` colapsa.

## 2. Métodos Comparados (sobre nodos de Chebyshev)
1. **Matriz de Vandermonde** $V \mathbf{a} = \mathbf{y}$ (base monomial $\{1, x, \dots, x^n\}$) resuelta por eliminación gaussiana con pivoteo parcial en `Float32` y `Float64`.
2. **Diferencias Divididas de Newton** con evaluación anidada (Horner generalizado) en `Float32` y `Float64`.

## 3. Métricas de Condicionamiento y Colapso
- Número de condición $\kappa_\infty(V)$ y $\kappa_2(V)$ en función de $n$.
- Error verdadero $\|f - p_n\|_\infty$ y residuo $\|V\hat{\mathbf{a}} - \mathbf{y}\|_\infty$.
- Determinación del grado crítico $n_{\text{crit}}$ donde la pérdida de cifras significativas destruye la aproximación en `Float32` ($\epsilon_{\text{mach}} \approx 1.19 \times 10^{-7}$).

## 4. Resultados y Conclusiones
> Completar al implementar `scripts/04_vandermonde_float32.py`.

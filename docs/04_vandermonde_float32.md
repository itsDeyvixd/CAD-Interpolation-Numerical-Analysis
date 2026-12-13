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

## 4. Resultados Experimentales

Experimento sobre $f(x) = \frac{1}{1+25x^2}$ en $[-1,1]$ con $n+1$ nodos de Chebyshev, evaluado en una malla de 4001 puntos contra referencia `Decimal(80)`. Constantes IEEE 754: $\epsilon_{32} \approx 1.19\times10^{-7}$, $\epsilon_{64} \approx 2.22\times10^{-16}$.

| $n$ | $\kappa_\infty(V)$ | $\kappa_\infty(V)\cdot\epsilon_{32}$ | Vander F64 | Vander F32 | Newton F64 | Newton F32 |
|----:|----:|----:|----:|----:|----:|----:|
| 4  | 4.695e+01 | 5.60e-06 | 4.020e-01 | 4.020e-01 | 4.020e-01 | 4.020e-01 |
| 8  | 2.655e+03 | 3.17e-04 | 1.708e-01 | 1.708e-01 | 1.708e-01 | 1.708e-01 |
| 12 | 1.033e+05 | 1.23e-02 | 6.922e-02 | 6.915e-02 | 6.922e-02 | 6.922e-02 |
| 16 | 4.269e+06 | 5.09e-01 | 3.261e-02 | 3.266e-02 | 3.261e-02 | 3.261e-02 |
| **18** | **2.498e+07** | **2.98** | 2.249e-02 | 2.183e-02 | 2.249e-02 | 2.249e-02 |
| 20 | 1.616e+08 | 1.93e+01 | 1.533e-02 | 2.742e-02 | 1.533e-02 | 1.533e-02 |
| 24 | 5.928e+09 | 7.07e+02 | 6.948e-03 | 1.054e-01 | 6.948e-03 | 6.908e-02 |
| 28 | 2.234e+11 | 2.66e+04 | 3.078e-03 | 2.428e-01 | 3.078e-03 | **1.966e+00** |
| 32 | 7.825e+12 | 9.33e+05 | 1.402e-03 | 7.097e-02 | 1.402e-03 | **2.005e+01** |
| 40 | 1.044e+16 | 1.24e+09 | 2.944e-04 | 8.347e-01 | 2.895e-04 | **8.852e+03** |

### Grado crítico
- `n_crit_kappa_f32 = 18`: primer grado donde $\kappa_\infty(V)\cdot\epsilon_{32} \ge 1$ (valor 2.98). Desde aquí, una perturbación del tamaño del redondeo de `binary32` domina la solución del sistema $V\mathbf{a}=\mathbf{y}$.
- `n_crit_vandermonde_f32 = null`: el error de Vandermonde en F32 nunca supera el umbral de colapso catastrófico fijado en 1.0 (se queda entre 0.02 y 0.83), por lo que el indicador operativo del colapso es el condicionamiento, no el error absoluto.

## 5. Conclusiones

1. **La representación importa tanto como el algoritmo.** En `Float64` los dos métodos convergen limpiamente (error de 4.020e-01 en $n=4$ a 2.944e-04 en $n=40$, residuo $\le 2.5\times10^{-5}$). El colapso observado es exclusivo de la aritmética de 32 bits.
2. **El condicionamiento fija el punto de quiebre.** El grado crítico $n_{\text{crit}}\approx 18$ coincide exactamente con el cruce $\kappa_\infty(V)\cdot\epsilon_{32}\ge 1$, confirmando la cota $\frac{\|\Delta\mathbf{a}\|}{\|\mathbf{a}\|}\lesssim\kappa(V)\,\epsilon_{\text{mach}}$.
3. **Conclusión matizada sobre Newton.** El cambio a la base de Newton retrasa el colapso de `binary32`, pero no lo evita: sobre la función de Runge las diferencias divididas en F32 también divergen en grados altos (1.966e+00 en $n=28$ hasta 8.852e+03 en $n=40$), porque el mal condicionamiento del problema de interpolación afecta a ambas bases. La ventaja práctica de Newton frente a Vandermonde es la estabilidad en los grados intermedios y la ausencia de la resolución de un sistema lineal mal condicionado.

## 6. Reproducción
```bash
python scripts/04_vandermonde_float32.py
```
Genera `scripts/output/vandermonde_float32.{json,csv}` y los sincroniza en `frontend/public/data/`. La sección **Resultados → M04** de la web los visualiza (crecimiento de $\kappa_\infty(V)$, error de ambos métodos en F32/F64, reconstrucción de la curva y tabla completa).

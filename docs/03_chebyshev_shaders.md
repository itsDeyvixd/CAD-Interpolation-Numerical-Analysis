# Módulo 03 — Aproximación de Funciones en *Shaders* (`chebyshev`)

**Responsable:** Nicolas Betancur · **Institución:** Universidad Nacional de Colombia · **Curso:** Análisis Numérico  
**Script:** `scripts/03_chebyshev_shaders.py`

## 1. Objetivo y Contexto en Shaders GPU
Evaluar por qué los *fragment shaders* reemplazan funciones trascendentes costosas por aproximaciones polinomiales de grado bajo/moderado, y demostrar el papel crítico de los **nodos de Chebyshev** para minimizar la norma infinito $\|f - p_n\|_\infty$.

## 2. Funciones Analíticas de Prueba
1. $\sin(x)$ en $[-\pi, \pi]$ (o $[-\pi/2, \pi/2]$)
2. $\arctan(x)$ en $[-1, 1]$ / $[-4, 4]$
3. $e^{-x^2}$ (kernel gaussiano de *bloom* / *blur*) en $[-2, 2]$

## 3. Métodos Comparados
- Interpolación sobre **nodos equiespaciados** vs. **nodos de Chebyshev** $x_k = \cos\left(\frac{(2k+1)\pi}{2(n+1)}\right)$.
- Constante de Lebesgue $\Lambda_n$ y acotación minimax casi óptima.
- Comparativa `Float32` vs. `Float64`.

## 4. Resultados y Conclusiones
> Completar al implementar `scripts/03_chebyshev_shaders.py`.

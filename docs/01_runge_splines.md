# Módulo 01 — Siluetas y Fenómeno de Runge (`splines`)

**Responsable:** Deyvi Ardila · **Institución:** Universidad Nacional de Colombia · **Curso:** Análisis Numérico  
**Script:** `scripts/01_runge_splines.py` · **Datos:** `scripts/output/runge_splines.{json,csv}`

## 1. Objetivo y Contexto CAD
Analizar por qué la interpolación polinomial global de alto grado sobre nodos equiespaciados falla al reconstruir siluetas o perfiles con curvatura pronunciada, y demostrar cómo los **splines cúbicos por tramos** (naturales y sujetos / *clamped*) garantizan estabilidad y suavidad $C^2$ en sistemas CAD y tipografía vectorial.

## 2. Función Analítica de Prueba
Se evalúa el error verdadero respecto a la función de Runge en $[-1, 1]$ usando referencia exacta `Decimal(80)`:

$$f(x) = \frac{1}{1 + 25x^2}, \qquad f'(x) = \frac{-50x}{(1 + 25x^2)^2}$$

En los extremos del dominio:
$$f'(-1) = \frac{25}{338}, \qquad f'(1) = -\frac{25}{338}$$

## 3. Métodos Comparados
1. **Polinomio global de grado $n$** sobre nodos equiespaciados $x_i = -1 + \frac{2i}{n}$ (Lagrange baricéntrico en `Float64` y Newton en `Float32`/`Float64`).
2. **Spline cúbico natural:** $S''(-1) = S''(1) = 0$.
3. **Spline cúbico sujeto (*clamped*):** $S'(-1) = f'(-1)$, $S'(1) = f'(1)$.

## 4. Métricas y Criterios de Evaluación
- Norma infinito $\|f - p_n\|_\infty$ sobre una malla densa ($M = 2001$ puntos).
- Error RMS ($L_2$ discreto).
- Comparativa directa entre aritmética IEEE 754 `Float32` (`binary32`) y `Float64` (`binary64`).
- Complejidad computacional: $O(n)$ mediante algoritmo de Thomas tridiagonal para splines vs. $O(n^2)$ para Newton/Lagrange.

## 5. Resultados Observados (Plantilla de Análisis)
> Completar tras ejecutar `python scripts/01_runge_splines.py` e interpretar la transición entre divergencia exponencial de Lagrange y convergencia $O(h^4)$ de splines.

## 6. Conexión con Motores Gráficos y CAD
- Curvas Bézier cúbicas por tramos y B-splines/NURBS en Blender, Rhino y AutoCAD.
- Glifos TrueType/OpenType (contornos cuadráticos y cúbicos por segmentos).

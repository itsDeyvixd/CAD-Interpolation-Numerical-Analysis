# Módulo 01 — Siluetas y Fenómeno de Runge (`splines`)

**Responsable:** Deyvi Ardila · **Institución:** Universidad Nacional de Colombia · **Curso:** Análisis Numérico  
**Script:** `scripts/01_runge_splines.py` · **Datos:** `scripts/output/runge_splines.{json,csv}`

---

## 1. Planteamiento del Problema y Contexto CAD

En diseño asistido por computadora (CAD), modelado de superficies y tipografía vectorial, una silueta suave se define mediante puntos de control sobre una curva paramétrica o funcional. La pregunta central de este módulo es:

> *¿Por qué aumentar el grado $n$ de un polinomio interpolante global sobre nodos equiespaciados hace que las curvas oscilen violentamente en los extremos, mientras que los splines cúbicos por tramos convergen de manera estable incluso en aritmética `IEEE 754 Float32`?*

---

## 2. Fundamentación Matemática

### 2.1 Error Polinomial Global y Fenómeno de Runge
Para $n + 1$ nodos distintos $\{x_0, \dots, x_n\} \subset [-1, 1]$, el error de interpolación del único polinomio global $P_n(x)$ de grado $\le n$ es:

$$f(x) - P_n(x) = \frac{f^{(n+1)}(\xi(x))}{(n+1)!} \prod_{i=0}^{n}(x - x_i)$$

Con nodos equiespaciados $x_i = -1 + \frac{2i}{n}$, el producto nodal $\prod (x - x_i)$ crece drásticamente cerca de los bordes $\pm 1$ y la constante de Lebesgue diverge exponencialmente:

$$\Lambda_n^{\text{Unif}} \sim \frac{2^{n+1}}{e\,n\ln n} \quad \Longrightarrow \quad \lim_{n \to \infty} \|f_1 - P_n\|_\infty = \infty$$

### 2.2 Splines Cúbicos $C^2$ y Sistema Tridiagonal
Particionando $[-1, 1]$ en $n$ subintervalos $[x_i, x_{i+1}]$ de paso $h_i = x_{i+1} - x_i$, un spline cúbico por tramos:

$$S_i(x) = a_i + b_i(x - x_i) + c_i(x - x_i)^2 + d_i(x - x_i)^3, \qquad c_i = \frac{S''(x_i)}{2}$$

impone continuidad de posición ($C^0$), tangente ($C^1$) y curvatura ($C^2$), generando el sistema tridiagonal estrictamente diagonal dominante:

$$h_{i-1} c_{i-1} + 2(h_{i-1} + h_i) c_i + h_i c_{i+1} = 3\left(\frac{y_{i+1} - y_i}{h_i} - \frac{y_i - y_{i-1}}{h_{i-1}}\right), \qquad i = 1, \dots, n-1$$

Con dos condiciones de frontera:
1. **Natural:** $c_0 = c_n = 0$ ($S''(-1) = S''(1) = 0$).
2. **Sujeto (*Clamped*):** $S'(-1) = f'(-1)$ y $S'(1) = f'(1)$.
3. **Not-a-Knot:** continuidad de la tercera derivada $S'''$ en $x_1$ y $x_{n-1}$ ($d_0 = d_1$, $d_{n-2} = d_{n-1}$).

### 2.3 Teorema de Optimalidad de Curvatura (Holladay)
Entre todas las funciones $g \in C^2[-1, 1]$ que interpolan los puntos $(x_i, y_i)$ (y comparten $g'(\pm 1) = f'(\pm 1)$ en el caso sujeto), el spline cúbico minimiza de forma única el funcional de energía elástica de curvatura:

$$E[g] = \int_{-1}^{1} [g''(x)]^2 \, dx$$

Físicamente, esto equivale al perfil de equilibrio de una regla flexible (fleje de dibujante) obligada a pasar por los nodos de control sin introducir ondulaciones espurias.

### 2.4 Cota de Convergencia (Hall–Meyer)
Si $f \in C^4[-1, 1]$ y las fronteras se prescriben con exactitud (Clamped o Not-a-Knot):

$$\|f - S_{\text{clamped}}\|_\infty \le \frac{5}{384}\,h^4\,\|f^{(4)}\|_\infty, \qquad \|f' - S'\|_\infty \le \frac{1}{24}\,h^3\,\|f^{(4)}\|_\infty$$

Por el contrario, cuando $f''(\pm 1) \neq 0$, imponer $S''(\pm 1) = 0$ en el spline Natural introduce un error de capa límite de orden $\mathcal{O}(h^2)$ junto a los extremos.

---

## 3. Diseño Experimental

- **Referencia analítica exacta:** `Decimal(80)` (80 dígitos decimales) evaluada sobre una malla densa de $M = 4001$ puntos en $[-1, 1]$.
- **Perfiles analíticos evaluados:**
  - **Perfil 1 ($f_1$, Runge clásica):** $f_1(x) = \frac{1}{1 + 25x^2}$, con $f_1''(\pm 1) = 0.2105$.
  - **Perfil 2 ($f_2$, Silueta CAD asimétrica):** $f_2(x) = \frac{1}{1 + 25(x - 0.2)^2} + 0.35\cos(\pi x)$, con $f_2''(-1) = 3.5600$ y $f_2''(1) = 3.9327$.
- **Aritmética IEEE 754:** Simulación paso a paso en `Float32` (`binary32`, $\epsilon_{32} \approx 1.19 \times 10^{-7}$) mediante redondeo `struct.pack('!f')` frente a `Float64` (`binary64`).
- **Tamaños evaluados:** $n \in \{4, 6, 8, 10, 12, 16, 20, 24, 32, 48, 64, 96, 128, 256\}$.

---

## 4. Resultados Experimentales

### 4.1 Perfil 1 — Función de Runge clásica $f_1(x) = \frac{1}{1 + 25x^2}$

| $n$ | Lagrange `F64` | Newton `F32` | Natural `F64` | Clamped `F64` | Clamped `F32` | Not-a-Knot `F64` | Orden $\alpha$ (Clamped) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | `4.384e-01` | `4.384e-01` | `2.793e-01` | `2.714e-01` | `2.714e-01` | `3.171e-01` | — |
| 8 | `1.045e+00` | `1.045e+00` | `5.607e-02` | `5.607e-02` | `5.607e-02` | `5.615e-02` | `2.89` |
| 16 | `1.439e+01` | `1.439e+01` | `3.745e-03` | `3.745e-03` | `3.745e-03` | `3.745e-03` | `2.13` |
| 32 | `5.059e+03` | `6.065e+03` | `6.555e-04` | `6.555e-04` | `6.555e-04` | `6.555e-04` | `3.75` |
| 64 | `2.884e+11` | `6.591e+13` | `4.032e-05` | `4.032e-05` | `4.033e-05` | `4.032e-05` | `4.13` |
| 96 | `1.904e+07` *(cancelación)* | `OVERFLOW` | `7.648e-06` | `7.648e-06` | `7.628e-06` | `7.648e-06` | `4.10` |
| 128 | `3.294e+03` *(cancelación)* | `OVERFLOW` | `2.522e-06` | `2.380e-06` | `2.404e-06` | `2.380e-06` | `4.06` |
| 256 | `1.224e+04` *(cancelación)* | `OVERFLOW` | `6.306e-07` | `1.462e-07` | `1.688e-07` | `1.462e-07` | `4.03` |

### 4.2 Perfil 2 — Silueta CAD asimétrica $f_2(x) = \frac{1}{1 + 25(x - 0.2)^2} + 0.35\cos(\pi x)$

Dado que $f_2''(-1) = 3.5600$ y $f_2''(1) = 3.9327$, la discrepancia de frontera del spline Natural queda completamente expuesta:

| $n$ | Lagrange `F64` | Newton `F32` | Natural `F64` | Clamped `F64` | Clamped `F32` | Not-a-Knot `F64` | Orden $\alpha$ (Clamped) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | `9.330e-01` | `9.330e-01` | `1.145e-01` | `1.134e-01` | `1.134e-01` | `1.163e-01` | `3.37` |
| 16 | `4.039e+00` | `4.039e+00` | `2.321e-02` | `2.321e-02` | `2.321e-02` | `2.321e-02` | `1.32` |
| 32 | `3.282e+03` | `3.255e+03` | `9.429e-04` | `9.429e-04` | `9.430e-04` | `9.429e-04` | `5.27` |
| 48 | `7.231e+05` | `5.692e+06` | `3.356e-04` | `1.519e-04` | `1.519e-04` | `1.519e-04` | `4.50` |
| 64 | `5.654e+10` | `1.185e+14` | `1.887e-04` | `4.473e-05` | `4.473e-05` | `4.473e-05` | `4.25` |
| 128 | `6.739e+02` *(cancelación)* | `OVERFLOW` | `4.714e-05` | `2.417e-06` | `2.461e-06` | `2.417e-06` | `4.15` |
| 256 | `8.716e+03` *(cancelación)* | `OVERFLOW` | `1.178e-05` | `1.465e-07` | `2.009e-07` | `1.465e-07` | `4.04` |

### 4.3 Hallazgos Numéricos Clave
1. **Explosión global y desbordamiento `binary32`:** En $n = 64$, Newton `Float32` alcanza error de $6.59 \times 10^{13}$ ($f_1$) y $1.18 \times 10^{14}$ ($f_2$), y para $n \ge 96$ desborda la representación `Float32` ($\sim 3.4 \times 10^{38}$). Incluso Lagrange baricéntrico en `Float64` sufre cancelación catastrófica de pesos alternantes desde $n \ge 96$.
2. **Orden $\mathcal{O}(h^2)$ vs. $\mathcal{O}(h^4)$ en frontera:** En $f_2$, al pasar de $n = 64$ a $n = 256$ ($h$ se reduce $4\times$), Natural reduce el error $16\times$ ($1.887\times 10^{-4} \to 1.178\times 10^{-5}$, exacto $4^2$), mientras Clamped y Not-a-Knot lo reducen $\sim 305\times$ ($4.473\times 10^{-5} \to 1.465\times 10^{-7}$, orden $\alpha \approx 4.04$).
3. **Piso de redondeo en `Float32`:** En $n = 256$, `Clamped F32` comienza a separarse de `Clamped F64` ($2.009\times 10^{-7}$ vs. $1.465\times 10^{-7}$ en $f_2$) al acercarse al límite de mantisa de 23 bits.
4. **Complejidad computacional:** El algoritmo de Thomas construye el spline en $\mathcal{O}(n)$ ($28n + 12$ FLOPs), frente a $\mathcal{O}(n^2)$ en diferencias divididas de Newton ($\frac{3}{2}n(n+1)$ FLOPs). Para $n = 256$: ~7,180 FLOPs (Thomas) vs. ~98,688 FLOPs (Newton).

---

## 5. Conexión con Motores Gráficos, CAD y Tipografía
- **Blender / Rhino / AutoCAD (NURBS y B-splines):** Emplean segmentos cúbicos locales con matrices banda estrictamente diagonal dominantes ($\kappa \approx 3$), eliminando el fenómeno de Runge y manteniendo estabilidad en GPU.
- **Fuentes TrueType / OpenType y gráficos vectoriales SVG:** Representan cada contorno mediante curvas Bézier cuadráticas o cúbicas por tramos; editar un nodo solo afecta localmente a su vecindad inmediata.

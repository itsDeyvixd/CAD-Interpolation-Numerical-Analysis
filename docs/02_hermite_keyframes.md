# Módulo 02 — Animación y *Keyframes* (`hermite`)

**Responsable:** German Rodriguez · **Institución:** Universidad Nacional de Colombia · **Curso:** Análisis Numérico  
**Script:** `scripts/02_hermite_keyframes.py`

## 1. Objetivo y Contexto en Animación
Estudiar cómo los editores de curvas (*Graph Editor* en Blender, Maya o motores de videojuegos) interpolan *keyframes* preservando posición y velocidad tangencial ($f$ y $f'$), evitando sobreimpulsos artificiales y evaluando la sensibilidad ante perturbaciones en las derivadas.

## 2. Funciones Analíticas de Prueba
- Trayectoria suave oscilatoria / sigmoide analítica con derivadas exactas conocidas en $[a, b]$.

## 3. Métodos Comparados
1. **Interpolación de Hermite osculatoria** en $n$ nodos ($2n$ condiciones: $f(x_i), f'(x_i)$).
2. **Interpolación de Lagrange** en $2n$ nodos (mismo grado polinomial $2n-1$, solo valores de $f$).

## 4. Experimento de Estabilidad y Perturbaciones
- Inyectar perturbaciones controladas $\delta = 10^{-k}$ ($k \in \{1, \dots, 7\}$) sobre las derivadas $f'(x_i)$.
- Medir el factor de amplificación $\frac{\|\tilde{H} - H\|_\infty}{\delta}$ en `Float32` vs. `Float64`.

## 5. Resultados y Conclusiones
> Completar al implementar `scripts/02_hermite_keyframes.py`.

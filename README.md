# CAD Interpolation & IEEE 754 Numerical Analysis

**Universidad Nacional de Colombia · Curso: Análisis Numérico**

> *"¿Cómo logra un motor gráfico dibujar curvas suaves, fuentes tipográficas y animaciones precisas sin que los polinomios 'exploten' ni colapsen en `Float32`?"*

Este proyecto investiga **interpolación y aproximación de funciones** aplicadas a **Gráficos por Computadora, Diseño CAD y Animación**. Todos los experimentos se evalúan contra **funciones analíticas exactas conocidas** (referencia en precisión arbitraria con `Decimal(80)` en Python), midiendo el error verdadero en norma infinito $\|f - p_n\|_\infty$, condicionamiento $\kappa(A)$, estabilidad ante perturbaciones, convergencia, complejidad algorítmica y el impacto de la aritmética **IEEE 754 `Float32` (`binary32`) vs. `Float64` (`binary64`)**.

---

## Equipo de Investigación y Módulos

1. **Deyvi Ardila — M01: Siluetas y Fenómeno de Runge (`splines`)**  
   Reconstrucción de perfiles curvos ($f(x) = \frac{1}{1+25x^2}$ en $[-1, 1]$) con nodos equiespaciados. Comparación entre polinomio interpolante global de grado $n$ vs. **Splines cúbicos naturales y sujetos (*clamped*)**.
2. **German Rodriguez — M02: Animación y *Keyframes* (`hermite`)**  
   Control de posición y velocidad tangencial. Comparación entre **interpolación de Hermite** ($n$ nodos con $f$ y $f'$) vs. **Lagrange** ($2n$ nodos), midiendo la amplificación del error ante perturbaciones $\delta = 10^{-k}$ en las derivadas.
3. **Nicolas Betancur — M03: Aproximación de Funciones en *Shaders* (`chebyshev`)**  
   Aproximación polinomial rápida de funciones costosas en GPU ($\sin x$, $\arctan x$, $e^{-x^2}$). Comparativa de convergencia $\|f - p_n\|_\infty$ entre **nodos equiespaciados y nodos de Chebyshev**.
4. **Juan Huertas — M04: Precisión de GPU `Float32` vs. `Float64` (`vandermonde`)**  
   Construcción del mismo polinomio interpolante (nodos de Chebyshev) mediante **matriz de Vandermonde** vs. **Diferencias Divididas de Newton** (evaluación anidada). Medición de $\kappa(V)$ y detección del grado exacto donde `binary32` colapsa.

---

## Estructura del Proyecto

```text
CAD-Interpolation-Numerical-Analysis/
├── README.md
├── docs/                       # Informes teóricos y experimentales de los 4 módulos
├── scripts/                    # Experimentos numéricos en Python (Decimal(80) + IEEE 754)
│   ├── common/ieee754.py
│   ├── 01_runge_splines.py
│   ├── 02_hermite_keyframes.py
│   ├── 03_chebyshev_shaders.py
│   ├── 04_vandermonde_float32.py
│   └── output/                 # Datasets generados (.json y .csv)
└── frontend/                   # Aplicación web interactiva (React 19 + Vite + Tailwind v4)
    ├── public/data/            # Copia sincronizada de resultados para el visor
    └── src/
        ├── components/         # Laboratorios SVG, KaTeX, rejilla CAD y navegación
        ├── lib/                # Simulador Float32/Float64 y evaluadores numéricos
        ├── pages/              # Landing principal
        └── sections/           # Secciones 00..04 (Inicio, Intuición, Resultados, Conclusiones, IA)
```

---

## Ejecución Rápida

### 1. Scripts Numéricos (Python 3)
```bash
python scripts/01_runge_splines.py
```
Genera `scripts/output/runge_splines.json` y `scripts/output/runge_splines.csv`, sincronizados automáticamente en `frontend/public/data/`.

### 2. Frontend Interactivo (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Abrir `http://localhost:5173`.

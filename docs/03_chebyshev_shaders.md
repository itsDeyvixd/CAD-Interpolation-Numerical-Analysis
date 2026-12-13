# Módulo 03 — Aproximación de Funciones en *Shaders* (`chebyshev`)

**Responsable:** Nicolas Betancur · **Institución:** Universidad Nacional de Colombia · **Curso:** Análisis Numérico

---

# AproximaciÃ³n Polinomial de Funciones en Shaders: Nodos de Chebyshev frente a Nodos Uniformes en Sombreado, CÃ¡usticas y Mapeo Tonal

## Resumen

En este trabajo formulamos el estudio numÃ©rico de la aproximaciÃ³n polinomial de funciones suaves y no lineales utilizadas en computaciÃ³n grÃ¡fica en tiempo real, centrÃ¡ndonos en las aplicaciones de sombreado basado en fÃ­sica, cÃ¡lculo de cÃ¡usticas y mapeo tonal. El propÃ³sito del documento es establecer las bases teÃ³ricas y la pregunta de investigaciÃ³n que guiarÃ¡n la comparaciÃ³n experimental entre la interpolaciÃ³n con nodos uniformes y con nodos de Chebyshev sobre intervalos acotados. AdemÃ¡s, examinamos el papel que desempeÃ±an la representaciÃ³n algebraica del polinomio interpolante, el esquema de evaluaciÃ³n de Horner y las restricciones de la aritmÃ©tica de punto flotante de precisiÃ³n media y simple propias de las unidades de procesamiento grÃ¡fico. Con ello, delimitamos un marco experimental concreto para determinar hasta quÃ© grado polinomial resulta beneficioso refinar una aproximaciÃ³n antes de que el fenÃ³meno de Runge o los errores de redondeo degraden la precisiÃ³n numÃ©rica.

## 1. MotivaciÃ³n: El Costo de las Funciones Trascendentes en GrÃ¡ficos por Computador

En los motores de renderizado en tiempo real y en los trazadores de rayos, los programas ejecutados en la unidad de procesamiento grÃ¡fico, conocidos como *shaders*, evalÃºan ecuaciones fÃ­sicas y geomÃ©tricas de forma masiva para determinar el color de millones de pÃ­xeles en cada cuadro. Como documentan Briggs y Panchekha en *Faster Math Functions, Soundly*, las implementaciones matemÃ¡ticas de bibliotecas estÃ¡ndar como GLibC, OpenLibm o AMD LibM estÃ¡n diseÃ±adas para ser vÃ¡lidas en todo el rango representable de punto flotante y garantizar una precisiÃ³n cercana al Ãºltimo bit. Alcanzar ese nivel de exactitud exige pasos internos costosos, como la reducciÃ³n de rango, ramificaciones condicionales y decenas de operaciones aritmÃ©ticas, lo que convierte a las funciones trascendentes nativas en un cuello de botella cuando se invocan millones de veces por segundo.

Sin embargo, el renderizado grÃ¡fico posee una tolerancia natural al error numÃ©rico. SegÃºn explican Briggs y Panchekha en su anÃ¡lisis del trazador de rayos POV-Ray, la imagen final suele cuantizarse a ocho bits por canal de color y, en muchos casos, se somete posteriormente a compresiÃ³n de imagen o video. Por este motivo, cuando se conoce de antemano que el argumento de una funciÃ³n pertenece a un intervalo cerrado y acotado $[a, b]$, no es necesario pagar el costo de una biblioteca matemÃ¡tica general. La estrategia habitual consiste en precalcular fuera de lÃ­nea un polinomio de grado bajo que aproxime a la funciÃ³n objetivo en ese dominio especÃ­fico y evaluarlo dentro del *shader* mediante multiplicaciones y sumas anidadas, conocidas como el esquema de Horner. En la prÃ¡ctica industrial, Michal Drobot demuestra en *FastMath.hlsl* cÃ³mo aproximaciones polinomiales de cuarto orden para funciones trigonomÃ©tricas inversas alcanzan precisiones del orden de $7 \times 10^{-5}$ radianes con apenas diecisÃ©is instrucciones aritmÃ©ticas, mientras que Miles Macklin reporta en *Faster Fog* que expresar un polinomio aproximante de grado tres en forma de Horner ahorra cuatro ciclos de reloj adicionales en un *fragment shader*.

## 2. Â¿QuÃ© Simulan Estas Funciones en Sombreado Basado en FÃ­sica, CÃ¡usticas y Mapeo Tonal?

Las funciones trascendentes y no lineales que se reemplazan por polinomios en un *shader* modelan interacciones fÃ­sicas concretas entre la luz, la geometrÃ­a de las superficies y la respuesta del sensor visual. Para acotar nuestra exploraciÃ³n numÃ©rica a un conjunto fijo de fenÃ³menos, agrupamos las funciones de interÃ©s en tres subaplicaciones especÃ­ficas del renderizado, las cuales se resumen en la Tabla 1 junto con sus dominios acotados y fuentes de referencia.

| SubaplicaciÃ³n grÃ¡fica | FenÃ³meno fÃ­sico simulado | FunciÃ³n representativa | Dominio acotado tÃ­pico | Referencia principal |
| :--- | :--- | :--- | :--- | :--- |
| Sombreado basado en fÃ­sica | CÃ¡lculo del Ã¡ngulo de incidencia entre normal y vector de luz | $\arccos(x)$ | $[-1, 1]$ o $[0, 1]$ | Drobot (*FastMath.hlsl*) |
| CÃ¡usticas y trazado de rayos | ProyecciÃ³n angular de fotones refractados y reflejados | $\sin(x)$ y $\cos(x)$ | $[-\pi, \pi]$ o $[-\pi/4, \pi/4]$ | Briggs y Panchekha (*POV-Ray*) |
| Mapeo tonal y atenuaciÃ³n | CompresiÃ³n de rango dinÃ¡mico alto (HDR) a pantalla visible | Curvas exponenciales o racionales tipo Reinhard $kx / (1 + kx)$ | $[0, L_{\max}]$ | Macklin (*Faster Fog*) |

**Tabla 1.** Funciones representativas, dominios acotados y fenÃ³menos simulados en las tres aplicaciones grÃ¡ficas seleccionadas para el estudio.

En primer lugar, dentro del **sombreado basado en fÃ­sica**, la iluminaciÃ³n directa e indirecta depende de los Ã¡ngulos entre los vectores normales de una superficie y las direcciones de luz o de vista. Dado que estos vectores son unitarios, su producto punto cae en $[-1, 1]$ (o en $[0, 1]$ cuando se restringe al hemisferio visible), pero transformar ese coseno en un Ã¡ngulo fÃ­sico requiere evaluar $\arccos(x)$. En implementaciones reales como la biblioteca *Shader Fast Math Lib* de Drobot, funciones como `acosFast4` sustituyen la llamada exacta por un polinomio de cuarto orden para mantener el presupuesto de ciclos de GPU bajo control con una precisiÃ³n de $7 \times 10^{-5}$ radianes.

En segundo lugar, en el cÃ¡lculo de **cÃ¡usticas y trazado de rayos**, la simulaciÃ³n de luz concentrada tras atravesar o reflejarse en superficies transparentes (como agua o vidrio) exige proyectar trayectorias de fotones mediante las funciones trigonomÃ©tricas $\sin(x)$ y $\cos(x)$. En el caso de estudio de Briggs y Panchekha sobre la escena *grenadine* en POV-Ray, una fracciÃ³n sustancial del tiempo de cÃ³mputo recae en estas evaluaciones repetitivas; allÃ­ se evidencia que sustituirlas por aproximaciones burdas genera artefactos visuales notorios en el vidrio y la superficie del lÃ­quido, mientras que polinomios calibrados sobre intervalos acotados como $[-\pi, \pi]$ logran acelerar el renderizado un $9\%$ sin pÃ©rdida perceptual de calidad.

En tercer lugar, el **mapeo tonal** (*tone mapping*) comprime las intensidades luminosas fÃ­sicas de una escena de alto rango dinÃ¡mico (HDR) hacia el rango acotado representable en un monitor. Estas curvas de compresiÃ³n suelen formularse mediante funciones exponenciales o racionales suaves, como la curva bÃ¡sica de Reinhard mencionada por Macklin, definida por $\frac{kx}{1+kx}$, o funciones sigmoidales con asÃ­ntotas suaves que atenÃºan las altas luces sin saturar el color. Al igual que ocurre con $\arctan(x)$ en la dispersiÃ³n atmosfÃ©rica, su comportamiento no lineal suave en intervalos acotados las convierte en candidatas directas para la aproximaciÃ³n polinomial.

## 3. Fundamentos de InterpolaciÃ³n: Nodos, Origen y PropÃ³sito

Para comprender por quÃ© ciertas aproximaciones polinomiales funcionan en *shaders* y otras fallan de manera abrupta, es necesario precisar quÃ© son los nodos de interpolaciÃ³n, de dÃ³nde provienen y cÃ³mo determinan tanto el error teÃ³rico como la estabilidad numÃ©rica del cÃ¡lculo.

### 3.1. DefiniciÃ³n, origen y uso de los nodos

En interpolaciÃ³n polinomial, los **nodos** son un conjunto finito de $n + 1$ puntos distintos $x_0, x_1, \dots, x_n$ seleccionados dentro de un intervalo cerrado $[a, b]$, sobre los cuales se conoce o se evalÃºa el valor de una funciÃ³n objetivo $f$. SegÃºn se estudia en el capÃ­tulo sobre aproximaciÃ³n de funciones del texto guÃ­a de Kincaid y Cheney, dada cualquier colecciÃ³n de $n + 1$ nodos distintos, existe un Ãºnico polinomio $p_n$ de grado a lo mÃ¡s $n$ que satisface las condiciones de interpolaciÃ³n $p_n(x_i) = f(x_i)$ para cada $i = 0, 1, \dots, n$.

El origen de los nodos depende de la naturaleza del problema. En problemas empÃ­ricos, los nodos vienen fijados de antemano por mediciones experimentales o tablas de datos. En cambio, en el contexto de las aproximaciones para *shaders*, la funciÃ³n $f$ es conocida analÃ­ticamente, pero resulta costosa de evaluar en tiempo real; por lo tanto, los nodos surgen como una **elecciÃ³n de diseÃ±o** previa a la compilaciÃ³n. Se eligen $n + 1$ abscisas estratÃ©gicas donde se evalÃºa $f$ con alta precisiÃ³n fuera de lÃ­nea para construir $p_n$, de modo que en tiempo de ejecuciÃ³n la GPU evalÃºe Ãºnicamente el polinomio $p_n(x)$ en cualquier punto intermedio $x \in [a, b]$.

### 3.2. Error de interpolaciÃ³n, nodos uniformes y fenÃ³meno de Runge

La calidad de esta sustituciÃ³n se mide mediante el teorema del error de interpolaciÃ³n. Si $f$ posee al menos $n + 1$ derivadas continuas en $[a, b]$, entonces para todo $x \in [a, b]$ existe un punto $\xi_x$ en el interior del intervalo tal que el error puntual viene dado por

$$f(x) - p_n(x) = \frac{1}{(n + 1)!} f^{(n + 1)}(\xi_x) \prod_{i=0}^{n} (x - x_i).$$

Al tomar la norma del mÃ¡ximo sobre el intervalo $[a, b]$, esta identidad separa el error en dos factores claramente diferenciados: la regularidad intrÃ­nseca de la funciÃ³n, medida por $\max_{\xi \in [a, b]} |f^{(n+1)}(\xi)|$, y un factor puramente geomÃ©trico determinado por la distribuciÃ³n de los nodos, dado por $\max_{x \in [a, b]} \left|\prod_{i=0}^{n} (x - x_i)\right|$.

La elecciÃ³n mÃ¡s intuitiva consiste en utilizar **nodos uniformes** (igualmente espaciados), dividiendo $[a, b]$ en subintervalos de igual longitud. No obstante, esta distribuciÃ³n concentra el crecimiento del producto nodal $\prod_{i=0}^{n} (x - x_i)$ cerca de los extremos del intervalo. Como demostrÃ³ Carl Runge en 1901 al interpolar la funciÃ³n suave $f(x) = (x^2 + 1)^{-1}$ en $[-5, 5]$, aumentar el grado $n$ con nodos uniformes no garantiza la convergencia: la sucesiÃ³n de errores $\|f - p_n\|_\infty$ no estÃ¡ acotada y exhibe oscilaciones violentas cerca de los bordes, fenÃ³meno conocido como el **fenÃ³meno de Runge**. AdemÃ¡s, como establece el teorema de Faber de 1914, para cualquier sistema fijo de nodos existe siempre una funciÃ³n continua cuyos polinomios interpolantes no convergen uniformemente.

### 3.3. Nodos de Chebyshev y relaciÃ³n con la aproximaciÃ³n minimax

Para evitar las oscilaciones de Runge, se busca escoger los nodos de modo que minimicen el factor geomÃ©trico del error. En el intervalo estÃ¡ndar $[-1, 1]$, los **polinomios de Chebyshev** de primer tipo se definen por la forma cerrada $T_n(x) = \cos(n \cos^{-1} x)$ para $n \ge 0$, y satisfacen $|T_n(x)| \le 1$ en todo $[-1, 1]$. Como se demuestra en el texto de Kincaid y Cheney, el polinomio mÃ³nico de grado $n + 1$ que alcanza la menor desviaciÃ³n mÃ¡xima respecto a cero en $[-1, 1]$ es $2^{-n} T_{n+1}(x)$. En consecuencia, al elegir los nodos como los ceros de $T_{n+1}(x)$, dados por

$$x_i = \cos\left(\frac{2i + 1}{2n + 2}\pi\right), \quad i = 0, 1, \dots, n,$$

el producto nodal alcanza su cota mÃ­nima posible, $\max_{x \in [-1, 1]} \left|\prod_{i=0}^{n} (x - x_i)\right| = 2^{-n}$. GeomÃ©tricamente, estos **nodos de Chebyshev** se agrupan con mayor densidad cerca de los extremos $-1$ y $1$, compensando el crecimiento natural de los polinomios en los bordes. Para un intervalo general $[a, b]$, los nodos se trasladan mediante el cambio de variable afÃ­n $t_i = \frac{a + b}{2} + \frac{b - a}{2} x_i$.

En la prÃ¡ctica de los *shaders*, tambiÃ©n se emplea la **aproximaciÃ³n minimax**, que busca el polinomio de grado $n$ que minimiza directamente el error peor-caso $\|f - p\|_\infty$ mediante el algoritmo iterativo de intercambio de Remez. SegÃºn se detalla en la *NIST Digital Library of Mathematical Functions* y en la documentaciÃ³n del algoritmo de Remez, la interpolaciÃ³n en nodos de Chebyshev ofrece una soluciÃ³n analÃ­tica explÃ­cita que suele estar muy prÃ³xima al Ã³ptimo minimax (con una constante de Lebesgue acotada logarÃ­tmicamente por $\frac{2}{\pi} \log(n + 1) + 1$) y sirve precisamente como punto de partida estÃ¡ndar para inicializar el algoritmo de Remez.

### 3.4. RepresentaciÃ³n del polinomio, esquema de Horner y precisiÃ³n finita

Incluso con una buena elecciÃ³n de nodos, la forma en que se construye y evalÃºa el polinomio determina su estabilidad numÃ©rica. Resolver el sistema lineal asociado a la base monomial $1, x, \dots, x^n$ mediante la **matriz de Vandermonde** es un procedimiento mal condicionado y costoso que los textos numÃ©ricos desaconsejan. En su lugar, la **forma de Newton** basada en diferencias divididas construye el polinomio sobre una matriz triangular inferior, mientras que la **forma baricÃ©ntrica de Lagrange** mantiene estabilidad numÃ©rica al evaluar el interpolante incluso frente a perturbaciones en los pesos. Una vez obtenidos los coeficientes, la evaluaciÃ³n en el *shader* se realiza mediante el **esquema de Horner**, que anida las multiplicaciones para minimizar tanto el conteo de operaciones como la propagaciÃ³n del redondeo.

Finalmente, las GPU modernas operan bajo restricciones estrictas de **aritmÃ©tica de precisiÃ³n finita** regidas por el estÃ¡ndar IEEE 754. Mientras que la precisiÃ³n doble (`Float64`) dispone de 53 bits de mantisa y un Ã©psilon de mÃ¡quina aproximado de $2.22 \times 10^{-16}$, los *shaders* utilizan habitualmente **precisiÃ³n simple** (`Float32`, con 23 bits de mantisa y unidad de redondeo $2^{-24} \approx 5.96 \times 10^{-8}$) y, cada vez con mayor frecuencia en hardware grÃ¡fico mÃ³vil o de sombreado rÃ¡pido, **precisiÃ³n media** (`Float16`, con 10 bits de mantisa y $\epsilon = 2^{-11} \approx 4.88 \times 10^{-4}$). Esta limitaciÃ³n impone un techo fÃ­sico: mÃ¡s allÃ¡ de cierto grado polinomial, el error de redondeo acumulado al evaluar potencias o diferencias en `Float16` o `Float32` supera la ganancia teÃ³rica del truncamiento, impidiendo mejorar la aproximaciÃ³n.

## 4. Pregunta de InvestigaciÃ³n y Alcance de los Experimentos

Con base en la motivaciÃ³n grÃ¡fica y los fundamentos teÃ³ricos expuestos, formulamos la siguiente pregunta central para guiar nuestro estudio experimental:

> **Pregunta principal:** Al aproximar funciones suaves no lineales propias del sombreado basado en fÃ­sica, el cÃ¡lculo de cÃ¡usticas y el mapeo tonal sobre intervalos acotados mediante polinomios interpolantes de grado $n$, Â¿cÃ³mo se comportan los nodos uniformes frente a los nodos de Chebyshev en tÃ©rminos de error en norma del mÃ¡ximo $\|f - p_n\|_\infty$, apariciÃ³n del fenÃ³meno de Runge, condicionamiento de la representaciÃ³n polinomial y grado mÃ¡ximo Ãºtil antes de que el error de redondeo en precisiÃ³n finita (`Float16` y `Float32`) domine al error de truncamiento?

Para responder de manera sistemÃ¡tica y cuantitativa a esta pregunta, desglosamos la exploraciÃ³n en tres subpreguntas concretas que estructurarÃ¡n los experimentos numÃ©ricos:

1. **Divergencia frente a convergencia:** Â¿A partir de quÃ© grado polinomial $n$ se manifiestan las oscilaciones de Runge con nodos uniformes en funciones racionales de mapeo tonal o funciones trigonomÃ©tricas inversas, y en quÃ© magnitud reduce el error mÃ¡ximo la distribuciÃ³n de nodos de Chebyshev?
2. **Estabilidad de la representaciÃ³n:** Â¿CÃ³mo varÃ­a el nÃºmero de condiciÃ³n de la matriz de Vandermonde al crecer $n$ frente a la estabilidad obtenida al construir el interpolante mediante diferencias divididas de Newton o la forma baricÃ©ntrica de Lagrange en precisiÃ³n simple?
3. **Techo de precisiÃ³n finita en la evaluaciÃ³n:** Al evaluar los polinomios interpolantes mediante el esquema de Horner en aritmÃ©tica `Float16` y `Float32` frente a una referencia en `Float64`, Â¿en quÃ© grado crÃ­tico $n^*$ se estanca o empeora el error debido a la acumulaciÃ³n de redondeo?

Para mantener los experimentos completamente fijos y reproducibles, la Tabla 2 establece las funciones objetivo, los intervalos acotados y los formatos de precisiÃ³n que se evaluarÃ¡n en la etapa experimental del trabajo. En particular, para la funciÃ³n $\arccos(x)$ se incluye tanto el intervalo completo como un subintervalo alejado de los extremos ($\pm 0.99$) debido a que la derivada $\arccos'(x) = -(1 - x^2)^{-1/2}$ presenta una singularidad en $\pm 1$, lo cual afecta directamente la cota teÃ³rica del error de interpolaciÃ³n.

| Caso experimental | FunciÃ³n objetivo | Intervalo acotado | AplicaciÃ³n representada | Formatos a evaluar |
| :--- | :--- | :--- | :--- | :--- |
| Caso A (Sombreado PBR) | $f_1(x) = \arccos(x)$ | $[0, 0.99]$ y $[-1, 1]$ | Ãngulo de incidencia desde producto punto | `Float16`, `Float32`, `Float64` |
| Caso B (CÃ¡usticas) | $f_2(x) = \sin(x)$ | $[-\pi, \pi]$ | ProyecciÃ³n angular en trazado de rayos | `Float16`, `Float32`, `Float64` |
| Caso C (Mapeo tonal / Runge) | $f_3(x) = \frac{1}{1 + 25x^2}$ y $f_4(x) = \frac{x}{1 + x}$ | $[-1, 1]$ y $[0, 10]$ | Contraste entre curva tipo Runge y curva Reinhard | `Float16`, `Float32`, `Float64` |

**Tabla 2.** DefiniciÃ³n fija de las funciones, dominios acotados y precisiones de mÃ¡quina que conformarÃ¡n los experimentos numÃ©ricos del estudio.

## Referencias

1. Briggs, I., & Panchekha, P. (2021). *Faster Math Functions, Soundly*. arXiv / ACM SIGPLAN.
2. Drobot, M. (2014). *FastMath.hlsl â€” Shader Fast Math Lib (v0.41)*. Repositorio Patapom/GodComplex, GitHub.
3. Galvis, J. (2025). *Algunas recomendaciones para escribir textos con contenido matemÃ¡tico*. Notas de clase de AnÃ¡lisis NumÃ©rico, Universidad Nacional de Colombia.
4. Galvis, J. (2025). *Notas de clase: AritmÃ©tica de punto flotante (Flotante 1) e InterpolaciÃ³n polinomial (InterpolaciÃ³n 2 y 3)*. AnÃ¡lisis NumÃ©rico, Universidad Nacional de Colombia.
5. Kincaid, D. R., & Cheney, E. W. (2002). *Numerical Analysis: Mathematics of Scientific Computing* (3rd ed.). American Mathematical Society.
6. Macklin, M. (2010). *Faster Fog â€” Minimax Polynomials in Shaders*. Blog tÃ©cnico.
7. NIST Digital Library of Mathematical Functions (DLMF). *Â§3.11 Approximation Techniques*. National Institute of Standards and Technology.
8. Wikipedia. *Remez algorithm*. Enciclopedia libre.


---

# AnÃ¡lisis NumÃ©rico y Experimentos: AproximaciÃ³n Polinomial en Shaders (Chebyshev frente a Uniforme)

## Resumen

En este documento presentamos el desarrollo experimental, el cÃ³digo reproducible y el anÃ¡lisis numÃ©rico correspondiente al estudio de la aproximaciÃ³n polinomial de funciones suaves no lineales utilizadas en computaciÃ³n grÃ¡fica en tiempo real, especÃ­ficamente en sombreado basado en fÃ­sica, cÃ¡lculo de cÃ¡usticas y mapeo tonal. A travÃ©s de cuatro experimentos computacionales controlados sobre intervalos acotados, comparamos el desempeÃ±o de los nodos uniformes frente a los nodos de Chebyshev en tÃ©rminos de error en norma del mÃ¡ximo, estabilidad de las representaciones algebraicas y degradaciÃ³n por aritmÃ©tica de punto flotante en precisiÃ³n media y simple. Los resultados cuantifican el inicio de las oscilaciones de Runge, demuestran el colapso numÃ©rico de la matriz de Vandermonde frente a la robustez de la forma baricÃ©ntrica y determinan el grado crÃ­tico mÃ¡ximo que puede aprovecharse antes de que el error de redondeo supere al error de truncamiento.

## 1. DiseÃ±o Experimental y MetodologÃ­a Reproducible

Para responder de manera rigurosa a la pregunta principal y a las tres subpreguntas planteadas en el documento introductorio, fijamos cinco casos de prueba representativos de las tres aplicaciones grÃ¡ficas de interÃ©s:

1. **Caso A (Sombreado basado en fÃ­sica):** $f_1(x) = \arccos(x)$ evaluada en $[0, 0.99]$ y en $[-1, 1]$, con el fin de contrastar el efecto de la singularidad de su derivada en los extremos $\pm 1$.
2. **Caso B (CÃ¡usticas y trazado de rayos):** $f_2(x) = \sin(x)$ evaluada en $[-\pi, \pi]$, funciÃ³n entera que modela proyecciones angulares en medios refractivos.
3. **Caso C (Mapeo tonal y fenÃ³meno de Runge):** la funciÃ³n de Runge $f_3(x) = (1 + 25x^2)^{-1}$ en $[-1, 1]$ y la curva de compresiÃ³n tonal de Reinhard $f_4(x) = x / (1 + x)$ en $[0, 10]$.

En todos los experimentos, la norma del mÃ¡ximo $\|f - p_n\|_\infty$ se aproxima discretamente sobre una malla densa de $4001$ puntos igualmente espaciados en cada intervalo $[a, b]$, comparando contra la evaluaciÃ³n de referencia en doble precisiÃ³n (`Float64`).

### 1.1. ImplementaciÃ³n en Python

El siguiente script implementa la generaciÃ³n de nodos uniformes y de Chebyshev, la construcciÃ³n del interpolante mediante diferencias divididas de Newton, matriz de Vandermonde y pesos baricÃ©ntricos de Lagrange, asÃ­ como la evaluaciÃ³n anidada mediante el esquema de Horner en `Float16`, `Float32` y `Float64`.

```python
import numpy as np

def uniform_nodes(a, b, n):
    """n+1 nodos igualmente espaciados en [a, b]."""
    return np.linspace(a, b, n + 1, dtype=np.float64)

def chebyshev_nodes(a, b, n):
    """n+1 ceros de T_{n+1} mapeados de [-1, 1] a [a, b]."""
    i = np.arange(n + 1, dtype=np.float64)
    x_cheb = np.cos((2.0 * i + 1.0) * np.pi / (2.0 * n + 2.0))
    return 0.5 * (a + b) + 0.5 * (b - a) * x_cheb

def newton_divided_differences(x_nodes, y_nodes, dtype=np.float64):
    """Calcula los coeficientes de la forma de Newton."""
    x = np.asarray(x_nodes, dtype=dtype)
    c = np.asarray(y_nodes, dtype=dtype).copy()
    n = len(x) - 1
    for j in range(1, n + 1):
        for i in range(n, j - 1, -1):
            c[i] = (c[i] - c[i - 1]) / (x[i] - x[i - j])
    return c

def eval_newton_horner(c, x_nodes, x_eval, dtype=np.float64):
    """Evalua la forma de Newton mediante el esquema de Horner generalizado."""
    c_t = np.asarray(c, dtype=dtype)
    xn_t = np.asarray(x_nodes, dtype=dtype)
    xe_t = np.asarray(x_eval, dtype=dtype)
    n = len(c_t) - 1
    p = np.full_like(xe_t, c_t[n], dtype=dtype)
    for k in range(n - 1, -1, -1):
        p = p * (xe_t - xn_t[k]) + c_t[k]
    return p

def vandermonde_coeffs(x_nodes, y_nodes, dtype=np.float64):
    """Resuelve V * a = y en la base monomial y retorna su numero de condicion."""
    x = np.asarray(x_nodes, dtype=dtype)
    y = np.asarray(y_nodes, dtype=dtype)
    V = np.vander(x, increasing=True)
    return np.linalg.solve(V, y), np.linalg.cond(V)

def eval_monomial_horner(a, x_eval, dtype=np.float64):
    """Evalua a_0 + a_1*x + ... + a_n*x^n mediante el esquema de Horner."""
    a_t = np.asarray(a, dtype=dtype)
    xe_t = np.asarray(x_eval, dtype=dtype)
    n = len(a_t) - 1
    p = np.full_like(xe_t, a_t[n], dtype=dtype)
    for k in range(n - 1, -1, -1):
        p = p * xe_t + a_t[k]
    return p

def barycentric_weights(x_nodes, dtype=np.float64):
    """Calcula pesos baricentricos w_i = 1 / prod_{j != i} (x_i - x_j)."""
    x = np.asarray(x_nodes, dtype=dtype)
    n = len(x)
    w = np.ones(n, dtype=dtype)
    for i in range(n):
        for j in range(n):
            if i != j:
                w[i] /= (x[i] - x[j])
    return w

def eval_barycentric(x_nodes, y_nodes, w, x_eval, dtype=np.float64):
    """Evalua el interpolante en la forma baricentrica de Lagrange."""
    xn = np.asarray(x_nodes, dtype=dtype)
    yn = np.asarray(y_nodes, dtype=dtype)
    wt = np.asarray(w, dtype=dtype)
    xe = np.asarray(x_eval, dtype=dtype)
    out = np.empty_like(xe, dtype=dtype)
    for idx, xv in enumerate(xe):
        diff = xv - xn
        zero_idx = np.where(diff == 0)[0]
        if len(zero_idx) > 0:
            out[idx] = yn[zero_idx[0]]
        else:
            terms = wt / diff
            out[idx] = np.sum(terms * yn) / np.sum(terms)
    return out
```

## 2. Experimento 1: Nodos Uniformes frente a Chebyshev y FenÃ³meno de Runge

El primer experimento evalÃºa la evoluciÃ³n del error mÃ¡ximo $\|f - p_n\|_\infty$ al incrementar el grado del polinomio $n \in \{2, 4, 6, 8, 10, 12, 16, 20, 24\}$ en doble precisiÃ³n (`Float64`), utilizando la forma de Newton. La Tabla 1 reÃºne los errores medidos para los cinco casos experimentales.

| Grado $n$ | $\arccos(x)$ $[0, 0.99]$ (Unif / Cheb) | $\arccos(x)$ $[-1, 1]$ (Unif / Cheb) | $\sin(x)$ $[-\pi, \pi]$ (Unif / Cheb) | Runge $[-1, 1]$ (Unif / Cheb) | Reinhard $[0, 10]$ (Unif / Cheb) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **2** | $1.17\times 10^{-1}$ / $1.31\times 10^{-1}$ | $3.31\times 10^{-1}$ / $3.62\times 10^{-1}$ | $1.00\times 10^{0}$ / $7.75\times 10^{-1}$ | $6.46\times 10^{-1}$ / $6.01\times 10^{-1}$ | $2.76\times 10^{-1}$ / $3.02\times 10^{-1}$ |
| **4** | $4.78\times 10^{-2}$ / $4.86\times 10^{-2}$ | $1.79\times 10^{-1}$ / $2.06\times 10^{-1}$ | $1.81\times 10^{-1}$ / $1.16\times 10^{-1}$ | $4.38\times 10^{-1}$ / $4.02\times 10^{-1}$ | $1.04\times 10^{-1}$ / $8.89\times 10^{-2}$ |
| **6** | $2.62\times 10^{-2}$ / $2.18\times 10^{-2}$ | $1.31\times 10^{-1}$ / $1.45\times 10^{-1}$ | $1.89\times 10^{-2}$ / $7.30\times 10^{-3}$ | $6.17\times 10^{-1}$ / $2.64\times 10^{-1}$ | $4.27\times 10^{-2}$ / $2.56\times 10^{-2}$ |
| **8** | $1.63\times 10^{-2}$ / $1.07\times 10^{-2}$ | $1.06\times 10^{-1}$ / $1.12\times 10^{-1}$ | $1.21\times 10^{-3}$ / $2.61\times 10^{-4}$ | $1.05\times 10^{0}$ / $1.71\times 10^{-1}$ | $1.85\times 10^{-2}$ / $7.39\times 10^{-3}$ |
| **10** | $1.09\times 10^{-2}$ / $5.57\times 10^{-3}$ | $9.10\times 10^{-2}$ / $9.15\times 10^{-2}$ | $5.16\times 10^{-5}$ / $6.04\times 10^{-6}$ | $1.92\times 10^{0}$ / $1.09\times 10^{-1}$ | $8.28\times 10^{-3}$ / $2.13\times 10^{-3}$ |
| **12** | $7.58\times 10^{-3}$ / $3.00\times 10^{-3}$ | $8.04\times 10^{-2}$ / $7.73\times 10^{-2}$ | $1.59\times 10^{-6}$ / $9.76\times 10^{-8}$ | $3.66\times 10^{0}$ / $6.92\times 10^{-2}$ | $3.78\times 10^{-3}$ / $6.13\times 10^{-4}$ |
| **16** | $4.02\times 10^{-3}$ / $9.46\times 10^{-4}$ | $6.63\times 10^{-2}$ / $5.90\times 10^{-2}$ | $6.65\times 10^{-10}$ / $1.07\times 10^{-11}$ | $1.44\times 10^{1}$ / $3.26\times 10^{-2}$ | $8.23\times 10^{-4}$ / $5.08\times 10^{-5}$ |
| **20** | $2.31\times 10^{-3}$ / $3.19\times 10^{-4}$ | $5.74\times 10^{-2}$ / $4.77\times 10^{-2}$ | $1.30\times 10^{-13}$ / $1.69\times 10^{-14}$ | $5.98\times 10^{1}$ / $1.53\times 10^{-2}$ | $1.86\times 10^{-4}$ / $4.22\times 10^{-6}$ |
| **24** | $1.40\times 10^{-3}$ / $1.13\times 10^{-4}$ | $5.10\times 10^{-2}$ / $4.01\times 10^{-2}$ | $1.13\times 10^{-12}$ / $1.62\times 10^{-14}$ | $2.57\times 10^{2}$ / $6.95\times 10^{-3}$ | $4.32\times 10^{-5}$ / $3.50\times 10^{-7}$ |

**Tabla 1.** Error mÃ¡ximo $\|f - p_n\|_\infty$ en `Float64` comparando nodos uniformes frente a nodos de Chebyshev para grados $n$ entre $2$ y $24$.

### 2.1. AnÃ¡lisis de la Subpregunta 1 (Divergencia frente a convergencia)

Los datos de la Tabla 1 responden directamente a la primera subpregunta y revelan tres comportamientos diferenciados segÃºn la analiticidad de cada funciÃ³n:

* **ApariciÃ³n del fenÃ³meno de Runge:** En la funciÃ³n $f_3(x) = (1 + 25x^2)^{-1}$ sobre $[-1, 1]$, los nodos uniformes alcanzan un mÃ­nimo transitorio en $n = 4$ ($0.438$) y **comienzan a diverger a partir de $n = 6$** ($0.617$), escalando exponencialmente hasta un error de $257.21$ en $n = 24$. Por el contrario, los nodos de Chebyshev eliminan las oscilaciones en los extremos y convergen de manera monÃ³tona hasta $6.95 \times 10^{-3}$ en $n = 24$, lo que representa una reducciÃ³n del error de **$3.70 \times 10^{4}$ veces**.
* **Convergencia acelerada en mapeo tonal y cÃ¡usticas:** Para la curva de Reinhard $f_4(x) = x / (1 + x)$ en $[0, 10]$, su polo en $x = -1$ queda fuera del intervalo y permite convergencia con ambas distribuciones; sin embargo, Chebyshev converge mucho mÃ¡s rÃ¡pido, alcanzando $3.50 \times 10^{-7}$ en $n = 24$ frente a $4.32 \times 10^{-5}$ con nodos uniformes (una mejora de $123$ veces). En $f_2(x) = \sin(x)$ sobre $[-\pi, \pi]$, ambos mÃ©todos convergen rÃ¡pidamente por tratarse de una funciÃ³n entera, pero a partir de $n = 16$ Chebyshev mantiene una ventaja de $62$ veces, y en $n = 24$ los nodos uniformes sufren un rebote de error ($1.13 \times 10^{-12}$) por sensibilidad en las diferencias divididas de alto orden.
* **Efecto de la singularidad en sombreado PBR:** Al interpolar $\arccos(x)$ en $[-1, 1]$, la derivada $\arccos'(x) = -(1 - x^2)^{-1/2}$ explota en los extremos $\pm 1$, haciendo que el factor $\max |f^{(n+1)}(\xi)|$ no estÃ© acotado y la convergencia sea muy lenta incluso con Chebyshev ($4.01 \times 10^{-2}$ en $n = 24$). Cuando se recorta el dominio a $[0, 0.99]$ para evitar la singularidad, la convergencia se recupera y Chebyshev alcanza $1.13 \times 10^{-4}$ en $n = 24$ frente a $1.40 \times 10^{-3}$ con nodos uniformes ($12.4$ veces menor). En *shaders* reales, como en `acosFast4` de Drobot, este comportamiento explica por quÃ© se evita aproximar $\arccos(x)$ directamente cerca de $x = 1$ o se factoriza $\sqrt{1 - x}$ antes de aplicar el polinomio.

## 3. Experimento 2: Condicionamiento y Estabilidad de la RepresentaciÃ³n en `Float32`

El segundo experimento analiza cÃ³mo afecta la elecciÃ³n de la base algebraica al construir y evaluar el interpolante en precisiÃ³n simple (`Float32`, $\epsilon \approx 1.19 \times 10^{-7}$) sobre nodos de Chebyshev. La Tabla 2 reporta el nÃºmero de condiciÃ³n $\kappa(V)$ de la matriz de Vandermonde (calculado en `Float64` para medir el mal condicionamiento intrÃ­nseco) y el error mÃ¡ximo obtenido al resolver y evaluar en `Float32` mediante tres representaciones: base monomial por Vandermonde, forma de Newton y forma baricÃ©ntrica de Lagrange.

| Caso experimental | Grado $n$ | $\kappa(V_{\text{unif}})$ | $\kappa(V_{\text{cheb}})$ | Vandermonde (`Float32`) | Newton (`Float32`) | BaricÃ©ntrica (`Float32`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **$\sin(x)$ $[-\pi, \pi]$** | 4 | $1.58\times 10^{2}$ | $1.25\times 10^{2}$ | $1.16\times 10^{-1}$ | $1.16\times 10^{-1}$ | $1.16\times 10^{-1}$ |
| | 8 | $4.83\times 10^{4}$ | $2.68\times 10^{4}$ | $2.61\times 10^{-4}$ | $2.61\times 10^{-4}$ | $2.61\times 10^{-4}$ |
| | 12 | $1.99\times 10^{7}$ | $7.49\times 10^{6}$ | $5.49\times 10^{-7}$ | $4.26\times 10^{-6}$ | $3.45\times 10^{-7}$ |
| | 16 | $9.10\times 10^{9}$ | $2.21\times 10^{9}$ | $4.60\times 10^{-7}$ | $7.75\times 10^{-6}$ | $2.83\times 10^{-7}$ |
| | 20 | $4.39\times 10^{12}$ | $6.73\times 10^{11}$ | $4.89\times 10^{-7}$ | $5.48\times 10^{-6}$ | $3.96\times 10^{-7}$ |
| **Reinhard $[0, 10]$** | 4 | $2.66\times 10^{4}$ | $2.79\times 10^{4}$ | $8.89\times 10^{-2}$ | $8.89\times 10^{-2}$ | $8.89\times 10^{-2}$ |
| | 8 | $7.21\times 10^{9}$ | $2.38\times 10^{9}$ | $7.39\times 10^{-3}$ | $7.39\times 10^{-3}$ | $7.39\times 10^{-3}$ |
| | 12 | $2.88\times 10^{15}$ | $2.35\times 10^{14}$ | $5.18\times 10^{-3}$ | $6.13\times 10^{-4}$ | $6.13\times 10^{-4}$ |
| | 16 | $5.67\times 10^{19}$ | $2.37\times 10^{19}$ | $8.93\times 10^{-1}$ | $5.08\times 10^{-5}$ | $5.09\times 10^{-5}$ |
| | 20 | $1.37\times 10^{24}$ | $1.48\times 10^{25}$ | $4.46\times 10^{1}$ | $4.77\times 10^{-6}$ | $4.23\times 10^{-6}$ |
| **$\arccos(x)$ $[0, 0.99]$** | 4 | $6.99\times 10^{2}$ | $6.38\times 10^{2}$ | $4.86\times 10^{-2}$ | $4.86\times 10^{-2}$ | $4.86\times 10^{-2}$ |
| | 8 | $2.09\times 10^{6}$ | $7.12\times 10^{5}$ | $1.07\times 10^{-2}$ | $1.07\times 10^{-2}$ | $1.07\times 10^{-2}$ |
| | 12 | $7.18\times 10^{9}$ | $8.16\times 10^{8}$ | $5.70\times 10^{-3}$ | $3.00\times 10^{-3}$ | $3.00\times 10^{-3}$ |
| | 16 | $2.62\times 10^{13}$ | $9.45\times 10^{11}$ | $1.40\times 10^{0}$ | $9.92\times 10^{-4}$ | $9.46\times 10^{-4}$ |
| | 20 | $1.05\times 10^{17}$ | $1.10\times 10^{15}$ | $3.45\times 10^{2}$ | $2.28\times 10^{-2}$ | $3.19\times 10^{-4}$ |

**Tabla 2.** NÃºmero de condiciÃ³n de la matriz de Vandermonde y error mÃ¡ximo en `Float32` segÃºn la representaciÃ³n algebraica sobre nodos de Chebyshev.

### 3.1. AnÃ¡lisis de la Subpregunta 2 (Estabilidad de la representaciÃ³n)

Los resultados de la Tabla 2 confirman cuantitativamente las advertencias teÃ³ricas estudiadas en clase:

1. **Crecimiento exponencial de $\kappa(V)$ y colapso en `Float32`:** En intervalos asimÃ©tricos respecto al origen como $[0, 10]$ (Reinhard) o $[0, 0.99]$ ($\arccos$), las columnas de la matriz de Vandermonde se vuelven casi linealmente dependientes con mucha rapidez. Para $n = 12$, $\kappa(V)$ alcanza $2.35 \times 10^{14}$ en Reinhard y $8.16 \times 10^{8}$ en $\arccos$; dado que `Float32` solo posee alrededor de $7$ dÃ­gitos decimales significativos, cuando $\kappa(V) > 10^7$ el sistema pierde toda precisiÃ³n y la soluciÃ³n monomial diverge hasta errores de $44.57$ (Reinhard) y $344.81$ ($\arccos$) en $n = 20$.
2. **Superioridad de Newton y estabilidad de la forma baricÃ©ntrica:** La forma de Newton evita invertir la matriz de Vandermonde y mantiene el error controlado hasta $n = 16$ en todos los casos. No obstante, en $\arccos(x)$ para $n = 20$ su error sube a $2.28 \times 10^{-2}$ debido a la cancelaciÃ³n al restar nodos ordenados monÃ³tonamente en `Float32`. En contraste, la **forma baricÃ©ntrica de Lagrange** conserva una estabilidad numÃ©rica notable en los tres dominios, alcanzando $3.96 \times 10^{-7}$ en $\sin(x)$, $4.23 \times 10^{-6}$ en Reinhard y $3.19 \times 10^{-4}$ en $\arccos(x)$ para $n = 20$, prÃ¡cticamente idÃ©nticos a la referencia en `Float64`.

## 4. Experimento 3: Techo de PrecisiÃ³n Finita en la EvaluaciÃ³n de Horner

En un flujo de trabajo real para *shaders*, los coeficientes del polinomio se precalculan fuera de lÃ­nea en doble precisiÃ³n (`Float64`) y se almacenan como constantes en la GPU para ser evaluados mediante el esquema de Horner en `Float32` o `Float16`. Para aislar el efecto puro de la aritmÃ©tica de evaluaciÃ³n, calculamos los coeficientes de Newton con nodos de Chebyshev en `Float64` y evaluamos el polinomio resultante en `Float64`, `Float32` y `Float16`. La Tabla 3 presenta los errores obtenidos.

| Grado $n$ | $\arccos(x)$ (`F64` / `F32` / `F16`) | $\sin(x)$ (`F64` / `F32` / `F16`) | Reinhard (`F64` / `F32` / `F16`) |
| :---: | :---: | :---: | :---: |
| **2** | $1.31\times 10^{-1}$ / $1.31\times 10^{-1}$ / $1.31\times 10^{-1}$ | $7.75\times 10^{-1}$ / $7.75\times 10^{-1}$ / $7.76\times 10^{-1}$ | $3.02\times 10^{-1}$ / $3.02\times 10^{-1}$ / $3.03\times 10^{-1}$ |
| **4** | $4.86\times 10^{-2}$ / $4.86\times 10^{-2}$ / $4.82\times 10^{-2}$ | $1.16\times 10^{-1}$ / $1.16\times 10^{-1}$ / $1.19\times 10^{-1}$ | $8.89\times 10^{-2}$ / $8.89\times 10^{-2}$ / $8.89\times 10^{-2}$ |
| **6** | $2.18\times 10^{-2}$ / $2.18\times 10^{-2}$ / **$2.07\times 10^{-2}$** | $7.30\times 10^{-3}$ / $7.30\times 10^{-3}$ / **$1.47\times 10^{-2}$** | $2.56\times 10^{-2}$ / $2.56\times 10^{-2}$ / **$2.64\times 10^{-2}$** |
| **8** | $1.07\times 10^{-2}$ / $1.07\times 10^{-2}$ / $1.74\times 10^{-2}$ | $2.61\times 10^{-4}$ / $2.62\times 10^{-4}$ / $3.59\times 10^{-2}$ | $7.39\times 10^{-3}$ / $7.39\times 10^{-3}$ / $1.70\times 10^{-2}$ |
| **10** | $5.57\times 10^{-3}$ / $5.57\times 10^{-3}$ / $3.41\times 10^{-2}$ | $6.04\times 10^{-6}$ / $9.97\times 10^{-6}$ / $3.04\times 10^{-2}$ | $2.13\times 10^{-3}$ / $2.13\times 10^{-3}$ / $4.37\times 10^{-2}$ |
| **12** | $3.00\times 10^{-3}$ / $3.00\times 10^{-3}$ / $3.28\times 10^{-1}$ | $9.76\times 10^{-8}$ / **$6.95\times 10^{-6}$** / $4.24\times 10^{-2}$ | $6.13\times 10^{-4}$ / $6.13\times 10^{-4}$ / $3.24\times 10^{-1}$ |
| **14** | $1.67\times 10^{-3}$ / **$1.67\times 10^{-3}$** / `nan` (overflow) | $1.17\times 10^{-9}$ / $6.44\times 10^{-6}$ / $6.39\times 10^{-2}$ | $1.76\times 10^{-4}$ / $1.77\times 10^{-4}$ / $4.40\times 10^{-1}$ |
| **16** | $9.46\times 10^{-4}$ / $9.79\times 10^{-4}$ / `nan` (overflow) | $1.07\times 10^{-11}$ / $6.13\times 10^{-6}$ / $1.36\times 10^{-1}$ | $5.08\times 10^{-5}$ / $5.08\times 10^{-5}$ / $4.66\times 10^{-1}$ |
| **18** | $5.46\times 10^{-4}$ / $7.33\times 10^{-3}$ / `nan` (overflow) | $8.41\times 10^{-14}$ / $7.03\times 10^{-6}$ / $1.12\times 10^{-1}$ | $1.46\times 10^{-5}$ / $1.46\times 10^{-5}$ / $4.66\times 10^{-1}$ |
| **20** | $3.19\times 10^{-4}$ / $4.78\times 10^{-2}$ / `nan` (overflow) | $1.69\times 10^{-14}$ / $6.23\times 10^{-6}$ / $1.01\times 10^{-1}$ | $4.22\times 10^{-6}$ / $4.29\times 10^{-6}$ / $4.61\times 10^{-1}$ |

**Tabla 3.** Error mÃ¡ximo al evaluar con el esquema de Horner en `Float64`, `Float32` y `Float16` un polinomio de Chebyshev precalculado en `Float64`. En negrita se seÃ±alan los grados crÃ­ticos donde se alcanza el mejor desempeÃ±o en precisiÃ³n finita antes del estancamiento o degradaciÃ³n.

### 4.1. AnÃ¡lisis de la Subpregunta 3 (Grado crÃ­tico $n^*$)

Los resultados de la Tabla 3 demuestran que incrementar el grado del polinomio en una GPU no mejora indefinidamente la aproximaciÃ³n y revelan dos umbrales crÃ­ticos claros:

* **Techo en precisiÃ³n media (`Float16`):** Con apenas $10$ bits de mantisa ($\epsilon = 2^{-11} \approx 4.88 \times 10^{-4}$) y un valor mÃ¡ximo representable de $65504$, el grado Ã³ptimo crÃ­tico en los tres casos es **$n^* = 6$** (con errores de $2.07 \times 10^{-2}$ en $\arccos$, $1.47 \times 10^{-2}$ en $\sin$ y $2.64 \times 10^{-2}$ en Reinhard). A partir de $n = 8$, la acumulaciÃ³n de redondeo en las sumas y multiplicaciones anidadas degrada el resultado. MÃ¡s aÃºn, para $\arccos(x)$ con $n \ge 14$, las diferencias divididas de alto orden superan el rango dinÃ¡mico de `Float16` ($65504$) y provocan desbordamiento por exceso (*overflow*), generando valores `nan`.
* **Techo en precisiÃ³n simple (`Float32`):** En $\sin(x)$, el error desciende hasta **$n^* = 12$** ($\sim 6.95 \times 10^{-6}$) y a partir de allÃ­ se estanca en torno a $6 \times 10^{-6}$ debido al piso de redondeo de la mantisa de $23$ bits. En $\arccos(x)$, el mejor compromiso ocurre alrededor de $n^* = 14\text{--}16$ ($9.79 \times 10^{-4}$), pero al pasar a $n = 18$ y $n = 20$ el error empeora casi dos Ã³rdenes de magnitud ($4.78 \times 10^{-2}$) por pÃ©rdida de dÃ­gitos significativos en la evaluaciÃ³n secuencial.

## 5. Experimento 4: Contraste con Splines CÃºbicos por Tramos

Para conectar este estudio con las alternativas de aproximaciÃ³n por tramos vistas en clase, comparamos un polinomio global de Chebyshev de grado bajo ($n = 8$) frente a un *spline* cÃºbico natural construido sobre $m \in \{4, 8, 16\}$ subintervalos uniformes. La Tabla 4 resume el error mÃ¡ximo obtenido en cada caso.

| FunciÃ³n objetivo | Chebyshev ($n = 8$) | Spline cÃºbico ($m = 4$) | Spline cÃºbico ($m = 8$) | Spline cÃºbico ($m = 16$) |
| :--- | :---: | :---: | :---: | :---: |
| $\arccos(x)$ $[0, 0.99]$ | **$1.07\times 10^{-2}$** | $5.19\times 10^{-2}$ | $2.56\times 10^{-2}$ | $1.09\times 10^{-2}$ |
| $\sin(x)$ $[-\pi, \pi]$ | **$2.61\times 10^{-4}$** | $1.81\times 10^{-1}$ | $7.75\times 10^{-3}$ | $2.64\times 10^{-4}$ |
| Reinhard $[0, 10]$ | **$7.39\times 10^{-3}$** | $1.15\times 10^{-1}$ | $4.17\times 10^{-2}$ | $1.03\times 10^{-2}$ |

**Tabla 4.** ComparaciÃ³n de error mÃ¡ximo entre un interpolante global de Chebyshev de grado $8$ y *splines* cÃºbicos con $4$, $8$ y $16$ subintervalos.

Como muestra la Tabla 4, un solo polinomio de Chebyshev de grado $8$ iguala o supera la precisiÃ³n de un *spline* cÃºbico de $16$ tramos en las tres funciones analizadas. Desde el punto de vista arquitectÃ³nico de un *shader*, esta diferencia es decisiva: evaluar un *spline* requiere ramificaciones condicionales o bÃºsquedas en memoria para identificar en quÃ© subintervalo cae el argumento $x$, lo cual penaliza la ejecuciÃ³n paralela en la GPU, mientras que un polinomio global de grado $6$ u $8$ en nodos de Chebyshev se evalÃºa en lÃ­nea recta mediante instrucciones puramente aritmÃ©ticas.

## 6. DiscusiÃ³n General, Respuesta a la Pregunta Principal y Aprendizajes

Retomando la **pregunta principal** formulada al inicio de la investigaciÃ³n, los cuatro experimentos permiten concluir de forma integrada lo siguiente:

1. **Nodos de Chebyshev frente a uniformes:** Los nodos de Chebyshev superan de manera consistente a los nodos uniformes en norma del mÃ¡ximo sobre intervalos acotados, eliminando por completo la divergencia de Runge (reduciendo el error en $3.70 \times 10^{4}$ veces para $n=24$ en la funciÃ³n de Runge) y acelerando la convergencia en curvas suaves de mapeo tonal y cÃ¡usticas. Solo cuando la funciÃ³n pierde regularidad en los bordes, como ocurre con $\arccos(x)$ en $\pm 1$, ambos mÃ©todos sufren convergencia lenta, lo cual exige recortar el dominio o transformar la variable.
2. **Condicionamiento de la representaciÃ³n:** Construir el polinomio resolviendo el sistema de Vandermonde es numÃ©ricamente inviable en `Float32` mÃ¡s allÃ¡ de $n = 8\text{--}10$ debido al crecimiento exponencial de $\kappa(V)$. La forma de Newton es adecuada para grados bajos y medios, mientras que la forma baricÃ©ntrica de Lagrange preserva la estabilidad incluso hasta $n = 20$.
3. **Grado mÃ¡ximo Ãºtil en GPU:** La aritmÃ©tica finita impone un lÃ­mite estricto al refinamiento polinomial. En `Float16`, el grado mÃ¡ximo Ãºtil antes de que el redondeo degrade la aproximaciÃ³n es **$n^* = 6$** (con riesgo de *overflow* para grados $\ge 14$ en derivadas pronunciadas). En `Float32`, el piso de redondeo se alcanza entre **$n^* = 10$ y $14$**, lo cual coincide con la prÃ¡ctica real en *shaders* como los de Macklin y Drobot, donde se utilizan polinomios minimax o de Chebyshev de grados bajos ($n = 3$ a $6$) evaluados con el esquema de Horner.

Como aprendizaje central del ejercicio, comprobamos que el diseÃ±o de aproximaciones numÃ©ricas para grÃ¡ficos por computador exige equilibrar simultÃ¡neamente tres fuentes de error: el error teÃ³rico de truncamiento (controlado por la elecciÃ³n de nodos de Chebyshev y la suavidad en el dominio), el condicionamiento del algoritmo de construcciÃ³n (evitando Vandermonde) y el error de redondeo inherente a los formatos de precisiÃ³n finita del hardware.


import { useMemo, useState } from "react";
import {
  buildCubicSpline,
  cadProfileDerivative,
  cadProfileExact,
  computeNewtonCoeffs,
  estimateSetupFlops,
  evalNewton,
  evalSplineWithDerivative,
  generateNodes,
  rungeDerivative,
  rungeExact,
} from "../lib/mathLab.js";

const SVG_W = 760;
const SVG_H = 310;
const ERR_H = 140;
const PAD_L = 54;
const PAD_R = 24;
const PAD_T = 22;
const PAD_B = 30;

const X_MIN = -1;
const X_MAX = 1;

function toSvgX(x) {
  return PAD_L + ((x - X_MIN) / (X_MAX - X_MIN)) * (SVG_W - PAD_L - PAD_R);
}

function toSvgY(y, yMin, yMax, height, padT, padB) {
  const span = yMax - yMin || 1;
  const clamped = Math.max(yMin - 0.35 * span, Math.min(yMax + 0.35 * span, y));
  return height - padB - ((clamped - yMin) / span) * (height - padT - padB);
}

function buildPolyline(points, yMin, yMax, height, padT, padB) {
  return points
    .filter(([, y]) => Number.isFinite(y))
    .map(([x, y]) => `${toSvgX(x).toFixed(2)},${toSvgY(y, yMin, yMax, height, padT, padB).toFixed(2)}`)
    .join(" ");
}

export default function RungeSplineLab() {
  const [profile, setProfile] = useState("runge");
  const [degree, setDegree] = useState(12);
  const [nodeType, setNodeType] = useState("equispaced");
  const [precision, setPrecision] = useState("float64");
  const [showNewton, setShowNewton] = useState(true);
  const [showNatural, setShowNatural] = useState(true);
  const [showClamped, setShowClamped] = useState(true);
  const [showNotAKnot, setShowNotAKnot] = useState(false);

  const isRunge = profile === "runge";
  const yMin = isRunge ? -0.35 : -0.55;
  const yMax = isRunge ? 1.35 : 1.55;

  const lab = useMemo(() => {
    const fn = isRunge ? rungeExact : cadProfileExact;
    const d1Fn = isRunge ? rungeDerivative : cadProfileDerivative;

    const xs = generateNodes(degree, nodeType);
    const ys = xs.map(fn);

    const newton = computeNewtonCoeffs(xs, ys, precision);
    const natSpline = buildCubicSpline(xs, ys, "natural", precision);
    const claSpline = buildCubicSpline(xs, ys, "clamped", precision, d1Fn(-1), d1Fn(1));
    const nakSpline = buildCubicSpline(xs, ys, "not_a_knot", precision);

    const sampleCount = 301;
    const exactPts = [];
    const newtonPts = [];
    const naturalPts = [];
    const clampedPts = [];
    const nakPts = [];

    const errNewtonPts = [];
    const errNaturalPts = [];
    const errClampedPts = [];
    const errNakPts = [];

    let errNewton = 0;
    let errNatural = 0;
    let errClamped = 0;
    let errClampedD1 = 0;
    let errNak = 0;

    for (let k = 0; k < sampleCount; k++) {
      const x = -1 + (2 * k) / (sampleCount - 1);
      const yEx = fn(x);
      const d1Ex = d1Fn(x);

      const yNew = evalNewton(newton.xs, newton.coef, x, precision);
      const { val: yNat } = evalSplineWithDerivative(natSpline, x, precision);
      const { val: yCla, d1: d1Cla } = evalSplineWithDerivative(claSpline, x, precision);
      const { val: yNak } = evalSplineWithDerivative(nakSpline, x, precision);

      exactPts.push([x, yEx]);
      newtonPts.push([x, yNew]);
      naturalPts.push([x, yNat]);
      clampedPts.push([x, yCla]);
      nakPts.push([x, yNak]);

      const eNew = Number.isFinite(yNew) ? Math.abs(yEx - yNew) : Infinity;
      const eNat = Math.abs(yEx - yNat);
      const eCla = Math.abs(yEx - yCla);
      const eNak = Math.abs(yEx - yNak);

      errNewton = Math.max(errNewton, eNew);
      errNatural = Math.max(errNatural, eNat);
      errClamped = Math.max(errClamped, eCla);
      errClampedD1 = Math.max(errClampedD1, Math.abs(d1Ex - d1Cla));
      errNak = Math.max(errNak, eNak);

      errNewtonPts.push([x, Math.min(eNew, 1.5)]);
      errNaturalPts.push([x, eNat]);
      errClampedPts.push([x, eCla]);
      errNakPts.push([x, eNak]);
    }

    const maxSplineErr = Math.max(
      showNatural ? errNatural : 0,
      showClamped ? errClamped : 0,
      showNotAKnot ? errNak : 0,
      1e-4,
    );
    const errYMax = showNewton
      ? Math.max(Math.min(errNewton, 1.2), maxSplineErr * 1.15)
      : maxSplineErr * 1.15;

    return {
      xs,
      ys,
      exactLine: buildPolyline(exactPts, yMin, yMax, SVG_H, PAD_T, PAD_B),
      newtonLine: buildPolyline(newtonPts, yMin, yMax, SVG_H, PAD_T, PAD_B),
      naturalLine: buildPolyline(naturalPts, yMin, yMax, SVG_H, PAD_T, PAD_B),
      clampedLine: buildPolyline(clampedPts, yMin, yMax, SVG_H, PAD_T, PAD_B),
      nakLine: buildPolyline(nakPts, yMin, yMax, SVG_H, PAD_T, PAD_B),
      errNewtonLine: buildPolyline(errNewtonPts, 0, errYMax, ERR_H, 16, 22),
      errNaturalLine: buildPolyline(errNaturalPts, 0, errYMax, ERR_H, 16, 22),
      errClampedLine: buildPolyline(errClampedPts, 0, errYMax, ERR_H, 16, 22),
      errNakLine: buildPolyline(errNakPts, 0, errYMax, ERR_H, 16, 22),
      errYMax,
      errNewton,
      errNatural,
      errClamped,
      errClampedD1,
      errNak,
      flops: estimateSetupFlops(degree),
    };
  }, [degree, isRunge, nodeType, precision, showClamped, showNatural, showNewton, showNotAKnot, yMax, yMin]);

  const yTicks = isRunge ? [0, 0.25, 0.5, 0.75, 1.0] : [-0.25, 0, 0.5, 1.0, 1.25];
  const xTicks = [-1, -0.5, 0, 0.5, 1];

  return (
    <div className="rounded-sm border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-cad">
            M01 · Laboratorio Vectorial SVG en Tiempo Real (Deyvi Ardila)
          </span>
          <h3 className="mt-1 font-display text-lg font-medium text-ink">
            Reconstrucción de Silueta y Perfil de Error Puntual |f(x) − pₙ(x)|
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => setProfile("runge")}
            className={`rounded-sm border px-2.5 py-1 transition-colors ${
              profile === "runge"
                ? "border-exact bg-exact/15 text-ink"
                : "border-line text-ink-dim hover:text-ink"
            }`}
          >
            f₁: Runge clásica
          </button>
          <button
            type="button"
            onClick={() => setProfile("cad_profile")}
            className={`rounded-sm border px-2.5 py-1 transition-colors ${
              profile === "cad_profile"
                ? "border-tangent bg-tangent/15 text-ink"
                : "border-line text-ink-dim hover:text-ink"
            }`}
          >
            f₂: Silueta CAD + cos(πx)
          </button>
          <button
            type="button"
            onClick={() => setPrecision("float64")}
            className={`rounded-sm border px-2.5 py-1 transition-colors ${
              precision === "float64"
                ? "border-cad bg-cad/15 text-ink"
                : "border-line text-ink-dim hover:text-ink"
            }`}
          >
            IEEE Float64
          </button>
          <button
            type="button"
            onClick={() => setPrecision("float32")}
            className={`rounded-sm border px-2.5 py-1 transition-colors ${
              precision === "float32"
                ? "border-runge bg-runge/15 text-ink"
                : "border-line text-ink-dim hover:text-ink"
            }`}
          >
            IEEE Float32 (GPU)
          </button>
        </div>
      </div>

      {/* Controles interactivos */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-sm border border-line bg-bg/70 p-3">
          <div className="flex items-center justify-between font-mono text-xs">
            <label htmlFor="degree-slider" className="text-ink-dim">
              Grado / Segmentos (n)
            </label>
            <span className="text-cad font-medium">n = {degree} (h = {(2 / degree).toFixed(3)})</span>
          </div>
          <input
            id="degree-slider"
            type="range"
            min={4}
            max={48}
            step={2}
            value={degree}
            onChange={(e) => setDegree(Number(e.target.value))}
            className="mt-2 w-full accent-sky-400"
          />
        </div>

        <div className="rounded-sm border border-line bg-bg/70 p-3">
          <span className="block font-mono text-xs text-ink-dim">Distribución de nodos</span>
          <div className="mt-2 flex gap-2 font-mono text-xs">
            <button
              type="button"
              onClick={() => setNodeType("equispaced")}
              className={`flex-1 rounded-sm border py-1 ${
                nodeType === "equispaced"
                  ? "border-tangent bg-tangent/15 text-ink"
                  : "border-line text-ink-dim"
              }`}
            >
              Equiespaciados
            </button>
            <button
              type="button"
              onClick={() => setNodeType("chebyshev")}
              className={`flex-1 rounded-sm border py-1 ${
                nodeType === "chebyshev"
                  ? "border-exact bg-exact/15 text-ink"
                  : "border-line text-ink-dim"
              }`}
            >
              Chebyshev
            </button>
          </div>
        </div>

        <div className="rounded-sm border border-line bg-bg/70 p-3 font-mono text-xs">
          <span className="block text-ink-dim">Capas visibles</span>
          <div className="mt-2 flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-runge">
              <input type="checkbox" checked={showNewton} onChange={(e) => setShowNewton(e.target.checked)} />
              Global
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-tangent">
              <input type="checkbox" checked={showNatural} onChange={(e) => setShowNatural(e.target.checked)} />
              Natural
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-cad">
              <input type="checkbox" checked={showClamped} onChange={(e) => setShowClamped(e.target.checked)} />
              Clamped
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-exact">
              <input type="checkbox" checked={showNotAKnot} onChange={(e) => setShowNotAKnot(e.target.checked)} />
              Not-a-Knot
            </label>
          </div>
        </div>
      </div>

      {/* Lienzo CAD 1: Curva reconstruida */}
      <div className="mt-4 overflow-hidden rounded-sm border border-line bg-bg bg-blueprint-grid">
        <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="w-full h-auto block">
          {yTicks.map((yt) => {
            const py = toSvgY(yt, yMin, yMax, SVG_H, PAD_T, PAD_B);
            return (
              <g key={`y-${yt}`}>
                <line
                  x1={PAD_L}
                  x2={SVG_W - PAD_R}
                  y1={py}
                  y2={py}
                  stroke="var(--color-line)"
                  strokeDasharray={yt === 0 ? undefined : "3 3"}
                />
                <text
                  x={PAD_L - 8}
                  y={py + 3}
                  textAnchor="end"
                  fill="var(--color-ink-faint)"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {yt.toFixed(2)}
                </text>
              </g>
            );
          })}
          {xTicks.map((xt) => (
            <g key={`x-${xt}`}>
              <line
                x1={toSvgX(xt)}
                x2={toSvgX(xt)}
                y1={PAD_T}
                y2={SVG_H - PAD_B}
                stroke="var(--color-line)"
                strokeDasharray={xt === 0 ? undefined : "3 3"}
              />
              <text
                x={toSvgX(xt)}
                y={SVG_H - 10}
                textAnchor="middle"
                fill="var(--color-ink-faint)"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {xt}
              </text>
            </g>
          ))}

          <polyline fill="none" stroke="var(--color-exact)" strokeWidth="2" strokeDasharray="6 4" points={lab.exactLine} />
          {showNewton && <polyline fill="none" stroke="var(--color-runge)" strokeWidth="1.7" points={lab.newtonLine} />}
          {showNatural && <polyline fill="none" stroke="var(--color-tangent)" strokeWidth="1.9" points={lab.naturalLine} />}
          {showNotAKnot && <polyline fill="none" stroke="#a78bfa" strokeWidth="1.9" strokeDasharray="4 2" points={lab.nakLine} />}
          {showClamped && <polyline fill="none" stroke="var(--color-cad)" strokeWidth="2.2" points={lab.clampedLine} />}

          {lab.xs.length <= 35 &&
            lab.xs.map((nx, idx) => (
              <circle
                key={`node-${idx}`}
                cx={toSvgX(nx)}
                cy={toSvgY(lab.ys[idx], yMin, yMax, SVG_H, PAD_T, PAD_B)}
                r="2.8"
                fill="var(--color-bg)"
                stroke="var(--color-ink)"
                strokeWidth="1.4"
              />
            ))}
        </svg>
      </div>

      {/* Lienzo CAD 2: Perfil de error puntual |f(x) - p_n(x)| */}
      <div className="mt-3 overflow-hidden rounded-sm border border-line bg-bg/90">
        <div className="flex items-center justify-between border-b border-line/70 px-3 py-1.5 font-mono text-[10px] text-ink-dim">
          <span>ERROR PUNTUAL |f(x) − pₙ(x)| EN [-1, 1]</span>
          <span>Escala máx: {lab.errYMax.toExponential(2)}</span>
        </div>
        <svg viewBox={`0 0 ${SVG_W} ${ERR_H}`} className="w-full h-auto block">
          <line x1={PAD_L} x2={SVG_W - PAD_R} y1={ERR_H - 22} y2={ERR_H - 22} stroke="var(--color-line)" />
          <text x={PAD_L - 8} y={ERR_H - 19} textAnchor="end" fill="var(--color-ink-faint)" fontSize="9" fontFamily="IBM Plex Mono">
            0
          </text>
          <text x={PAD_L - 8} y={22} textAnchor="end" fill="var(--color-ink-faint)" fontSize="9" fontFamily="IBM Plex Mono">
            {lab.errYMax.toExponential(1)}
          </text>
          {showNewton && <polyline fill="none" stroke="var(--color-runge)" strokeWidth="1.5" points={lab.errNewtonLine} />}
          {showNatural && <polyline fill="none" stroke="var(--color-tangent)" strokeWidth="1.8" points={lab.errNaturalLine} />}
          {showNotAKnot && <polyline fill="none" stroke="#a78bfa" strokeWidth="1.6" strokeDasharray="4 2" points={lab.errNakLine} />}
          {showClamped && <polyline fill="none" stroke="var(--color-cad)" strokeWidth="2" points={lab.errClampedLine} />}
        </svg>
      </div>

      {/* Telemetría en vivo */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
        <div className="rounded-sm border border-line bg-bg/70 p-3">
          <span className="text-runge">Global ‖f − Pₙ‖∞</span>
          <p className="mt-1 text-base text-ink">
            {Number.isFinite(lab.errNewton) ? lab.errNewton.toExponential(3) : "OVERFLOW"}
          </p>
          <span className="text-[10px] text-ink-faint">Setup Newton: ~{lab.flops.newton} FLOPs</span>
        </div>
        <div className="rounded-sm border border-line bg-bg/70 p-3">
          <span className="text-tangent">Spline Natural ‖f − Sₙ‖∞</span>
          <p className="mt-1 text-base text-ink">{lab.errNatural.toExponential(3)}</p>
          <span className="text-[10px] text-ink-faint">Frontera S&apos;&apos;(±1) = 0</span>
        </div>
        <div className="rounded-sm border border-line bg-bg/70 p-3">
          <span className="text-cad">Spline Clamped ‖f − Sᶜ‖∞</span>
          <p className="mt-1 text-base text-ink">{lab.errClamped.toExponential(3)}</p>
          <span className="text-[10px] text-ink-faint">‖f&apos; − S&apos;‖∞ = {lab.errClampedD1.toExponential(2)}</span>
        </div>
        <div className="rounded-sm border border-line bg-bg/70 p-3">
          <span className="text-exact">Not-a-Knot ‖f − Sᵏ‖∞</span>
          <p className="mt-1 text-base text-ink">{lab.errNak.toExponential(3)}</p>
          <span className="text-[10px] text-ink-faint">Thomas O(n): ~{lab.flops.thomas} FLOPs</span>
        </div>
      </div>
    </div>
  );
}

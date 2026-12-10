import { useMemo, useState } from "react";
import {
  buildCubicSpline,
  computeNewtonCoeffs,
  evalNewton,
  evalSpline,
  generateNodes,
  rungeDerivative,
  rungeExact,
} from "../lib/mathLab.js";

const SVG_W = 760;
const SVG_H = 340;
const PAD_L = 52;
const PAD_R = 24;
const PAD_T = 24;
const PAD_B = 34;

const X_MIN = -1;
const X_MAX = 1;
const Y_MIN = -0.35;
const Y_MAX = 1.35;

function toSvgX(x) {
  return PAD_L + ((x - X_MIN) / (X_MAX - X_MIN)) * (SVG_W - PAD_L - PAD_R);
}

function toSvgY(y) {
  const clamped = Math.max(Y_MIN - 0.5, Math.min(Y_MAX + 0.5, y));
  return SVG_H - PAD_B - ((clamped - Y_MIN) / (Y_MAX - Y_MIN)) * (SVG_H - PAD_T - PAD_B);
}

function buildPolyline(points) {
  return points.map(([x, y]) => `${toSvgX(x).toFixed(2)},${toSvgY(y).toFixed(2)}`).join(" ");
}

export default function RungeSplineLab() {
  const [degree, setDegree] = useState(10);
  const [nodeType, setNodeType] = useState("equispaced");
  const [precision, setPrecision] = useState("float64");
  const [showNewton, setShowNewton] = useState(true);
  const [showNatural, setShowNatural] = useState(false);
  const [showClamped, setShowClamped] = useState(true);

  const lab = useMemo(() => {
    const xs = generateNodes(degree, nodeType);
    const ys = xs.map(rungeExact);

    const newton = computeNewtonCoeffs(xs, ys, precision);
    const natSpline = buildCubicSpline(xs, ys, "natural", precision);
    const claSpline = buildCubicSpline(
      xs,
      ys,
      "clamped",
      precision,
      rungeDerivative(-1),
      rungeDerivative(1),
    );

    const sampleCount = 281;
    const exactPts = [];
    const newtonPts = [];
    const naturalPts = [];
    const clampedPts = [];

    let errNewton = 0;
    let errNatural = 0;
    let errClamped = 0;

    for (let k = 0; k < sampleCount; k++) {
      const x = -1 + (2 * k) / (sampleCount - 1);
      const yEx = rungeExact(x);
      const yNew = evalNewton(newton.xs, newton.coef, x, precision);
      const yNat = evalSpline(natSpline, x, precision);
      const yCla = evalSpline(claSpline, x, precision);

      exactPts.push([x, yEx]);
      newtonPts.push([x, yNew]);
      naturalPts.push([x, yNat]);
      clampedPts.push([x, yCla]);

      if (Number.isFinite(yNew)) errNewton = Math.max(errNewton, Math.abs(yEx - yNew));
      else errNewton = Infinity;
      errNatural = Math.max(errNatural, Math.abs(yEx - yNat));
      errClamped = Math.max(errClamped, Math.abs(yEx - yCla));
    }

    return {
      xs,
      ys,
      exactLine: buildPolyline(exactPts),
      newtonLine: buildPolyline(newtonPts),
      naturalLine: buildPolyline(naturalPts),
      clampedLine: buildPolyline(clampedPts),
      errNewton,
      errNatural,
      errClamped,
    };
  }, [degree, nodeType, precision]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1.0];
  const xTicks = [-1, -0.5, 0, 0.5, 1];

  return (
    <div className="rounded-sm border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-cad">
            Laboratorio Vectorial SVG en Tiempo Real
          </span>
          <h3 className="mt-1 font-display text-lg font-medium text-ink">
            Silueta de Runge: Polinomio Global vs. Splines Cúbicos
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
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
            <span className="text-cad font-medium">n = {degree}</span>
          </div>
          <input
            id="degree-slider"
            type="range"
            min={4}
            max={28}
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
              <input
                type="checkbox"
                checked={showNewton}
                onChange={(e) => setShowNewton(e.target.checked)}
              />
              Global
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-tangent">
              <input
                type="checkbox"
                checked={showNatural}
                onChange={(e) => setShowNatural(e.target.checked)}
              />
              Natural
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-cad">
              <input
                type="checkbox"
                checked={showClamped}
                onChange={(e) => setShowClamped(e.target.checked)}
              />
              Clamped
            </label>
          </div>
        </div>
      </div>

      {/* Lienzo CAD SVG */}
      <div className="mt-4 overflow-hidden rounded-sm border border-line bg-bg bg-blueprint-grid">
        <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="w-full h-auto block">
          {/* Ejes y marcas */}
          {yTicks.map((yt) => (
            <g key={`y-${yt}`}>
              <line
                x1={PAD_L}
                x2={SVG_W - PAD_R}
                y1={toSvgY(yt)}
                y2={toSvgY(yt)}
                stroke="var(--color-line)"
                strokeDasharray={yt === 0 ? undefined : "3 3"}
              />
              <text
                x={PAD_L - 8}
                y={toSvgY(yt) + 3}
                textAnchor="end"
                fill="var(--color-ink-faint)"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {yt.toFixed(2)}
              </text>
            </g>
          ))}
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
                y={SVG_H - 12}
                textAnchor="middle"
                fill="var(--color-ink-faint)"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {xt}
              </text>
            </g>
          ))}

          {/* Función exacta */}
          <polyline
            fill="none"
            stroke="var(--color-exact)"
            strokeWidth="2"
            strokeDasharray="6 4"
            points={lab.exactLine}
          />

          {/* Polinomio global */}
          {showNewton && (
            <polyline
              fill="none"
              stroke="var(--color-runge)"
              strokeWidth="1.8"
              points={lab.newtonLine}
            />
          )}

          {/* Spline natural */}
          {showNatural && (
            <polyline
              fill="none"
              stroke="var(--color-tangent)"
              strokeWidth="1.8"
              points={lab.naturalLine}
            />
          )}

          {/* Spline clamped */}
          {showClamped && (
            <polyline
              fill="none"
              stroke="var(--color-cad)"
              strokeWidth="2.2"
              points={lab.clampedLine}
            />
          )}

          {/* Nodos de interpolación */}
          {lab.xs.map((nx, idx) => (
            <circle
              key={`node-${idx}`}
              cx={toSvgX(nx)}
              cy={toSvgY(lab.ys[idx])}
              r="3"
              fill="var(--color-bg)"
              stroke="var(--color-ink)"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      </div>

      {/* Telemetría de norma infinito en vivo */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 font-mono text-xs">
        <div className="rounded-sm border border-line bg-bg/70 p-3">
          <span className="text-runge">Polinomio Global ‖f − Pₙ‖∞</span>
          <p className="mt-1 text-base text-ink">
            {Number.isFinite(lab.errNewton) ? lab.errNewton.toExponential(3) : "OVERFLOW"}
          </p>
        </div>
        <div className="rounded-sm border border-line bg-bg/70 p-3">
          <span className="text-tangent">Spline Natural ‖f − Sₙ‖∞</span>
          <p className="mt-1 text-base text-ink">{lab.errNatural.toExponential(3)}</p>
        </div>
        <div className="rounded-sm border border-line bg-bg/70 p-3">
          <span className="text-cad">Spline Clamped ‖f − Sᶜ‖∞</span>
          <p className="mt-1 text-base text-ink">{lab.errClamped.toExponential(3)}</p>
        </div>
      </div>
    </div>
  );
}

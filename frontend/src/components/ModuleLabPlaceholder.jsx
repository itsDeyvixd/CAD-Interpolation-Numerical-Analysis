import { Link } from "react-router-dom";
import { ArrowRight, Terminal } from "lucide-react";

function HermitePreviewSvg() {
  return (
    <svg viewBox="0 0 640 200" className="w-full h-auto block" fill="none">
      <line x1="40" y1="155" x2="600" y2="155" stroke="var(--color-line)" />
      <line x1="40" y1="30" x2="40" y2="165" stroke="var(--color-line)" />
      {/* Banda de perturbación ±delta */}
      <path
        d="M60 135 C 145 30, 235 35, 320 95 C 405 155, 495 145, 580 55"
        stroke="var(--color-runge)"
        strokeOpacity="0.35"
        strokeWidth="12"
        strokeLinecap="round"
      />
      {/* Curva nominal Hermite */}
      <path
        d="M60 135 C 145 38, 235 42, 320 95 C 405 148, 495 138, 580 55"
        stroke="var(--color-tangent)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Manejadores tangentes */}
      <line x1="60" y1="135" x2="145" y2="38" stroke="var(--color-cad)" strokeWidth="1.4" strokeDasharray="4 3" />
      <line x1="235" y1="42" x2="405" y2="148" stroke="var(--color-cad)" strokeWidth="1.4" strokeDasharray="4 3" />
      <line x1="495" y1="138" x2="580" y2="55" stroke="var(--color-cad)" strokeWidth="1.4" strokeDasharray="4 3" />
      {/* Keyframes */}
      <circle cx="60" cy="135" r="5" fill="var(--color-bg)" stroke="var(--color-exact)" strokeWidth="2" />
      <circle cx="320" cy="95" r="5" fill="var(--color-bg)" stroke="var(--color-exact)" strokeWidth="2" />
      <circle cx="580" cy="55" r="5" fill="var(--color-bg)" stroke="var(--color-exact)" strokeWidth="2" />
      <rect x="142" y="35" width="6" height="6" fill="var(--color-cad)" />
      <rect x="232" y="39" width="6" height="6" fill="var(--color-cad)" />
      <rect x="402" y="145" width="6" height="6" fill="var(--color-cad)" />
      <rect x="492" y="135" width="6" height="6" fill="var(--color-cad)" />
      <text x="56" y="176" fill="var(--color-ink-faint)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        t₀ (f, f&apos; ± δ)
      </text>
      <text x="290" y="176" fill="var(--color-ink-faint)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        t₁ (f, f&apos; ± δ)
      </text>
      <text x="530" y="176" fill="var(--color-ink-faint)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        t₂ (f, f&apos; ± δ)
      </text>
    </svg>
  );
}

function ChebyshevPreviewSvg() {
  const n = 9;
  const cx = 320;
  const cy = 148;
  const r = 110;
  const nodes = Array.from({ length: n + 1 }, (_, k) => {
    const theta = ((2 * k + 1) * Math.PI) / (2 * (n + 1));
    const x = cx - r * Math.cos(theta);
    const y = cy - r * Math.sin(theta);
    return { x, y, k };
  });

  return (
    <svg viewBox="0 0 640 200" className="w-full h-auto block" fill="none">
      {/* Semicírculo de proyección de Chebyshev */}
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        stroke="var(--color-cad)"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <line x1={cx - r - 30} y1={cy} x2={cx + r + 30} y2={cy} stroke="var(--color-line)" strokeWidth="1.5" />
      {nodes.map((pt) => (
        <g key={pt.k}>
          <line x1={pt.x} y1={pt.y} x2={pt.x} y2={cy} stroke="var(--color-exact)" strokeOpacity="0.4" strokeDasharray="3 3" />
          <circle cx={pt.x} cy={pt.y} r="3.5" fill="var(--color-cad)" />
          <circle cx={pt.x} cy={cy} r="4" fill="var(--color-bg)" stroke="var(--color-exact)" strokeWidth="2" />
        </g>
      ))}
      <text x={cx - r - 8} y={cy + 20} textAnchor="middle" fill="var(--color-ink-faint)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        -1
      </text>
      <text x={cx} y={cy + 20} textAnchor="middle" fill="var(--color-ink-faint)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        0 (nodos de Chebyshev agrupados en bordes)
      </text>
      <text x={cx + r + 8} y={cy + 20} textAnchor="middle" fill="var(--color-ink-faint)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        +1
      </text>
    </svg>
  );
}

function VandermondePreviewSvg() {
  return (
    <svg viewBox="0 0 640 200" className="w-full h-auto block" fill="none">
      <line x1="50" y1="158" x2="590" y2="158" stroke="var(--color-line)" />
      <line x1="50" y1="25" x2="50" y2="168" stroke="var(--color-line)" />
      {/* Zona de colapso binary32 */}
      <rect x="370" y="25" width="220" height="133" fill="var(--color-runge)" fillOpacity="0.08" />
      <line x1="370" y1="25" x2="370" y2="158" stroke="var(--color-runge)" strokeDasharray="4 3" />
      {/* Newton estable */}
      <path d="M55 52 L 160 85 L 265 118 L 370 140 L 580 144" stroke="var(--color-exact)" strokeWidth="2.4" />
      {/* Vandermonde colapsando en Float32 */}
      <path d="M55 52 L 160 86 L 265 120 L 340 130 L 370 112 L 420 55 L 510 34 L 580 32" stroke="var(--color-runge)" strokeWidth="2.2" />
      <text x="376" y="42" fill="var(--color-runge)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        n_crit: colapso binary32 (κ(V)·ε₃₂ ≥ 1)
      </text>
      <text x="435" y="135" fill="var(--color-exact)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        Newton F32 estable
      </text>
      <text x="55" y="178" fill="var(--color-ink-faint)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        grado n bajo → → grado n alto
      </text>
    </svg>
  );
}

const SVG_BY_MODULE = {
  hermite: HermitePreviewSvg,
  chebyshev: ChebyshevPreviewSvg,
  vandermonde: VandermondePreviewSvg,
};

export default function ModuleLabPlaceholder({ module, placeholder }) {
  const PreviewSvg = SVG_BY_MODULE[module.id] || HermitePreviewSvg;

  return (
    <div className="rounded-sm border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <span
            className="font-mono text-[11px] uppercase tracking-wider"
            style={{ color: `var(--color-${module.accent})` }}
          >
            {module.code} · {module.author} · Placeholder Estructural (Paso 2)
          </span>
          <h3 className="mt-1 font-display text-lg font-medium text-ink">
            {placeholder.previewTitle}
          </h3>
        </div>
        <span className="rounded-sm border border-tangent/40 bg-tangent/10 px-2.5 py-1 font-mono text-[11px] text-tangent">
          {module.status}
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-sm border border-line bg-bg bg-blueprint-grid p-3">
        <PreviewSvg />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-sm border border-line bg-bg/70 p-4">
          <span className="font-mono text-xs text-ink">Métricas analíticas planificadas</span>
          <ul className="mt-2.5 space-y-1.5 text-xs text-ink-dim">
            {placeholder.plannedMetrics.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-cad">▸</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-sm border border-line bg-bg/70 p-4 font-mono text-xs">
          <div className="space-y-1.5 text-ink-dim">
            <div className="flex items-center gap-2 text-ink">
              <Terminal size={13} className="text-cad" />
              <span>Artefactos vinculados del módulo</span>
            </div>
            <p>Script: <span className="text-ink">{placeholder.script}</span></p>
            <p>Informe: <span className="text-ink">{placeholder.doc}</span></p>
            <p>Salida: <span className="text-ink">{placeholder.dataset}</span></p>
          </div>
          <div className="mt-4 flex flex-wrap gap-3 border-t border-line/70 pt-3">
            <Link
              to={`/resultados?modulo=${module.id}`}
              className="inline-flex items-center gap-1 text-cad hover:underline"
            >
              Ver estado en Resultados <ArrowRight size={13} />
            </Link>
            <Link
              to={`/conclusiones?modulo=${module.id}`}
              className="inline-flex items-center gap-1 text-ink-dim hover:text-ink"
            >
              Ver Conclusiones de {module.code} →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

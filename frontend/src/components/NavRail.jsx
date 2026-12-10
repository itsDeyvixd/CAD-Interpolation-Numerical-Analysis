import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SECTIONS } from "../lib/sections.js";

const ANCHOR_IDS = SECTIONS.filter((s) => s.kind === "anchor").map((s) => s.id);

function useActiveAnchor(enabled) {
  const [activeId, setActiveId] = useState(ANCHOR_IDS[0]);

  useEffect(() => {
    if (!enabled) return;
    const elements = ANCHOR_IDS.map((id) => document.getElementById(id)).filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [enabled]);

  return activeId;
}

/** Motivo visual CAD: curva cúbica con manejadores tangentes y nodos de control. */
function CadSplineGlyph() {
  return (
    <div className="rounded-sm border border-line bg-surface p-2">
      <svg viewBox="0 0 180 28" className="h-5 w-full" fill="none">
        <line x1="8" y1="22" x2="48" y2="4" stroke="var(--color-tangent)" strokeWidth="1" strokeDasharray="3 2" />
        <line x1="132" y1="24" x2="172" y2="6" stroke="var(--color-tangent)" strokeWidth="1" strokeDasharray="3 2" />
        <path d="M8 22 C 48 4, 132 24, 172 6" stroke="var(--color-cad)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="8" cy="22" r="2.5" fill="var(--color-exact)" />
        <circle cx="172" cy="6" r="2.5" fill="var(--color-exact)" />
        <rect x="46" y="2" width="4" height="4" fill="var(--color-tangent)" />
        <rect x="130" y="22" width="4" height="4" fill="var(--color-tangent)" />
      </svg>
    </div>
  );
}

export default function NavRail() {
  const location = useLocation();
  const navigate = useNavigate();
  const onLanding = location.pathname === "/";
  const activeAnchor = useActiveAnchor(onLanding);

  const isActive = (s) =>
    s.kind === "anchor" ? onLanding && activeAnchor === s.id : location.pathname === s.path;

  const goToAnchor = (id) => {
    if (!onLanding) {
      navigate("/");
      requestAnimationFrame(() => {
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 60);
      });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const itemInner = (s, active) => (
    <>
      <span
        className="font-mono text-xs"
        style={{ color: active ? `var(--color-${s.accent})` : "var(--color-ink-faint)" }}
      >
        {s.index}
      </span>
      <span className={active ? "text-sm text-ink" : "text-sm text-ink-dim group-hover:text-ink"}>
        {s.label}
      </span>
    </>
  );

  return (
    <>
      {/* Desktop: riel fijo a la izquierda */}
      <nav
        aria-label="Secciones del proyecto"
        className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-line bg-bg/95 backdrop-blur px-6 py-8 lg:flex"
      >
        <Link to="/" aria-label="Ir al inicio">
          <CadSplineGlyph />
        </Link>
        <p className="mt-3 font-mono text-[10px] leading-relaxed text-ink-faint">
          CAD STUDIO · IEEE 754 F32/F64
        </p>

        <ul className="mt-10 flex flex-col gap-1">
          {SECTIONS.map((s) => {
            const active = isActive(s);
            const className = `group flex w-full items-baseline gap-3 rounded-sm px-2 py-2 text-left transition-colors ${
              active ? "bg-surface" : "hover:bg-surface"
            }`;
            return (
              <li key={s.id}>
                {s.kind === "route" ? (
                  <Link to={s.path} className={className} aria-current={active ? "true" : undefined}>
                    {itemInner(s, active)}
                  </Link>
                ) : (
                  <button
                    onClick={() => goToAnchor(s.id)}
                    className={className}
                    aria-current={active ? "true" : undefined}
                  >
                    {itemInner(s, active)}
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-auto font-mono text-[11px] leading-relaxed text-ink-faint flex flex-col items-center text-center">
          <img
            src="/Logo_UNAL_PNG.png"
            alt="Escudo Universidad Nacional de Colombia"
            className="w-full max-w-[132px] object-contain mb-3 opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300"
          />
          Análisis Numérico · UNAL
        </div>
      </nav>

      {/* Móvil / tablet: barra superior */}
      <nav
        aria-label="Secciones del proyecto"
        className="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/95 backdrop-blur lg:hidden"
      >
        <div className="flex items-center justify-between px-4 pt-2.5">
          <span className="font-mono text-[10px] text-ink-faint">CAD STUDIO · IEEE 754</span>
          <span className="font-mono text-[10px] text-cad">C² / F32 vs F64</span>
        </div>
        <ul className="flex gap-1 overflow-x-auto px-3 py-2.5">
          {SECTIONS.map((s) => {
            const active = isActive(s);
            const className = `flex items-center gap-2 whitespace-nowrap rounded-sm border px-3 py-1.5 font-mono text-xs transition-colors ${
              active ? "border-cad text-ink bg-surface" : "border-line text-ink-dim"
            }`;
            return (
              <li key={s.id} className="shrink-0">
                {s.kind === "route" ? (
                  <Link to={s.path} className={className} aria-current={active ? "true" : undefined}>
                    <span style={{ color: active ? `var(--color-${s.accent})` : undefined }}>{s.index}</span>
                    {s.label}
                  </Link>
                ) : (
                  <button onClick={() => goToAnchor(s.id)} className={className} aria-current={active ? "true" : undefined}>
                    <span style={{ color: active ? `var(--color-${s.accent})` : undefined }}>{s.index}</span>
                    {s.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

import { MODULES } from "../lib/sections.js";

export default function ModuleSwitcher({ activeId, onSelect }) {
  return (
    <div className="rounded-sm border border-line bg-surface/80 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-line/70">
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-dim">
          Módulo de Investigación Activo
        </span>
        <span className="font-mono text-[11px] text-ink-faint">
          Sincronizado en Intuición · Resultados · Conclusiones · IA
        </span>
      </div>
      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map((m) => {
          const selected = activeId === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelect(m.id)}
              className={`flex flex-col items-start rounded-sm border px-3 py-2 text-left transition-colors ${
                selected
                  ? "border-cad bg-cad/15 text-ink"
                  : "border-line bg-bg/60 text-ink-dim hover:border-line hover:bg-bg hover:text-ink"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2 font-mono text-[11px]">
                <span style={{ color: `var(--color-${m.accent})` }}>{m.code}</span>
                <span className="truncate text-ink-faint">{m.author}</span>
              </div>
              <span className="mt-1 text-xs font-medium text-ink">
                {m.shortTitle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

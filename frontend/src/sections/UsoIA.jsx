import ModuleSwitcher from "../components/ModuleSwitcher.jsx";
import Section from "../components/Section.jsx";
import { MODULE_CONTENT } from "../lib/moduleContent.js";
import { MODULES } from "../lib/sections.js";
import { useActiveModule } from "../lib/useActiveModule.js";

export default function UsoIA() {
  const { activeId, activeModule, setActiveModule } = useActiveModule();
  const activeLogs = MODULE_CONTENT[activeId].aiLogs;

  return (
    <Section
      id="uso-ia"
      index="04"
      title={`Bitácora de IA · ${activeModule.code}: ${activeModule.shortTitle}`}
      subtitle="Registro metodológico de hipótesis formuladas con asistencia de IA y contrastadas experimentalmente en Python contra Decimal(80)."
      accent={activeModule.accent}
      variant="page"
    >
      <ModuleSwitcher activeId={activeId} onSelect={setActiveModule} />

      {/* Hipótesis del módulo activo */}
      <div className="mt-6 space-y-4">
        {activeLogs.map((log) => (
          <article
            key={log.id}
            className="rounded-sm border border-cad/50 bg-surface p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="font-mono text-xs font-medium"
                style={{ color: `var(--color-${activeModule.accent})` }}
              >
                Hipótesis {log.id} · {activeModule.code} ({activeModule.author})
              </span>
              <span className="rounded-sm border border-line bg-bg px-2.5 py-0.5 font-mono text-[11px] text-ink">
                {log.status}
              </span>
            </div>
            <p className="mt-3 text-base text-ink">{log.hypothesis}</p>
            <p className="mt-3 border-t border-line/70 pt-3 font-mono text-xs leading-relaxed text-ink-dim">
              {log.verification}
            </p>
          </article>
        ))}
      </div>

      {/* Resto de hipótesis del equipo */}
      <div className="mt-8 space-y-3">
        <h3 className="font-mono text-xs uppercase tracking-wider text-ink-faint">
          Otras hipótesis del proyecto
        </h3>
        {MODULES.filter((m) => m.id !== activeId).map((m) => {
          const entry = MODULE_CONTENT[m.id].aiLogs[0];
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveModule(m.id)}
              className="block w-full rounded-sm border border-line bg-surface/70 p-4 text-left transition-colors hover:border-cad/40 hover:bg-surface"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-ink">
                  <span style={{ color: `var(--color-${m.accent})` }}>{entry.id}</span> ·{" "}
                  {m.code} ({m.author})
                </span>
                <span className="font-mono text-[11px] text-ink-faint">
                  {entry.status}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-ink-dim">{entry.hypothesis}</p>
            </button>
          );
        })}
      </div>
    </Section>
  );
}

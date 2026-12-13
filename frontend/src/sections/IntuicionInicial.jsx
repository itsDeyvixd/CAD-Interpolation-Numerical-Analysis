import ChebyshevIntuicion from "../components/ChebyshevIntuicion.jsx";
import Formula from "../components/Formula.jsx";
import ModuleLabPlaceholder from "../components/ModuleLabPlaceholder.jsx";
import ModuleSwitcher from "../components/ModuleSwitcher.jsx";
import RungeSplineLab from "../components/RungeSplineLab.jsx";
import Section from "../components/Section.jsx";
import { MODULE_CONTENT } from "../lib/moduleContent.js";
import { useActiveModule } from "../lib/useActiveModule.js";

export default function IntuicionInicial() {
  const { activeId, activeModule, setActiveModule } = useActiveModule();
  const content = MODULE_CONTENT[activeId];

  return (
    <Section
      id="intuicion"
      index="01"
      title={`Intuición Inicial · ${activeModule.code}: ${activeModule.shortTitle}`}
      subtitle={content.intuicionSubtitle}
      accent={activeModule.accent}
      variant="page"
    >
      <ModuleSwitcher activeId={activeId} onSelect={setActiveModule} />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-line bg-bg/60 px-4 py-2.5 font-mono text-xs">
        <span className="text-ink-dim">
          Responsable:{" "}
          <strong className="font-medium text-ink">{activeModule.author}</strong>
        </span>
        <span className="text-ink-dim">
          Referencia analítica:{" "}
          <span className="text-exact">{activeModule.analyticalTarget}</span>
        </span>
      </div>

      {/* Marco teórico específico en KaTeX */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {content.cards.map((card) => (
          <div
            key={card.label}
            className="rounded-sm border border-line bg-surface p-5"
          >
            <span
              className="font-mono text-[11px] uppercase tracking-wider"
              style={{ color: `var(--color-${card.accent})` }}
            >
              {card.label}
            </span>
            <p className="mt-2 text-sm leading-relaxed text-ink-dim">
              {card.intro}
            </p>
            <div className="my-3 overflow-x-auto rounded-sm border border-line bg-bg px-4 py-3 text-sm">
              <Formula block tex={card.tex} />
            </div>
            <p className="text-sm leading-relaxed text-ink-dim">
              {card.outro}
            </p>
          </div>
        ))}
      </div>

      {/* Laboratorio específico del módulo activo */}
      <div className="mt-8">
        {activeId === "splines" ? (
          <RungeSplineLab />
        ) : activeId === "chebyshev" ? (
          <ChebyshevIntuicion />
        ) : (
          <ModuleLabPlaceholder
            module={activeModule}
            placeholder={content.placeholder}
          />
        )}
      </div>
    </Section>
  );
}

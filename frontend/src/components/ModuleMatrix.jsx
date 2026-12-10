import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { MODULES } from "../lib/sections.js";

export default function ModuleMatrix() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {MODULES.map((m) => (
        <article
          key={m.id}
          className="group relative flex flex-col justify-between rounded-sm border border-line bg-surface/80 p-5 transition-colors hover:border-cad/50 hover:bg-surface"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <span
                className="font-mono text-xs font-medium"
                style={{ color: `var(--color-${m.accent})` }}
              >
                {m.code} · {m.author}
              </span>
              <span className="rounded-sm border border-line bg-bg px-2 py-0.5 font-mono text-[10px] text-ink-dim">
                {m.status}
              </span>
            </div>

            <h3 className="mt-3 font-display text-lg font-medium text-ink">
              {m.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-dim">{m.summary}</p>

            <dl className="mt-4 space-y-1.5 border-t border-line/70 pt-3 font-mono text-[11px]">
              <div className="flex gap-2">
                <dt className="shrink-0 text-ink-faint">Exacta:</dt>
                <dd className="text-ink">{m.analyticalTarget}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="shrink-0 text-ink-faint">Duelo:</dt>
                <dd className="text-ink-dim">{m.comparison}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="shrink-0 text-ink-faint">Métrica:</dt>
                <dd className="text-ink-dim">{m.metric}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-line/60 pt-3">
            <Link
              to={`/intuicion?modulo=${m.id}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-cad hover:underline"
            >
              Abrir laboratorio
              <ArrowUpRight size={14} />
            </Link>
            <Link
              to={`/resultados?modulo=${m.id}`}
              className="font-mono text-xs text-ink-dim hover:text-ink"
            >
              Ver datos →
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

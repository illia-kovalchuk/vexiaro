import { ArrowRight, Bot, Cpu, Layers, Plug, Sparkles } from 'lucide-react';
import { STUDIO_TEMPLATES } from '../data/templates';
import type { StudioTemplate, TargetPlatform } from '../types/config';

interface TemplatesViewProps {
  onUseTemplate: (template: StudioTemplate) => void;
}

const PLATFORM_LABELS: Record<TargetPlatform, string> = {
  antigravity: 'Antigravity',
  'claude-code': 'Claude Code',
  cursor: 'Cursor',
  codex: 'Codex',
};

export function TemplatesView({ onUseTemplate }: TemplatesViewProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
            }}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>1-Click Starter Presets</span>
          </div>
          <h1
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
            style={{ color: 'var(--text-primary)' }}
          >
            Starter Templates
          </h1>
          <p
            className="max-w-2xl text-sm leading-relaxed sm:text-base"
            style={{ color: 'var(--text-secondary)' }}
          >
            Load a curated stack with pre-configured project rules, specialized subagents, reusable skills,
            and MCP servers. Customize everything immediately in Studio.
          </p>
        </div>
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {STUDIO_TEMPLATES.map((template) => {
          const { config } = template;
          return (
            <article
              key={template.id}
              className="flex flex-col justify-between rounded-3xl p-6 transition-colors duration-200"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <div>
                {/* Top row: subtitle + platform badge */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--surface-container-high)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <Cpu className="h-3.5 w-3.5" />
                    <span>{template.subtitle}</span>
                  </span>
                  <span
                    className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--primary-container)',
                      color: 'var(--on-primary-container)',
                    }}
                  >
                    {PLATFORM_LABELS[config.platform]}
                  </span>
                </div>

                {/* Title & Description */}
                <h2
                  className="text-xl font-semibold tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {template.name}
                </h2>
                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {template.description}
                </p>

                {/* Tags */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {template.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full px-3 py-1 text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--surface-container-high)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer stats + action */}
              <div
                className="mt-6 flex flex-col gap-4 pt-5 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  borderTop: '1px solid color-mix(in srgb, var(--outline-variant) 55%, transparent)',
                }}
              >
                <div
                  className="flex flex-wrap items-center gap-3 text-xs font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Bot className="h-3.5 w-3.5" />
                    {config.subagents.length}{' '}
                    {config.subagents.length === 1 ? 'Subagent' : 'Subagents'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    {config.skills.length}{' '}
                    {config.skills.length === 1 ? 'Skill' : 'Skills'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Plug className="h-3.5 w-3.5" />
                    {config.enabledMcpIds.length} MCP
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onUseTemplate(template)}
                  className="m3-focus inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--on-primary)',
                  }}
                >
                  <span>Use Template</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

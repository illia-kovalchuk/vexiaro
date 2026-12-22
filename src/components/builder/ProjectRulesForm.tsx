import { FileText } from 'lucide-react';
import type { ProjectRules } from '../../types/config';

interface ProjectRulesFormProps {
  rules: ProjectRules;
  onUpdate: (patch: Partial<ProjectRules>) => void;
}

export function ProjectRulesForm({ rules, onUpdate }: ProjectRulesFormProps) {
  return (
    <section
      className="rounded-3xl p-5 sm:p-6 transition-colors duration-200"
      style={{ backgroundColor: 'var(--surface-container)' }}
    >
      <div className="mb-5 flex items-center gap-2.5">
        <span
          className="inline-flex h-9 w-9 items-center justify-center rounded-full"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <FileText className="h-4 w-4" />
        </span>
        <div>
          <h2
            className="text-base font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Project Rules &amp; Context
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Core architecture guidelines written to your primary rules file.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="project-name"
              className="mb-1.5 block text-xs font-semibold tracking-wide"
              style={{ color: 'var(--text-secondary)' }}
            >
              Project Name
            </label>
            <input
              id="project-name"
              type="text"
              value={rules.projectName}
              onChange={(e) => onUpdate({ projectName: e.target.value })}
              placeholder="e.g. Vexiaro App"
              className="m3-input w-full rounded-2xl px-4 py-3 text-sm transition-colors duration-200"
              style={{
                backgroundColor: 'var(--surface-container-high)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="tech-stack"
              className="mb-1.5 block text-xs font-semibold tracking-wide"
              style={{ color: 'var(--text-secondary)' }}
            >
              Tech Stack
            </label>
            <input
              id="tech-stack"
              type="text"
              value={rules.techStack}
              onChange={(e) => onUpdate({ techStack: e.target.value })}
              placeholder="e.g. Vite, React 19, TypeScript, Tailwind CSS"
              className="m3-input w-full rounded-2xl px-4 py-3 text-sm transition-colors duration-200"
              style={{
                backgroundColor: 'var(--surface-container-high)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="system-instructions"
            className="mb-1.5 block text-xs font-semibold tracking-wide"
            style={{ color: 'var(--text-secondary)' }}
          >
            System Instructions
          </label>
          <textarea
            id="system-instructions"
            rows={4}
            value={rules.systemInstructions}
            onChange={(e) => onUpdate({ systemInstructions: e.target.value })}
            placeholder="Describe coding style, architecture patterns, and preferred conventions..."
            className="m3-input m3-scroll w-full resize-y rounded-2xl px-4 py-3 text-sm leading-relaxed transition-colors duration-200"
            style={{
              backgroundColor: 'var(--surface-container-high)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div>
          <label
            htmlFor="project-constraints"
            className="mb-1.5 block text-xs font-semibold tracking-wide"
            style={{ color: 'var(--text-secondary)' }}
          >
            Constraints &amp; Guardrails
          </label>
          <textarea
            id="project-constraints"
            rows={4}
            value={rules.constraints}
            onChange={(e) => onUpdate({ constraints: e.target.value })}
            placeholder="- Never commit secrets or .env files..."
            className="m3-input m3-scroll w-full resize-y rounded-2xl px-4 py-3 text-sm leading-relaxed transition-colors duration-200"
            style={{
              backgroundColor: 'var(--surface-container-high)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      </div>
    </section>
  );
}

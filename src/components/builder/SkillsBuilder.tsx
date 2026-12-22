import { Plus, Sparkles, Trash2 } from 'lucide-react';
import type { SkillConfig } from '../../types/config';

interface SkillsBuilderProps {
  skills: SkillConfig[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<Omit<SkillConfig, 'id'>>) => void;
  onRemove: (id: string) => void;
}

export function SkillsBuilder({
  skills,
  onAdd,
  onUpdate,
  onRemove,
}: SkillsBuilderProps) {
  return (
    <section
      className="rounded-3xl p-5 sm:p-6 transition-colors duration-200"
      style={{ backgroundColor: 'var(--surface-container)' }}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
            }}
          >
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2
              className="text-base font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Skills
              <span
                className="ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--surface-container-high)',
                  color: 'var(--text-secondary)',
                }}
              >
                {skills.length}
              </span>
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Repeatable workflows triggered automatically by context.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="m3-focus inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {skills.length === 0 ? (
        <div
          className="rounded-2xl p-6 text-center"
          style={{ backgroundColor: 'var(--surface-container-high)' }}
        >
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            No skills added yet
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Create reusable checklists like pre-commit verification, asset export, or security audits.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {skills.map((skill, index) => (
            <div
              key={skill.id}
              className="rounded-2xl p-4 sm:p-5 transition-colors duration-200"
              style={{ backgroundColor: 'var(--surface-container-high)' }}
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--primary-container)',
                      color: 'var(--on-primary-container)',
                    }}
                  >
                    {index + 1}
                  </span>
                  <span
                    className="font-mono text-xs font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {skill.name.trim() || 'unnamed-skill'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onRemove(skill.id)}
                  aria-label={`Delete skill ${skill.name || index + 1}`}
                  className="m3-focus inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200"
                  style={{
                    backgroundColor: 'var(--surface-container)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              <div className="space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`skill-name-${skill.id}`}
                      className="mb-1 block text-[11px] font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Skill Name
                    </label>
                    <input
                      id={`skill-name-${skill.id}`}
                      type="text"
                      value={skill.name}
                      onChange={(e) => onUpdate(skill.id, { name: e.target.value })}
                      placeholder="pre-commit-check"
                      className="m3-input w-full rounded-2xl px-3.5 py-2.5 font-mono text-xs transition-colors duration-200"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`skill-trigger-${skill.id}`}
                      className="mb-1 block text-[11px] font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      When to Apply
                    </label>
                    <input
                      id={`skill-trigger-${skill.id}`}
                      type="text"
                      value={skill.triggerWhen}
                      onChange={(e) => onUpdate(skill.id, { triggerWhen: e.target.value })}
                      placeholder="Before creating a git commit or pushing..."
                      className="m3-input w-full rounded-2xl px-3.5 py-2.5 text-xs transition-colors duration-200"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`skill-inst-${skill.id}`}
                    className="mb-1 block text-[11px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Instructions
                  </label>
                  <textarea
                    id={`skill-inst-${skill.id}`}
                    rows={3}
                    value={skill.instructions}
                    onChange={(e) => onUpdate(skill.id, { instructions: e.target.value })}
                    placeholder="1. Run typecheck and build..."
                    className="m3-input m3-scroll w-full resize-y rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed transition-colors duration-200"
                    style={{
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

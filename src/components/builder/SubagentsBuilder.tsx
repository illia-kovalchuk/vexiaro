import { Bot, Plus, Trash2 } from 'lucide-react';
import type { SubagentConfig } from '../../types/config';

interface SubagentsBuilderProps {
  subagents: SubagentConfig[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<Omit<SubagentConfig, 'id'>>) => void;
  onRemove: (id: string) => void;
}

export function SubagentsBuilder({
  subagents,
  onAdd,
  onUpdate,
  onRemove,
}: SubagentsBuilderProps) {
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
            <Bot className="h-4 w-4" />
          </span>
          <div>
            <h2
              className="text-base font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Subagents
              <span
                className="ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--surface-container-high)',
                  color: 'var(--text-secondary)',
                }}
              >
                {subagents.length}
              </span>
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Dedicated role-scoped specialists exported with YAML frontmatter.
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
          <span>Add Subagent</span>
        </button>
      </div>

      {subagents.length === 0 ? (
        <div
          className="rounded-2xl p-6 text-center"
          style={{ backgroundColor: 'var(--surface-container-high)' }}
        >
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            No subagents configured yet
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Add a subagent to delegate focused tasks like UI design, firmware auditing, or deployment checks.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {subagents.map((agent, index) => (
            <div
              key={agent.id}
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
                    {agent.name.trim() || 'unnamed-agent'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onRemove(agent.id)}
                  aria-label={`Delete subagent ${agent.name || index + 1}`}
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
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor={`sub-name-${agent.id}`}
                      className="mb-1 block text-[11px] font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Name (slug)
                    </label>
                    <input
                      id={`sub-name-${agent.id}`}
                      type="text"
                      value={agent.name}
                      onChange={(e) => onUpdate(agent.id, { name: e.target.value })}
                      placeholder="ui-designer"
                      className="m3-input w-full rounded-2xl px-3.5 py-2.5 font-mono text-xs transition-colors duration-200"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`sub-role-${agent.id}`}
                      className="mb-1 block text-[11px] font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Role
                    </label>
                    <input
                      id={`sub-role-${agent.id}`}
                      type="text"
                      value={agent.role}
                      onChange={(e) => onUpdate(agent.id, { role: e.target.value })}
                      placeholder="UI/UX Frontend Designer"
                      className="m3-input w-full rounded-2xl px-3.5 py-2.5 text-xs transition-colors duration-200"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`sub-model-${agent.id}`}
                      className="mb-1 block text-[11px] font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Model
                    </label>
                    <input
                      id={`sub-model-${agent.id}`}
                      type="text"
                      value={agent.model}
                      onChange={(e) => onUpdate(agent.id, { model: e.target.value })}
                      placeholder="claude-sonnet-4-5"
                      className="m3-input w-full rounded-2xl px-3.5 py-2.5 font-mono text-xs transition-colors duration-200"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`sub-desc-${agent.id}`}
                    className="mb-1 block text-[11px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Description
                  </label>
                  <input
                    id={`sub-desc-${agent.id}`}
                    type="text"
                    value={agent.description}
                    onChange={(e) => onUpdate(agent.id, { description: e.target.value })}
                    placeholder="Short summary of when the parent agent should delegate to this subagent."
                    className="m3-input w-full rounded-2xl px-3.5 py-2.5 text-xs transition-colors duration-200"
                    style={{
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`sub-inst-${agent.id}`}
                    className="mb-1 block text-[11px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    System Instructions
                  </label>
                  <textarea
                    id={`sub-inst-${agent.id}`}
                    rows={3}
                    value={agent.instructions}
                    onChange={(e) => onUpdate(agent.id, { instructions: e.target.value })}
                    placeholder="Define boundaries, owned files, and expected outputs..."
                    className="m3-input m3-scroll w-full resize-y rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed transition-colors duration-200"
                    style={{
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <label
                  htmlFor={`sub-flag-${agent.id}`}
                  className="inline-flex cursor-pointer items-center gap-2.5 select-none pt-1"
                >
                  <input
                    id={`sub-flag-${agent.id}`}
                    type="checkbox"
                    checked={agent.isSubagent}
                    onChange={(e) => onUpdate(agent.id, { isSubagent: e.target.checked })}
                    className="h-4 w-4 rounded"
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  <span className="font-mono text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                    subagent: true
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    (include subagent delegation flag in YAML)
                  </span>
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

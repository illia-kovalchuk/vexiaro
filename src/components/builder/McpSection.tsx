import { ArrowUpRight, Check, Plug, Plus } from 'lucide-react';
import { MCP_PRESETS } from '../../data/mcpPresets';
import type { TargetOS } from '../../types/config';

interface McpSectionProps {
  os: TargetOS;
  enabledMcpIds: string[];
  onChangeOS: (os: TargetOS) => void;
  onToggleMcp: (mcpId: string) => void;
  onOpenMcpHub: () => void;
}

const OS_OPTIONS: Array<{ id: TargetOS; label: string }> = [
  { id: 'linux', label: 'Linux' },
  { id: 'macos', label: 'macOS' },
  { id: 'windows', label: 'Windows' },
];

export function McpSection({
  os,
  enabledMcpIds,
  onChangeOS,
  onToggleMcp,
  onOpenMcpHub,
}: McpSectionProps) {
  return (
    <section
      className="rounded-3xl p-5 sm:p-6 transition-colors duration-200"
      style={{ backgroundColor: 'var(--surface-container)' }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
            }}
          >
            <Plug className="h-4 w-4" />
          </span>
          <div>
            <h2
              className="text-base font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              MCP Servers
              <span
                className="ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--surface-container-high)',
                  color: 'var(--text-secondary)',
                }}
              >
                {enabledMcpIds.length} / {MCP_PRESETS.length}
              </span>
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Auto-generates OS-specific MCP JSON commands.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenMcpHub}
          className="m3-focus inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors duration-200"
          style={{
            backgroundColor: 'var(--surface-container-high)',
            color: 'var(--primary)',
          }}
        >
          <span>Full MCP Hub</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* OS Segmented Control */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          Target OS
        </span>
        <div
          role="radiogroup"
          aria-label="MCP target OS"
          className="inline-flex items-center gap-1 rounded-full p-1 transition-colors duration-200"
          style={{ backgroundColor: 'var(--surface-container-high)' }}
        >
          {OS_OPTIONS.map((option) => {
            const active = os === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChangeOS(option.id)}
                className="m3-focus rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--primary)',
                        color: 'var(--on-primary)',
                      }
                    : {
                        backgroundColor: 'transparent',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preset Chips / Mini-Cards */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {MCP_PRESETS.map((preset) => {
          const isEnabled = enabledMcpIds.includes(preset.id);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onToggleMcp(preset.id)}
              aria-pressed={isEnabled}
              className="m3-focus flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-colors duration-200"
              style={
                isEnabled
                  ? {
                      backgroundColor: 'var(--primary-container)',
                      color: 'var(--on-primary-container)',
                    }
                  : {
                      backgroundColor: 'var(--surface-container-high)',
                      color: 'var(--text-primary)',
                    }
              }
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{preset.name}</div>
                <div
                  className="truncate text-[11px]"
                  style={{
                    color: isEnabled ? 'var(--on-primary-container)' : 'var(--text-secondary)',
                    opacity: isEnabled ? 0.85 : 1,
                  }}
                >
                  {preset.category}
                </div>
              </div>
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-200"
                style={
                  isEnabled
                    ? {
                        backgroundColor: 'var(--primary)',
                        color: 'var(--on-primary)',
                      }
                    : {
                        backgroundColor: 'var(--surface-container)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {isEnabled ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

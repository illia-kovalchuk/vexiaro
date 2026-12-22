import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Plug, Plus, Search, X } from 'lucide-react';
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
  const [query, setQuery] = useState('');

  const filteredPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MCP_PRESETS;
    return MCP_PRESETS.filter(
      (preset) =>
        preset.name.toLowerCase().includes(q) ||
        preset.category.toLowerCase().includes(q) ||
        preset.description.toLowerCase().includes(q)
    );
  }, [query]);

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
              Auto-generates OS-specific MCP JSON / TOML commands.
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

      {/* OS Segmented Control & Quick Filter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: 'var(--text-secondary)' }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter MCP presets..."
            aria-label="Filter MCP presets"
            className="m3-input w-full rounded-full py-2 pr-8 pl-9 text-xs transition-colors duration-200"
            style={{
              backgroundColor: 'var(--surface-container-high)',
              color: 'var(--text-primary)',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear MCP filter"
              className="m3-focus absolute top-1/2 right-2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--surface-container)',
                color: 'var(--text-secondary)',
              }}
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div
          role="radiogroup"
          aria-label="MCP target OS"
          className="inline-flex self-start items-center gap-1 rounded-full p-1 transition-colors duration-200 sm:self-auto"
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

      {/* Scrollable Preset Chips / Mini-Cards */}
      {filteredPresets.length === 0 ? (
        <div
          className="rounded-2xl p-5 text-center text-xs"
          style={{
            backgroundColor: 'var(--surface-container-high)',
            color: 'var(--text-secondary)',
          }}
        >
          No presets match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="m3-scroll grid max-h-72 grid-cols-1 gap-2.5 overflow-y-auto pr-1.5 sm:grid-cols-2">
          {filteredPresets.map((preset) => {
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
                  {isEnabled ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

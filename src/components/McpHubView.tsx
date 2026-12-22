import { Check, ExternalLink, KeyRound, Plug, Plus, Terminal } from 'lucide-react';
import { MCP_PRESETS } from '../data/mcpPresets';
import type { TargetOS } from '../types/config';

interface McpHubViewProps {
  os: TargetOS;
  enabledMcpIds: string[];
  onChangeOS: (os: TargetOS) => void;
  onToggleMcp: (mcpId: string) => void;
  onOpenStudio: () => void;
}

const OS_OPTIONS: Array<{ id: TargetOS; label: string }> = [
  { id: 'linux', label: 'Linux' },
  { id: 'macos', label: 'macOS' },
  { id: 'windows', label: 'Windows' },
];

export function McpHubView({
  os,
  enabledMcpIds,
  onChangeOS,
  onToggleMcp,
  onOpenStudio,
}: McpHubViewProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + OS Segmented Switcher */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
            }}
          >
            <Plug className="h-3.5 w-3.5" />
            <span>Model Context Protocol Presets</span>
          </div>
          <h1
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
            style={{ color: 'var(--text-primary)' }}
          >
            MCP Hub
          </h1>
          <p
            className="max-w-2xl text-sm leading-relaxed sm:text-base"
            style={{ color: 'var(--text-secondary)' }}
          >
            Toggle pre-configured MCP servers and preview OS-adapted{' '}
            <code className="font-mono text-xs sm:text-sm">mcp_config.json</code> commands live.
            Windows automatically wraps CLI servers with <code className="font-mono text-xs sm:text-sm">cmd /c</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* OS Segmented Pill Switcher */}
          <div
            role="radiogroup"
            aria-label="Target operating system"
            className="inline-flex items-center gap-1 rounded-full p-1 transition-colors duration-200"
            style={{ backgroundColor: 'var(--surface-container)' }}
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
                  className="m3-focus rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200 sm:text-sm"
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

          <button
            type="button"
            onClick={onOpenStudio}
            className="m3-focus inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-colors duration-200 sm:text-sm"
            style={{
              backgroundColor: 'var(--surface-container)',
              color: 'var(--text-primary)',
            }}
          >
            <span>Back to Studio</span>
            <span
              className="rounded-full px-2 py-0.5 text-[11px]"
              style={{
                backgroundColor: 'var(--primary-container)',
                color: 'var(--on-primary-container)',
              }}
            >
              {enabledMcpIds.length} active
            </span>
          </button>
        </div>
      </div>

      {/* MCP Cards Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {MCP_PRESETS.map((preset) => {
          const isEnabled = enabledMcpIds.includes(preset.id);
          const serverConfig = preset.getConfig(os);
          const jsonPreview = JSON.stringify({ [preset.id]: serverConfig }, null, 2);

          return (
            <article
              key={preset.id}
              className="flex flex-col justify-between rounded-3xl p-6 transition-colors duration-200"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <div>
                {/* Top bar: category + toggle pill */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <span
                      className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--surface-container-high)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {preset.category}
                    </span>
                    <h2
                      className="text-lg font-semibold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {preset.name}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleMcp(preset.id)}
                    aria-pressed={isEnabled}
                    className="m3-focus inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200"
                    style={
                      isEnabled
                        ? {
                            backgroundColor: 'var(--primary)',
                            color: 'var(--on-primary)',
                          }
                        : {
                            backgroundColor: 'var(--surface-container-high)',
                            color: 'var(--text-primary)',
                          }
                    }
                  >
                    {isEnabled ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Enabled</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add to Config</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Description */}
                <p
                  className="mt-2.5 text-sm leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {preset.description}
                </p>

                {/* Env badges & docs link */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {preset.requiresEnv && preset.requiresEnv.length > 0 ? (
                      preset.requiresEnv.map((envVar) => (
                        <span
                          key={envVar}
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium"
                          style={{
                            backgroundColor: 'var(--primary-container)',
                            color: 'var(--on-primary-container)',
                          }}
                        >
                          <KeyRound className="h-3 w-3" />
                          <span>{envVar}</span>
                        </span>
                      ))
                    ) : (
                      <span
                        className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--surface-container-high)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        No API key required
                      </span>
                    )}
                  </div>

                  <a
                    href={preset.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="m3-focus inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-80"
                    style={{ color: 'var(--primary)' }}
                  >
                    <span>Docs</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              {/* Live JSON Preview */}
              <div
                className="mt-5 rounded-2xl p-4 transition-colors duration-200"
                style={{ backgroundColor: 'var(--surface-container-high)' }}
              >
                <div
                  className="mb-2 flex items-center justify-between text-[11px] font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Command Preview ({OS_OPTIONS.find((o) => o.id === os)?.label})</span>
                  </span>
                  <span className="font-mono">JSON</span>
                </div>
                <pre
                  className="m3-scroll overflow-x-auto font-mono text-xs leading-relaxed"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <code>{jsonPreview}</code>
                </pre>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

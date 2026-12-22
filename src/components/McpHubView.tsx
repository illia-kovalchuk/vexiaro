import { useMemo, useState } from 'react';
import { Check, ExternalLink, KeyRound, Plug, Plus, Search, Terminal, X } from 'lucide-react';
import { MCP_CATEGORIES, MCP_PRESETS } from '../data/mcpPresets';
import type { McpCategory, TargetOS } from '../types/config';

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

type CategoryFilter = 'All' | McpCategory;

export function McpHubView({
  os,
  enabledMcpIds,
  onChangeOS,
  onToggleMcp,
  onOpenStudio,
}: McpHubViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      All: MCP_PRESETS.length,
      'Dev & Git': 0,
      'Browser & QA': 0,
      'Data & DB': 0,
      '3D & Design': 0,
      Productivity: 0,
    };
    for (const preset of MCP_PRESETS) {
      counts[preset.category] += 1;
    }
    return counts;
  }, []);

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MCP_PRESETS.filter((preset) => {
      if (activeCategory !== 'All' && preset.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const envMatch = preset.requiresEnv?.some((env) => env.toLowerCase().includes(q)) ?? false;
      return (
        preset.name.toLowerCase().includes(q) ||
        preset.description.toLowerCase().includes(q) ||
        preset.category.toLowerCase().includes(q) ||
        envMatch
      );
    });
  }, [searchQuery, activeCategory]);

  const clearFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + OS Segmented Switcher */}
      <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
            }}
          >
            <Plug className="h-3.5 w-3.5" />
            <span>Model Context Protocol Presets ({MCP_PRESETS.length})</span>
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
            <code className="font-mono text-xs sm:text-sm">mcp_config.json</code> /{' '}
            <code className="font-mono text-xs sm:text-sm">config.toml</code> commands live.
            Windows automatically wraps CLI servers with{' '}
            <code className="font-mono text-xs sm:text-sm">cmd /c</code>.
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

      {/* Search Bar & Category Filter Pills */}
      <div className="mb-6 space-y-3.5">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-secondary)' }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search servers, descriptions, or env keys..."
            aria-label="Search MCP servers"
            className="m3-input w-full rounded-full py-2.5 pr-10 pl-11 text-sm transition-colors duration-200"
            style={{
              backgroundColor: 'var(--surface-container)',
              color: 'var(--text-primary)',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="m3-focus absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--surface-container-high)',
                color: 'var(--text-secondary)',
              }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          role="radiogroup"
          aria-label="Filter MCP servers by category"
          className="flex flex-wrap items-center gap-2"
        >
          {(['All', ...MCP_CATEGORIES] as CategoryFilter[]).map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setActiveCategory(category)}
                className="m3-focus inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200"
                style={
                  isSelected
                    ? {
                        backgroundColor: 'var(--primary-container)',
                        color: 'var(--on-primary-container)',
                      }
                    : {
                        backgroundColor: 'var(--surface-container)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                <span>{category}</span>
                <span
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px]"
                  style={
                    isSelected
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
                  {categoryCounts[category]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State or MCP Cards Grid */}
      {filteredPresets.length === 0 ? (
        <div
          className="rounded-3xl p-10 text-center transition-colors duration-200"
          style={{ backgroundColor: 'var(--surface-container)' }}
        >
          <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            No MCP servers match your filters
          </p>
          <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Try another keyword, env variable name, or switch back to all categories.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="m3-focus mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--primary)',
              color: 'var(--on-primary)',
            }}
          >
            <span>Clear filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredPresets.map((preset) => {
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
                    className="m3-scroll overflow-x-auto pb-1 font-mono text-xs leading-relaxed"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <code>{jsonPreview}</code>
                  </pre>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

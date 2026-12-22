import { Check, FolderTree } from 'lucide-react';
import type { TargetPlatform } from '../../types/config';

interface PlatformSelectorProps {
  platform: TargetPlatform;
  onChange: (platform: TargetPlatform) => void;
}

const PLATFORMS: Array<{
  id: TargetPlatform;
  label: string;
  layoutHint: string;
}> = [
  {
    id: 'antigravity',
    label: 'Antigravity',
    layoutHint: 'GEMINI.md, .agents/agents/*.md, .agents/skills/*/SKILL.md, .agents/mcp_config.json',
  },
  {
    id: 'claude-code',
    label: 'Claude Code',
    layoutHint: 'CLAUDE.md, .claude/agents/*.md, .claude/skills/*/SKILL.md, .mcp.json',
  },
  {
    id: 'cursor',
    label: 'Cursor',
    layoutHint: '.cursor/rules/*.mdc, .cursor/mcp.json',
  },
  {
    id: 'codex',
    label: 'Codex',
    layoutHint: 'AGENTS.md, .codex/skills/*/SKILL.md, .codex/config.toml',
  },
];

export function PlatformSelector({ platform, onChange }: PlatformSelectorProps) {
  const activeMeta = PLATFORMS.find((p) => p.id === platform) ?? PLATFORMS[0];

  return (
    <section
      className="rounded-3xl p-5 sm:p-6 transition-colors duration-200"
      style={{ backgroundColor: 'var(--surface-container)' }}
    >
      <div className="mb-4 flex flex-col gap-1">
        <h2
          className="text-base font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Target IDE / Agent Platform
        </h2>
        <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
          Choose your coding assistant to generate native folders, frontmatter, and MCP paths.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Target platform"
        className="flex flex-wrap gap-2.5"
      >
        {PLATFORMS.map((item) => {
          const isSelected = platform === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(item.id)}
              className="m3-focus inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-200"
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
              {isSelected && <Check className="h-4 w-4" />}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div
        className="mt-4 flex items-start gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs transition-colors duration-200"
        style={{
          backgroundColor: 'var(--surface-container-high)',
          color: 'var(--text-secondary)',
        }}
      >
        <FolderTree
          className="mt-0.5 h-4 w-4 shrink-0"
          style={{ color: 'var(--primary)' }}
        />
        <span className="leading-relaxed">
          <strong style={{ color: 'var(--text-primary)' }}>Export layout:</strong>{' '}
          <span className="font-mono">{activeMeta.layoutHint}</span>
        </span>
      </div>
    </section>
  );
}

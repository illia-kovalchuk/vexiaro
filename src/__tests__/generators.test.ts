import { describe, expect, it } from 'vitest';
import { MCP_PRESETS } from '../data/mcpPresets';
import { DEFAULT_CONFIG } from '../data/templates';
import { generateCliScript } from '../generators/cliScript';
import { applyFileOverrides, generateFiles } from '../generators/index';
import { estimateTokens } from '../generators/utils';
import type { StudioConfig, TargetOS, TargetPlatform } from '../types/config';

describe('Platform Generators', () => {
  const platforms: TargetPlatform[] = [
    'antigravity',
    'claude-code',
    'cursor',
    'codex',
  ];
  const osList: TargetOS[] = ['linux', 'macos', 'windows'];

  it('generates valid files for all 4 platforms across all 3 OSes', () => {
    for (const platform of platforms) {
      for (const os of osList) {
        const cfg: StudioConfig = {
          ...DEFAULT_CONFIG,
          platform,
          os,
          enabledMcpIds: MCP_PRESETS.map((p) => p.id),
        };
        const files = generateFiles(cfg);
        expect(files.length).toBeGreaterThanOrEqual(2);

        for (const f of files.filter((x) => x.language === 'json')) {
          const parsed = JSON.parse(f.content) as {
            mcpServers: Record<string, unknown>;
          };
          expect(Object.keys(parsed.mcpServers)).toHaveLength(16);
        }
      }
    }
  });

  it('emits Antigravity skills under .agents/skills/<slug>/SKILL.md', () => {
    const files = generateFiles({ ...DEFAULT_CONFIG, platform: 'antigravity' });
    expect(
      files.some((f) => f.path === '.agents/skills/pre-commit-check/SKILL.md')
    ).toBe(true);
  });

  it('emits Claude Code skills under .claude/skills/<slug>/SKILL.md without duplicating body in CLAUDE.md', () => {
    const files = generateFiles({ ...DEFAULT_CONFIG, platform: 'claude-code' });
    const skillFile = files.find(
      (f) => f.path === '.claude/skills/pre-commit-check/SKILL.md'
    );
    const claudeMd = files.find((f) => f.path === 'CLAUDE.md');
    expect(skillFile).toBeDefined();
    expect(claudeMd?.content).toContain('.claude/skills/pre-commit-check/SKILL.md');
    expect(claudeMd?.content).not.toContain('Scan staged diffs for accidental secrets');
  });

  it('uses ${env:VAR} syntax in Cursor .cursor/mcp.json', () => {
    const files = generateFiles({
      ...DEFAULT_CONFIG,
      platform: 'cursor',
      enabledMcpIds: ['supabase', 'figma'],
    });
    const mcp = files.find((f) => f.path === '.cursor/mcp.json');
    expect(mcp?.content).toContain('${env:SUPABASE_ACCESS_TOKEN}');
    expect(mcp?.content).toContain('${env:FIGMA_API_KEY}');
  });

  it('uses env_vars array in Codex .codex/config.toml instead of literal ${VAR}', () => {
    const files = generateFiles({
      ...DEFAULT_CONFIG,
      platform: 'codex',
      enabledMcpIds: ['postgres', 'brave-search'],
    });
    const toml = files.find((f) => f.path === '.codex/config.toml');
    expect(toml?.content).toContain('env_vars = ["DATABASE_URI"]');
    expect(toml?.content).toContain('env_vars = ["BRAVE_API_KEY"]');
    expect(toml?.content).not.toContain('${DATABASE_URI}');
  });

  it('estimates Cyrillic text with higher token density than ASCII', () => {
    const ascii = 'a'.repeat(100);
    const cyrillic = 'ї'.repeat(100);
    expect(estimateTokens(cyrillic)).toBeGreaterThan(estimateTokens(ascii) * 2);
  });

  it('applies manual file overrides and recalculates tokens', () => {
    const base = generateFiles(DEFAULT_CONFIG);
    const overridden = applyFileOverrides(base, {
      'GEMINI.md': '# Custom manual edit\n',
    });
    const gemini = overridden.find((f) => f.path === 'GEMINI.md');
    expect(gemini?.isEdited).toBe(true);
    expect(gemini?.content).toBe('# Custom manual edit\n');
    expect(gemini?.tokens).toBe(estimateTokens('# Custom manual edit\n'));
  });

  it('generates Bash and PowerShell CLI scripts', () => {
    const files = generateFiles(DEFAULT_CONFIG);
    const bash = generateCliScript(files, 'bash');
    const ps1 = generateCliScript(files, 'powershell');
    expect(bash).toContain('mkdir -p');
    expect(bash).toContain('GEMINI.md');
    expect(ps1).toContain('New-Item -ItemType Directory');
    expect(ps1).toContain('GEMINI.md');
  });
});

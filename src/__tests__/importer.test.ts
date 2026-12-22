import { describe, expect, it } from 'vitest';
import { MCP_PRESETS } from '../data/mcpPresets';
import { DEFAULT_CONFIG } from '../data/templates';
import { generateFiles } from '../generators';
import { convertConfigsToPlatform } from '../parsers/configConverter';
import { parseImportedConfigs } from '../parsers/configImporter';
import type { TargetPlatform } from '../types/config';

describe('Config Importer & Converter', () => {
  const platforms: TargetPlatform[] = [
    'antigravity',
    'claude-code',
    'cursor',
    'codex',
  ];

  it('round-trips generated files for all 4 platforms', () => {
    for (const platform of platforms) {
      const files = generateFiles({
        ...DEFAULT_CONFIG,
        platform,
        enabledMcpIds: MCP_PRESETS.map((p) => p.id),
      });

      const parsed = parseImportedConfigs(
        files.map((f) => ({ name: f.path, content: f.content }))
      );
      expect(parsed.matchedFiles).toBe(files.length);
      expect(parsed.detectedPlatform).toBe(platform);
      expect(parsed.config.enabledMcpIds).toHaveLength(16);
    }
  });

  it('converts Claude Code files to Codex with conversion report', () => {
    const claudeFiles = generateFiles({
      ...DEFAULT_CONFIG,
      platform: 'claude-code',
      enabledMcpIds: ['github', 'supabase'],
    });

    const report = convertConfigsToPlatform(
      claudeFiles.map((f) => ({ name: f.path, content: f.content })),
      'codex',
      'linux'
    );

    expect(report.sourcePlatform).toBe('claude-code');
    expect(report.targetPlatform).toBe('codex');
    expect(report.warnings).toHaveLength(0);
    expect(report.files.some((f) => f.path === 'AGENTS.md')).toBe(true);
    expect(report.files.some((f) => f.path === '.codex/config.toml')).toBe(true);
    expect(report.adapted.length).toBeGreaterThan(0);
  });
});

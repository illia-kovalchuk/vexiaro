import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../data/templates';
import { generateFiles } from '../generators';
import type { GeneratedFile } from '../types/config';
import { validateGeneratedFiles } from '../validators/configValidator';

describe('Config Validator / Linter', () => {
  it('reports zero errors for freshly generated configs across all platforms', () => {
    for (const platform of [
      'antigravity',
      'claude-code',
      'cursor',
      'codex',
    ] as const) {
      const files = generateFiles({ ...DEFAULT_CONFIG, platform });
      const issues = validateGeneratedFiles(files);
      expect(issues.filter((i) => i.severity === 'error')).toHaveLength(0);
    }
  });

  it('catches invalid JSON, malformed TOML, missing frontmatter, and oversized AGENTS.md', () => {
    const brokenFiles: GeneratedFile[] = [
      {
        path: '.mcp.json',
        language: 'json',
        content: '{ bad json',
        tokens: 5,
      },
      {
        path: '.codex/config.toml',
        language: 'toml',
        content: '[mcp_servers.bad]\nnot_a_valid_line\n',
        tokens: 10,
      },
      {
        path: '.claude/skills/demo/SKILL.md',
        language: 'markdown',
        content: '# Missing frontmatter',
        tokens: 5,
      },
      {
        path: 'AGENTS.md',
        language: 'markdown',
        content: 'x'.repeat(35 * 1024),
        tokens: 9000,
      },
    ];

    const issues = validateGeneratedFiles(brokenFiles);
    expect(issues.some((i) => i.filePath === '.mcp.json' && i.severity === 'error')).toBe(true);
    expect(issues.some((i) => i.filePath === '.codex/config.toml' && i.severity === 'error')).toBe(true);
    expect(issues.some((i) => i.filePath === '.claude/skills/demo/SKILL.md' && i.severity === 'error')).toBe(true);
    expect(issues.some((i) => i.filePath === 'AGENTS.md' && i.severity === 'warning')).toBe(true);
  });
});

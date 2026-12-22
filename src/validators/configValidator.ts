import type { GeneratedFile, ValidationIssue } from '../types/config';

const CODEX_AGENTS_MD_MAX_BYTES = 32 * 1024;
const HIGH_TOTAL_TOKENS_THRESHOLD = 8000;

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

function validateJsonFile(file: GeneratedFile): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  try {
    const parsed: unknown = JSON.parse(file.content);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      issues.push({
        filePath: file.path,
        severity: 'error',
        message: 'Root JSON value must be an object.',
      });
      return issues;
    }
    const obj = parsed as Record<string, unknown>;
    if (
      file.path.endsWith('mcp.json') ||
      file.path.endsWith('mcp_config.json')
    ) {
      if (
        !obj.mcpServers ||
        typeof obj.mcpServers !== 'object' ||
        Array.isArray(obj.mcpServers)
      ) {
        issues.push({
          filePath: file.path,
          severity: 'error',
          message: 'MCP JSON must define a top-level "mcpServers" object.',
        });
      }
    }
  } catch (err) {
    issues.push({
      filePath: file.path,
      severity: 'error',
      message: `Invalid JSON: ${err instanceof Error ? err.message : 'parse error'}`,
    });
  }
  return issues;
}

function validateTomlValue(rawValue: string): boolean {
  const val = rawValue.trim();
  if (!val) return false;
  if (val === 'true' || val === 'false') return true;
  if (/^-?\d+(\.\d+)?$/.test(val)) return true;
  if (val.startsWith('"') && val.endsWith('"')) {
    try {
      JSON.parse(val);
      return true;
    } catch {
      return false;
    }
  }
  if (val.startsWith('[') && val.endsWith(']')) {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed);
    } catch {
      return false;
    }
  }
  return false;
}

function validateTomlFile(file: GeneratedFile): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seenSections = new Set<string>();
  const lines = file.content.replace(/\r\n/g, '\n').split('\n');

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) return;

    if (trimmed.startsWith('[')) {
      if (!/^\[[A-Za-z0-9_."'-]+(\.[A-Za-z0-9_."'-]+)*\]$/.test(trimmed)) {
        issues.push({
          filePath: file.path,
          severity: 'error',
          message: `Line ${lineNum}: malformed TOML table header "${trimmed}".`,
        });
        return;
      }
      if (seenSections.has(trimmed)) {
        issues.push({
          filePath: file.path,
          severity: 'error',
          message: `Line ${lineNum}: duplicate TOML table "${trimmed}".`,
        });
      }
      seenSections.add(trimmed);
      return;
    }

    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) {
      issues.push({
        filePath: file.path,
        severity: 'error',
        message: `Line ${lineNum}: expected key = value assignment.`,
      });
      return;
    }

    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!/^[A-Za-z0-9_-]+$/.test(key) && !(key.startsWith('"') && key.endsWith('"'))) {
      issues.push({
        filePath: file.path,
        severity: 'error',
        message: `Line ${lineNum}: invalid TOML key "${key}".`,
      });
    }
    if (!validateTomlValue(val)) {
      issues.push({
        filePath: file.path,
        severity: 'error',
        message: `Line ${lineNum}: invalid TOML value for "${key}".`,
      });
    }
  });

  return issues;
}

function validateMarkdownFile(file: GeneratedFile): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const normalized = file.content.replace(/\r\n/g, '\n');

  if (!normalized.trim()) {
    issues.push({
      filePath: file.path,
      severity: 'warning',
      message: 'File content is empty.',
    });
    return issues;
  }

  const requiresFrontmatter =
    file.path.endsWith('/SKILL.md') ||
    file.path.includes('/agents/') ||
    file.path.endsWith('.mdc');

  if (requiresFrontmatter) {
    const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
    if (!match) {
      issues.push({
        filePath: file.path,
        severity: 'error',
        message: 'Missing or unclosed YAML frontmatter block (---).',
      });
    } else {
      const fm = match[1];
      if (!file.path.endsWith('.mdc') && !/^name:\s*\S+/m.test(fm)) {
        issues.push({
          filePath: file.path,
          severity: 'warning',
          message: 'Frontmatter is missing a non-empty "name" field.',
        });
      }
      if (!/^description:\s*\S+/m.test(fm)) {
        issues.push({
          filePath: file.path,
          severity: 'warning',
          message: 'Frontmatter is missing a non-empty "description" field.',
        });
      }
    }
  }

  if (file.path === 'AGENTS.md') {
    const bytes = utf8ByteLength(file.content);
    if (bytes > CODEX_AGENTS_MD_MAX_BYTES) {
      issues.push({
        filePath: file.path,
        severity: 'warning',
        message: `AGENTS.md is ${(bytes / 1024).toFixed(1)} KiB (Codex CLI truncates files above 32 KiB).`,
      });
    }
  }

  return issues;
}

export function validateGeneratedFiles(
  files: GeneratedFile[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const file of files) {
    if (file.language === 'json') {
      issues.push(...validateJsonFile(file));
    } else if (file.language === 'toml') {
      issues.push(...validateTomlFile(file));
    } else {
      issues.push(...validateMarkdownFile(file));
    }
  }

  const totalTokens = files.reduce((sum, f) => sum + f.tokens, 0);
  if (totalTokens > HIGH_TOTAL_TOKENS_THRESHOLD) {
    issues.push({
      filePath: 'Context Budget',
      severity: 'warning',
      message: `Total estimated context is ~${totalTokens.toLocaleString()} tokens. Consider trimming verbose instructions.`,
    });
  }

  return issues;
}

import type { GeneratedFile, StudioConfig } from '../types/config';
import { generateAntigravityFiles } from './antigravity';
import { generateClaudeCodeFiles } from './claudeCode';
import { generateCodexFiles } from './codex';
import { generateCursorFiles } from './cursor';
import { estimateTokens } from './utils';

export function generateFiles(config: StudioConfig): GeneratedFile[] {
  switch (config.platform) {
    case 'claude-code':
      return generateClaudeCodeFiles(config);
    case 'cursor':
      return generateCursorFiles(config);
    case 'codex':
      return generateCodexFiles(config);
    case 'antigravity':
    default:
      return generateAntigravityFiles(config);
  }
}

export function applyFileOverrides(
  files: GeneratedFile[],
  overrides: Record<string, string>
): GeneratedFile[] {
  return files.map((file) => {
    const override = overrides[file.path];
    if (override === undefined || override === file.content) {
      return file;
    }
    return {
      ...file,
      content: override,
      tokens: estimateTokens(override),
      isEdited: true,
    };
  });
}

export function getTotalTokens(files: GeneratedFile[]): number {
  return files.reduce((sum, file) => sum + file.tokens, 0);
}

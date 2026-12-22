import type { GeneratedFile, StudioConfig } from '../types/config';
import { generateAntigravityFiles } from './antigravity';
import { generateClaudeCodeFiles } from './claudeCode';
import { generateCodexFiles } from './codex';
import { generateCursorFiles } from './cursor';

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

export function getTotalTokens(files: GeneratedFile[]): number {
  return files.reduce((sum, file) => sum + file.tokens, 0);
}

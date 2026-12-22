import { DEFAULT_CONFIG } from '../data/templates';
import { generateFiles } from '../generators';
import type {
  ConversionReport,
  StudioConfig,
  TargetOS,
  TargetPlatform,
} from '../types/config';
import {
  parseImportedConfigs,
  type ImportedFileInput,
} from './configImporter';

export function convertConfigsToPlatform(
  inputFiles: ImportedFileInput[],
  targetPlatform: TargetPlatform,
  targetOs: TargetOS
): ConversionReport {
  const parsed = parseImportedConfigs(inputFiles);
  const sourcePlatform = parsed.detectedPlatform ?? 'unknown';

  const convertedConfig: StudioConfig = {
    platform: targetPlatform,
    os: targetOs,
    rules: {
      projectName:
        parsed.config.rules?.projectName ?? DEFAULT_CONFIG.rules.projectName,
      techStack: parsed.config.rules?.techStack ?? '',
      systemInstructions: parsed.config.rules?.systemInstructions ?? '',
      constraints: parsed.config.rules?.constraints ?? '',
    },
    subagents: parsed.config.subagents ?? [],
    skills: parsed.config.skills ?? [],
    enabledMcpIds: parsed.config.enabledMcpIds ?? [],
  };

  const preserved: string[] = [];
  const adapted: string[] = [];
  const warnings: string[] = [];

  if (parsed.config.rules) {
    preserved.push('Project rules, tech stack, and constraints');
  }
  if (convertedConfig.subagents.length > 0) {
    preserved.push(
      `${convertedConfig.subagents.length} ${convertedConfig.subagents.length === 1 ? 'subagent' : 'subagents'}`
    );
  }
  if (convertedConfig.skills.length > 0) {
    preserved.push(
      `${convertedConfig.skills.length} ${convertedConfig.skills.length === 1 ? 'skill' : 'skills'}`
    );
  }
  if (convertedConfig.enabledMcpIds.length > 0) {
    preserved.push(
      `${convertedConfig.enabledMcpIds.length} MCP ${convertedConfig.enabledMcpIds.length === 1 ? 'server' : 'servers'}`
    );
  }

  // Platform-specific conversion notes
  if (targetPlatform === 'codex') {
    if (convertedConfig.subagents.length > 0) {
      adapted.push(
        'Subagents merged into AGENTS.md "Roles & Subagents" section (Codex uses a single AGENTS.md).'
      );
    }
    if (convertedConfig.enabledMcpIds.length > 0) {
      adapted.push(
        'MCP servers converted from JSON to .codex/config.toml with env_vars forwarding.'
      );
    }
    if (convertedConfig.skills.length > 0) {
      adapted.push('Skills emitted as .codex/skills/<slug>/SKILL.md.');
    }
  } else if (targetPlatform === 'cursor') {
    if (convertedConfig.subagents.length > 0) {
      adapted.push(
        'Subagents converted to .cursor/rules/agent-<slug>.mdc (alwaysApply: false).'
      );
    }
    if (convertedConfig.skills.length > 0) {
      adapted.push(
        'Skills converted to .cursor/rules/skill-<slug>.mdc with trigger descriptions.'
      );
    }
    if (convertedConfig.enabledMcpIds.length > 0) {
      adapted.push(
        'MCP environment variables adapted to Cursor ${env:VAR} interpolation.'
      );
    }
  } else if (targetPlatform === 'claude-code') {
    if (convertedConfig.skills.length > 0) {
      adapted.push(
        'Skills placed into standalone .claude/skills/<slug>/SKILL.md files.'
      );
    }
    if (convertedConfig.enabledMcpIds.length > 0) {
      adapted.push('MCP configuration emitted to root .mcp.json.');
    }
  } else if (targetPlatform === 'antigravity') {
    if (convertedConfig.skills.length > 0) {
      adapted.push('Skills placed into .agents/skills/<slug>/SKILL.md.');
    }
    if (convertedConfig.enabledMcpIds.length > 0) {
      adapted.push('MCP configuration emitted to .agents/mcp_config.json.');
    }
  }

  if (parsed.matchedFiles === 0) {
    warnings.push(
      'No recognized config files were found. Provide CLAUDE.md, GEMINI.md, AGENTS.md, *.mdc, mcp_config.json, .mcp.json, or config.toml.'
    );
  }

  const files = generateFiles(convertedConfig);

  return {
    sourcePlatform,
    targetPlatform,
    preserved,
    adapted,
    warnings,
    convertedConfig,
    files,
  };
}

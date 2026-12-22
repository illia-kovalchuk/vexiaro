import { getMcpPresetById } from '../data/mcpPresets';
import type {
  McpServerCommand,
  StudioConfig,
  TargetOS,
  TargetPlatform,
} from '../types/config';

export function slugify(input: string, fallback = 'untitled'): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

/**
 * Estimates LLM token count with separate weights for ASCII (~4 chars/token)
 * and non-ASCII / Cyrillic / CJK scripts (~1.6 chars/token).
 */
export function estimateTokens(content: string): number {
  if (!content) return 0;
  let asciiCount = 0;
  let nonAsciiCount = 0;
  for (let i = 0; i < content.length; i += 1) {
    if (content.charCodeAt(i) <= 127) {
      asciiCount += 1;
    } else {
      nonAsciiCount += 1;
    }
  }
  const estimated = asciiCount / 3.9 + nonAsciiCount / 1.6;
  return Math.max(1, Math.ceil(estimated));
}

function adaptEnvValueForPlatform(
  value: string,
  platform: TargetPlatform
): string {
  if (platform === 'cursor') {
    // Cursor uses ${env:VAR_NAME} interpolation
    return value.replace(/\$\{([A-Z0-9_]+)\}/g, '${env:$1}');
  }
  return value;
}

export function buildMcpServersJson(
  enabledMcpIds: string[],
  os: TargetOS,
  platform: TargetPlatform = 'antigravity'
): string {
  const mcpServers: Record<string, McpServerCommand> = {};

  for (const id of enabledMcpIds) {
    const preset = getMcpPresetById(id);
    if (!preset) continue;
    const raw = preset.getConfig(os);
    const adaptedEnv = raw.env
      ? Object.fromEntries(
          Object.entries(raw.env).map(([k, v]) => [
            k,
            adaptEnvValueForPlatform(v, platform),
          ])
        )
      : undefined;

    mcpServers[preset.id] = adaptedEnv ? { ...raw, env: adaptedEnv } : raw;
  }

  return JSON.stringify({ mcpServers }, null, 2) + '\n';
}

export function yamlQuote(value: string): string {
  const normalized = value.replace(/\r?\n/g, ' ').trim();
  if (/[:#[\]{}&*!|>'"%@`]/.test(normalized) || normalized === '') {
    return `"${normalized.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  return normalized;
}

export function formatSubagentAssignments(
  subagentId: string,
  config: StudioConfig
): string[] {
  const assignedSkills = config.skills
    .filter((skill) => (config.skillLinks?.[skill.id] ?? []).includes(subagentId))
    .map((skill) => `\`${slugify(skill.name, 'skill')}\``);

  const assignedMcps = config.enabledMcpIds
    .filter((mcpId) => (config.mcpLinks?.[mcpId] ?? []).includes(subagentId))
    .map((mcpId) => `\`${mcpId}\``);

  const lines: string[] = [];
  if (assignedSkills.length > 0) {
    lines.push('', `**Assigned Skills:** ${assignedSkills.join(', ')}`);
  }
  if (assignedMcps.length > 0) {
    lines.push('', `**Assigned MCP Tools:** ${assignedMcps.join(', ')}`);
  }
  return lines;
}

import { getMcpPresetById } from '../data/mcpPresets';
import type { McpServerCommand, StudioConfig, TargetOS } from '../types/config';

export function slugify(input: string, fallback = 'untitled'): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

export function estimateTokens(content: string): number {
  if (!content) return 0;
  // ~4 chars per token approximation, slightly refined for markdown/json punctuation
  return Math.max(1, Math.ceil(content.length / 3.8));
}

export function buildMcpServersJson(
  enabledMcpIds: string[],
  os: TargetOS
): string {
  const mcpServers: Record<string, McpServerCommand> = {};

  for (const id of enabledMcpIds) {
    const preset = getMcpPresetById(id);
    if (!preset) continue;
    mcpServers[preset.id] = preset.getConfig(os);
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

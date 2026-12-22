import type { GeneratedFile, StudioConfig } from '../types/config';
import {
  buildMcpServersJson,
  estimateTokens,
  formatSubagentAssignments,
  slugify,
  yamlQuote,
} from './utils';

export function generateCursorFiles(config: StudioConfig): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  // 1. Core project rule: .cursor/rules/<project>.mdc
  const projectSlug = slugify(config.rules.projectName, 'project-rules');
  const coreRule = [
    '---',
    `description: ${yamlQuote(`Core rules and constraints for ${config.rules.projectName.trim() || 'this project'}`)}`,
    'globs: "**/*"',
    'alwaysApply: true',
    '---',
    '',
    `# ${config.rules.projectName.trim() || 'Project'} Rules`,
    '',
    '## Tech Stack',
    config.rules.techStack.trim() || '_Not specified._',
    '',
    '## Instructions',
    config.rules.systemInstructions.trim() || '_No system instructions defined._',
    '',
    '## Constraints',
    config.rules.constraints.trim() || '_No constraints defined._',
    '',
  ].join('\n');

  files.push({
    path: `.cursor/rules/${projectSlug}.mdc`,
    language: 'markdown',
    content: coreRule,
    tokens: estimateTokens(coreRule),
  });

  // 2. Subagent rules: .cursor/rules/agent-<name>.mdc
  for (const agent of config.subagents) {
    const slug = slugify(agent.name, 'agent');
    const content = [
      '---',
      `description: ${yamlQuote(agent.description || agent.role || 'Specialized role rule')}`,
      'alwaysApply: false',
      '---',
      '',
      `# Role: ${agent.role.trim() || agent.name.trim()}`,
      ...(agent.model.trim() ? [`> Preferred model: \`${agent.model.trim()}\``] : []),
      '',
      agent.instructions.trim() || 'Follow core project rules.',
      ...formatSubagentAssignments(agent.id, config),
      '',
    ].join('\n');

    files.push({
      path: `.cursor/rules/agent-${slug}.mdc`,
      language: 'markdown',
      content,
      tokens: estimateTokens(content),
    });
  }

  // 3. Skill rules: .cursor/rules/skill-<name>.mdc
  for (const skill of config.skills) {
    const slug = slugify(skill.name, 'skill');
    const content = [
      '---',
      `description: ${yamlQuote(skill.triggerWhen || `Skill: ${skill.name}`)}`,
      'alwaysApply: false',
      '---',
      '',
      `# Skill: ${skill.name.trim() || slug}`,
      '',
      '## Trigger Condition',
      skill.triggerWhen.trim() || 'Apply when requested.',
      '',
      '## Steps',
      skill.instructions.trim() || 'Follow standard workflow.',
      '',
    ].join('\n');

    files.push({
      path: `.cursor/rules/skill-${slug}.mdc`,
      language: 'markdown',
      content,
      tokens: estimateTokens(content),
    });
  }

  // 4. .cursor/mcp.json (uses ${env:VAR} interpolation for Cursor)
  const mcpContent = buildMcpServersJson(
    config.enabledMcpIds,
    config.os,
    'cursor'
  );
  files.push({
    path: '.cursor/mcp.json',
    language: 'json',
    content: mcpContent,
    tokens: estimateTokens(mcpContent),
  });

  return files;
}

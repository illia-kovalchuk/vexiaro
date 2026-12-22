import type { GeneratedFile, StudioConfig } from '../types/config';
import {
  buildMcpServersJson,
  estimateTokens,
  formatSubagentAssignments,
  slugify,
  yamlQuote,
} from './utils';

export function generateClaudeCodeFiles(config: StudioConfig): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  // 1. CLAUDE.md (project rules + concise references to skills without duplicating skill bodies)
  const claudeSections: string[] = [
    `# ${config.rules.projectName.trim() || 'vexiaro-app'}`,
    '',
    '## Tech Stack',
    config.rules.techStack.trim() || '_Not specified._',
    '',
    '## Coding Guidelines & System Instructions',
    config.rules.systemInstructions.trim() || '_No system instructions defined._',
    '',
    '## Constraints',
    config.rules.constraints.trim() || '_No constraints defined._',
  ];

  if (config.subagents.length > 0) {
    claudeSections.push(
      '',
      '## Subagents',
      ...config.subagents.map((agent) => {
        const slug = slugify(agent.name, 'agent');
        return `- \`${slug}\` (\`.claude/agents/${slug}.md\`): ${agent.description || agent.role || 'Specialized subagent'}`;
      })
    );
  }

  if (config.skills.length > 0) {
    claudeSections.push(
      '',
      '## Skills',
      ...config.skills.map((skill) => {
        const slug = slugify(skill.name, 'skill');
        return `- \`${slug}\` (\`.claude/skills/${slug}/SKILL.md\`): ${skill.triggerWhen || 'Invoke when relevant.'}`;
      })
    );
  }

  const claudeContent = claudeSections.join('\n') + '\n';
  files.push({
    path: 'CLAUDE.md',
    language: 'markdown',
    content: claudeContent,
    tokens: estimateTokens(claudeContent),
  });

  // 2. .claude/agents/<name>.md
  for (const agent of config.subagents) {
    const slug = slugify(agent.name, 'agent');
    const content = [
      '---',
      `name: ${slug}`,
      `description: ${yamlQuote(agent.description || agent.role || 'Specialized Claude subagent')}`,
      ...(agent.model.trim() ? [`model: ${agent.model.trim()}`] : []),
      '---',
      '',
      `You are the **${agent.role.trim() || agent.name.trim() || 'Specialist'}** for ${config.rules.projectName.trim() || 'this project'}.`,
      '',
      agent.instructions.trim() || 'Follow the rules defined in CLAUDE.md.',
      ...formatSubagentAssignments(agent.id, config),
      '',
    ].join('\n');

    files.push({
      path: `.claude/agents/${slug}.md`,
      language: 'markdown',
      content,
      tokens: estimateTokens(content),
    });
  }

  // 3. .claude/skills/<skill-slug>/SKILL.md
  for (const skill of config.skills) {
    const slug = slugify(skill.name, 'skill');
    const content = [
      '---',
      `name: ${slug}`,
      `description: ${yamlQuote(skill.triggerWhen || `Skill workflow for ${slug}`)}`,
      '---',
      '',
      `# ${skill.name.trim() || slug}`,
      '',
      '## When to Apply',
      skill.triggerWhen.trim() || 'Apply whenever this workflow is requested.',
      '',
      '## Instructions',
      skill.instructions.trim() || 'Follow step-by-step verification.',
      '',
    ].join('\n');

    files.push({
      path: `.claude/skills/${slug}/SKILL.md`,
      language: 'markdown',
      content,
      tokens: estimateTokens(content),
    });
  }

  // 4. .mcp.json
  const mcpContent = buildMcpServersJson(config.enabledMcpIds, config.os);
  files.push({
    path: '.mcp.json',
    language: 'json',
    content: mcpContent,
    tokens: estimateTokens(mcpContent),
  });

  return files;
}

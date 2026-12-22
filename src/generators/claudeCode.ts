import type { GeneratedFile, StudioConfig } from '../types/config';
import {
  buildMcpServersJson,
  estimateTokens,
  slugify,
  yamlQuote,
} from './utils';

export function generateClaudeCodeFiles(config: StudioConfig): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  // 1. CLAUDE.md
  const claudeSections: string[] = [
    `# ${config.rules.projectName.trim() || 'Project'}`,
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

  if (config.skills.length > 0) {
    claudeSections.push('', '## Reusable Workflows & Skills');
    for (const skill of config.skills) {
      claudeSections.push(
        '',
        `### ${skill.name.trim() || 'Skill'}`,
        `**When to use:** ${skill.triggerWhen.trim() || 'When relevant.'}`,
        '',
        skill.instructions.trim() || '_No instructions defined._'
      );
    }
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
      '',
    ].join('\n');

    files.push({
      path: `.claude/agents/${slug}.md`,
      language: 'markdown',
      content,
      tokens: estimateTokens(content),
    });
  }

  // 3. .mcp.json
  const mcpContent = buildMcpServersJson(config.enabledMcpIds, config.os);
  files.push({
    path: '.mcp.json',
    language: 'json',
    content: mcpContent,
    tokens: estimateTokens(mcpContent),
  });

  return files;
}

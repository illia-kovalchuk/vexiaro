import type { GeneratedFile, StudioConfig } from '../types/config';
import {
  buildMcpServersJson,
  estimateTokens,
  formatSubagentAssignments,
  slugify,
  yamlQuote,
} from './utils';

export function generateAntigravityFiles(config: StudioConfig): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  // 1. GEMINI.md
  const geminiSections: string[] = [
    `# ${config.rules.projectName.trim() || 'Project'} — Agent Rules`,
    '',
    '## Tech Stack',
    config.rules.techStack.trim() || '_Not specified._',
    '',
    '## System Instructions',
    config.rules.systemInstructions.trim() || '_No system instructions defined._',
    '',
    '## Constraints & Safety Rails',
    config.rules.constraints.trim() || '_No constraints defined._',
  ];

  if (config.subagents.length > 0) {
    geminiSections.push(
      '',
      '## Subagents',
      ...config.subagents.map(
        (agent) =>
          `- \`@${slugify(agent.name, 'agent')}\` (${agent.role || 'Specialist'}): ${agent.description || 'Custom subagent'}`
      )
    );
  }

  if (config.skills.length > 0) {
    geminiSections.push(
      '',
      '## Available Skills',
      ...config.skills.map((skill) => {
        const slug = slugify(skill.name, 'skill');
        return `- \`${slug}\` (\`.agents/skills/${slug}/SKILL.md\`): ${skill.triggerWhen || 'Invoke when relevant.'}`;
      })
    );
  }

  const geminiContent = geminiSections.join('\n') + '\n';
  files.push({
    path: 'GEMINI.md',
    language: 'markdown',
    content: geminiContent,
    tokens: estimateTokens(geminiContent),
  });

  // 2. .agents/agents/<name>.md
  for (const agent of config.subagents) {
    const slug = slugify(agent.name, 'agent');
    const content = [
      '---',
      `name: ${slug}`,
      `description: ${yamlQuote(agent.description || agent.role || 'Specialized subagent')}`,
      `subagent: ${agent.isSubagent ? 'true' : 'false'}`,
      ...(agent.model.trim() ? [`model: ${agent.model.trim()}`] : []),
      '---',
      '',
      `# ${agent.role.trim() || agent.name.trim() || 'Subagent'}`,
      '',
      agent.instructions.trim() || 'Follow the project rules in GEMINI.md.',
      ...formatSubagentAssignments(agent.id, config),
      '',
    ].join('\n');

    files.push({
      path: `.agents/agents/${slug}.md`,
      language: 'markdown',
      content,
      tokens: estimateTokens(content),
    });
  }

  // 3. .agents/skills/<slug>/SKILL.md
  for (const skill of config.skills) {
    const slug = slugify(skill.name, 'skill');
    const content = [
      '---',
      `name: ${slug}`,
      `description: ${yamlQuote(skill.triggerWhen || 'Use this skill when applicable.')}`,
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
      path: `.agents/skills/${slug}/SKILL.md`,
      language: 'markdown',
      content,
      tokens: estimateTokens(content),
    });
  }

  // 4. .agents/mcp_config.json
  const mcpContent = buildMcpServersJson(config.enabledMcpIds, config.os);
  files.push({
    path: '.agents/mcp_config.json',
    language: 'json',
    content: mcpContent,
    tokens: estimateTokens(mcpContent),
  });

  return files;
}

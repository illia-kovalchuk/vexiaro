import { MCP_PRESETS } from '../data/mcpPresets';
import type {
  ImportResult,
  ProjectRules,
  SkillConfig,
  StudioConfig,
  SubagentConfig,
  TargetOS,
  TargetPlatform,
} from '../types/config';

export interface ImportedFileInput {
  name: string;
  content: string;
}

interface ParsedFrontmatter {
  meta: Record<string, string>;
  body: string;
}

function makeId(prefix: string, seed: string, index: number): string {
  const slug = seed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${prefix}-${slug || 'item'}-${Date.now().toString(36)}-${index}`;
}

function parseFrontmatter(content: string): ParsedFrontmatter {
  const normalized = content.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: normalized.trim() };
  }

  const meta: Record<string, string> = {};
  for (const line of match[1].split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;
    const key = line.slice(0, colonIdx).trim();
    const rawVal = line.slice(colonIdx + 1).trim();
    const unquoted = rawVal.replace(/^["'](.*)["']$/, '$1');
    meta[key] = unquoted;
  }

  return { meta, body: match[2].trim() };
}

function extractMarkdownSections(body: string): {
  title: string;
  sections: Map<string, string>;
} {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  let title = '';
  const sections = new Map<string, string>();
  let currentHeading = '';
  let buffer: string[] = [];

  const flush = () => {
    if (currentHeading) {
      sections.set(currentHeading.toLowerCase(), buffer.join('\n').trim());
    }
    buffer = [];
  };

  for (const line of lines) {
    const h1 = line.match(/^#\s+(.+)$/);
    if (h1 && !title) {
      title = h1[1].trim();
      continue;
    }
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      flush();
      currentHeading = h2[1].trim();
      continue;
    }
    if (currentHeading) {
      buffer.push(line);
    } else if (line.trim()) {
      buffer.push(line);
    }
  }
  flush();

  if (sections.size === 0 && buffer.length > 0) {
    sections.set('instructions', buffer.join('\n').trim());
  }

  return { title, sections };
}

function findSection(
  sections: Map<string, string>,
  keywords: string[]
): string | undefined {
  for (const [heading, text] of sections.entries()) {
    if (keywords.some((kw) => heading.includes(kw))) {
      return text;
    }
  }
  return undefined;
}

function matchMcpPresetId(serverKey: string, commandText: string): string | null {
  const haystack = `${serverKey} ${commandText}`.toLowerCase();
  const direct = MCP_PRESETS.find((p) => p.id === serverKey.toLowerCase());
  if (direct) return direct.id;

  const aliases: Array<[string, RegExp]> = [
    ['blender', /blender/],
    ['context7', /context7/],
    ['github', /github/],
    ['vercel', /vercel/],
    ['filesystem', /filesystem/],
    ['playwright', /playwright/],
    ['postgres', /postgres|pg-/],
    ['sqlite', /sqlite/],
    ['supabase', /supabase/],
    ['fetch', /mcp-server-fetch|\bfetch\b/],
    ['memory', /server-memory|\bmemory\b/],
    ['sequential-thinking', /sequential[-_\s]?thinking/],
    ['docker', /docker/],
    ['figma', /figma/],
    ['linear', /linear/],
    ['brave-search', /brave[-_\s]?search|\bbrave\b/],
  ];

  for (const [id, pattern] of aliases) {
    if (pattern.test(haystack)) {
      return id;
    }
  }
  return null;
}

function parseMcpJson(content: string): {
  mcpIds: string[];
  detectedOs?: TargetOS;
} {
  const mcpIds = new Set<string>();
  let detectedOs: TargetOS | undefined;

  try {
    const parsed = JSON.parse(content) as Record<string, unknown>;
    const serversObj =
      (parsed.mcpServers as Record<string, unknown> | undefined) ??
      (parsed.servers as Record<string, unknown> | undefined) ??
      parsed;

    if (serversObj && typeof serversObj === 'object') {
      for (const [key, val] of Object.entries(serversObj)) {
        if (!val || typeof val !== 'object') continue;
        const entry = val as { command?: unknown; args?: unknown };
        const cmd = typeof entry.command === 'string' ? entry.command : '';
        const args = Array.isArray(entry.args)
          ? entry.args.filter((a): a is string => typeof a === 'string')
          : [];
        const combined = `${cmd} ${args.join(' ')}`;

        if (cmd.toLowerCase() === 'cmd' || combined.includes('C:\\')) {
          detectedOs = 'windows';
        } else if (combined.includes('/Users/')) {
          detectedOs = 'macos';
        } else if (combined.includes('/home/')) {
          detectedOs = 'linux';
        }

        const matched = matchMcpPresetId(key, combined);
        if (matched) mcpIds.add(matched);
      }
    }
  } catch {
    // Ignore malformed JSON
  }

  return { mcpIds: Array.from(mcpIds), detectedOs };
}

function parseCodexToml(content: string): {
  mcpIds: string[];
  detectedOs?: TargetOS;
} {
  const mcpIds = new Set<string>();
  let detectedOs: TargetOS | undefined;
  let currentServer: string | null = null;
  let currentBuffer = '';

  const flushServer = () => {
    if (!currentServer) return;
    if (
      /command\s*=\s*"cmd"/i.test(currentBuffer) ||
      currentBuffer.includes('C:\\\\')
    ) {
      detectedOs = 'windows';
    } else if (currentBuffer.includes('/Users/')) {
      detectedOs = 'macos';
    } else if (currentBuffer.includes('/home/')) {
      detectedOs = 'linux';
    }
    const matched = matchMcpPresetId(currentServer, currentBuffer);
    if (matched) mcpIds.add(matched);
  };

  for (const rawLine of content.replace(/\r\n/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const sectionMatch = line.match(
      /^\[mcp_servers\.([A-Za-z0-9_-]+|"[^"]+")(?:\.env)?\]$/
    );
    if (sectionMatch) {
      const serverName = sectionMatch[1].replace(/^"|"$/g, '');
      if (!line.endsWith('.env]')) {
        flushServer();
        currentServer = serverName;
        currentBuffer = '';
      }
      continue;
    }

    if (line.startsWith('[')) {
      flushServer();
      currentServer = null;
      currentBuffer = '';
      continue;
    }

    if (currentServer) {
      currentBuffer += ' ' + line;
    }
  }
  flushServer();

  return { mcpIds: Array.from(mcpIds), detectedOs };
}

function cleanProjectTitle(rawTitle: string): string {
  return rawTitle
    .replace(/\s*[—–-]\s*(Agent Rules|AGENTS\.md|Rules)$/i, '')
    .replace(/\s+Rules$/i, '')
    .trim();
}

export function parseImportedConfigs(files: ImportedFileInput[]): ImportResult {
  const summary: string[] = [];
  let matchedFiles = 0;
  let detectedPlatform: TargetPlatform | undefined;
  let detectedOs: TargetOS | undefined;

  const rulesPatch: Partial<ProjectRules> = {};
  const importedSubagents: SubagentConfig[] = [];
  const importedSkills: SkillConfig[] = [];
  const importedMcpIds = new Set<string>();

  files.forEach((file, index) => {
    const normalizedPath = file.name.replace(/\\/g, '/');
    const lowerPath = normalizedPath.toLowerCase();
    const baseName = lowerPath.split('/').pop() || lowerPath;
    const content = file.content.trim();
    if (!content) return;

    // 1. JSON MCP configs
    if (
      baseName === 'mcp_config.json' ||
      baseName === '.mcp.json' ||
      baseName === 'mcp.json' ||
      (baseName.endsWith('.json') && content.includes('mcpServers'))
    ) {
      const { mcpIds, detectedOs: os } = parseMcpJson(content);
      if (os) detectedOs = os;
      for (const id of mcpIds) importedMcpIds.add(id);
      if (baseName === 'mcp_config.json') detectedPlatform ??= 'antigravity';
      if (baseName === '.mcp.json') detectedPlatform ??= 'claude-code';
      if (lowerPath.includes('.cursor/')) detectedPlatform ??= 'cursor';
      matchedFiles += 1;
      summary.push(
        `Parsed ${file.name} (${mcpIds.length} MCP ${mcpIds.length === 1 ? 'server' : 'servers'})`
      );
      return;
    }

    // 2. Codex TOML config
    if (baseName === 'config.toml' || baseName.endsWith('.toml')) {
      const { mcpIds, detectedOs: os } = parseCodexToml(content);
      if (os) detectedOs = os;
      for (const id of mcpIds) importedMcpIds.add(id);
      detectedPlatform ??= 'codex';
      matchedFiles += 1;
      summary.push(
        `Parsed ${file.name} (${mcpIds.length} Codex MCP ${mcpIds.length === 1 ? 'server' : 'servers'})`
      );
      return;
    }

    // 3. Main rule files: GEMINI.md, CLAUDE.md, AGENTS.md, .cursorrules
    if (
      baseName === 'gemini.md' ||
      baseName === 'claude.md' ||
      baseName === 'agents.md' ||
      baseName === '.cursorrules'
    ) {
      if (baseName === 'gemini.md') detectedPlatform = 'antigravity';
      if (baseName === 'claude.md') detectedPlatform = 'claude-code';
      if (baseName === 'agents.md') detectedPlatform = 'codex';
      if (baseName === '.cursorrules') detectedPlatform = 'cursor';

      const { title, sections } = extractMarkdownSections(content);
      if (title) {
        const cleaned = cleanProjectTitle(title);
        if (cleaned) rulesPatch.projectName = cleaned;
      }

      const techStack = findSection(sections, ['tech stack', 'stack']);
      if (techStack && !techStack.startsWith('_Not specified')) {
        rulesPatch.techStack = techStack;
      }

      const instructions = findSection(sections, [
        'system instructions',
        'coding guidelines',
        'core instructions',
        'instructions',
      ]);
      if (instructions) {
        rulesPatch.systemInstructions = instructions;
      } else if (sections.size === 0) {
        rulesPatch.systemInstructions = content;
      }

      const constraints = findSection(sections, [
        'constraints',
        'guardrails',
        'safety',
        'rules',
      ]);
      if (constraints) {
        rulesPatch.constraints = constraints;
      }

      matchedFiles += 1;
      summary.push(`Imported project rules from ${file.name}`);
      return;
    }

    // 4. Cursor .mdc rules
    if (baseName.endsWith('.mdc')) {
      detectedPlatform ??= 'cursor';
      const { meta, body } = parseFrontmatter(content);
      const stem = baseName.replace(/\.mdc$/, '');

      if (meta.alwaysApply === 'true') {
        const { title, sections } = extractMarkdownSections(body);
        if (title) {
          rulesPatch.projectName = cleanProjectTitle(title) || stem;
        }
        const stack = findSection(sections, ['tech stack', 'stack']);
        if (stack) rulesPatch.techStack = stack;
        const instr = findSection(sections, ['instructions', 'guidelines']);
        if (instr) rulesPatch.systemInstructions = instr;
        else if (body) rulesPatch.systemInstructions = body;
        const cons = findSection(sections, ['constraints', 'guardrails']);
        if (cons) rulesPatch.constraints = cons;
        matchedFiles += 1;
        summary.push(`Imported core Cursor rule from ${file.name}`);
        return;
      }

      if (stem.startsWith('agent-')) {
        const name = stem.replace(/^agent-/, '');
        importedSubagents.push({
          id: makeId('sub', name, index),
          name,
          role: name,
          description: meta.description || `Imported from ${file.name}`,
          model: '',
          instructions: body,
          isSubagent: true,
        });
        matchedFiles += 1;
        summary.push(`Imported subagent "${name}" from ${file.name}`);
        return;
      }

      const skillName = stem.replace(/^skill-/, '');
      importedSkills.push({
        id: makeId('skill', skillName, index),
        name: skillName,
        triggerWhen: meta.description || `Apply when working with ${skillName}`,
        instructions: body,
      });
      matchedFiles += 1;
      summary.push(`Imported skill "${skillName}" from ${file.name}`);
      return;
    }

    // 5. Skill or Subagent Markdown files
    if (baseName.endsWith('.md')) {
      const { meta, body } = parseFrontmatter(content);
      const isSkill =
        baseName === 'skill.md' ||
        lowerPath.includes('/skills/') ||
        lowerPath.startsWith('skills/');
      const isAgent =
        lowerPath.includes('/agents/') ||
        lowerPath.startsWith('agents/') ||
        meta.subagent === 'true' ||
        Boolean(meta.model);

      if (isSkill) {
        const parentSegment =
          normalizedPath.split('/').slice(-2, -1)[0] ||
          baseName.replace(/\.md$/, '');
        const skillName = meta.name || parentSegment || 'imported-skill';
        const { sections } = extractMarkdownSections(body);
        const triggerWhen =
          meta.description ||
          findSection(sections, ['when to apply', 'trigger']) ||
          'Apply when relevant.';
        const instructions =
          findSection(sections, ['instructions', 'steps']) || body;

        importedSkills.push({
          id: makeId('skill', skillName, index),
          name: skillName,
          triggerWhen,
          instructions,
        });
        matchedFiles += 1;
        summary.push(`Imported skill "${skillName}" from ${file.name}`);
        return;
      }

      if (isAgent) {
        const agentName =
          meta.name || baseName.replace(/\.md$/, '') || 'imported-agent';
        importedSubagents.push({
          id: makeId('sub', agentName, index),
          name: agentName,
          role: agentName,
          description: meta.description || `Imported from ${file.name}`,
          model: meta.model || '',
          instructions: body,
          isSubagent: meta.subagent !== 'false',
        });
        matchedFiles += 1;
        summary.push(`Imported subagent "${agentName}" from ${file.name}`);
      }
    }
  });

  const config: Partial<StudioConfig> = {};
  if (detectedPlatform) config.platform = detectedPlatform;
  if (detectedOs) config.os = detectedOs;
  if (Object.keys(rulesPatch).length > 0) {
    config.rules = rulesPatch as ProjectRules;
  }
  if (importedSubagents.length > 0) config.subagents = importedSubagents;
  if (importedSkills.length > 0) config.skills = importedSkills;
  if (importedMcpIds.size > 0) {
    config.enabledMcpIds = Array.from(importedMcpIds);
  }

  return {
    config,
    detectedPlatform,
    matchedFiles,
    summary,
  };
}

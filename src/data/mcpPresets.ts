import type { McpCategory, McpServerPreset, TargetOS } from '../types/config';

export const MCP_CATEGORIES: readonly McpCategory[] = [
  'Dev & Git',
  'Browser & QA',
  'Data & DB',
  '3D & Design',
  'Productivity',
] as const;

function npxCommand(
  os: TargetOS,
  pkgArgs: string[]
): { command: string; args: string[] } {
  if (os === 'windows') {
    return {
      command: 'cmd',
      args: ['/c', 'npx', '-y', ...pkgArgs],
    };
  }
  return {
    command: 'npx',
    args: ['-y', ...pkgArgs],
  };
}

function uvxCommand(
  os: TargetOS,
  pkgArgs: string[]
): { command: string; args: string[] } {
  if (os === 'windows') {
    return {
      command: 'cmd',
      args: ['/c', 'uvx', ...pkgArgs],
    };
  }
  return {
    command: 'uvx',
    args: pkgArgs,
  };
}

function defaultWorkspacePath(os: TargetOS): string {
  switch (os) {
    case 'windows':
      return 'C:\\Users\\your-user\\projects';
    case 'macos':
      return '/Users/your-user/projects';
    case 'linux':
    default:
      return '/home/your-user/projects';
  }
}

function defaultSqlitePath(os: TargetOS): string {
  switch (os) {
    case 'windows':
      return 'C:\\Users\\your-user\\projects\\data\\app.db';
    case 'macos':
      return '/Users/your-user/projects/data/app.db';
    case 'linux':
    default:
      return '/home/your-user/projects/data/app.db';
  }
}

export const MCP_PRESETS: McpServerPreset[] = [
  {
    id: 'blender',
    name: 'Blender',
    description:
      'Connect AI agents directly to Blender via socket bridge for 3D modeling, scene inspection, and Python scripting.',
    category: '3D & Design',
    docsUrl: 'https://github.com/ahujasid/blender-mcp',
    getConfig: (os) => uvxCommand(os, ['blender-mcp']),
  },
  {
    id: 'context7',
    name: 'Context7',
    description:
      'Fetch up-to-date, version-specific library documentation and code examples directly into the agent context.',
    category: 'Dev & Git',
    docsUrl: 'https://github.com/upstash/context7',
    getConfig: (os) => npxCommand(os, ['@upstash/context7-mcp@latest']),
  },
  {
    id: 'github',
    name: 'GitHub',
    description:
      'Official hosted GitHub MCP server via OAuth for repositories, pull requests, issues, and Actions workflows.',
    category: 'Dev & Git',
    docsUrl: 'https://github.com/github/github-mcp-server',
    getConfig: (os) =>
      npxCommand(os, ['mcp-remote', 'https://api.githubcopilot.com/mcp/']),
  },
  {
    id: 'vercel',
    name: 'Vercel',
    description:
      'Official Vercel remote MCP server (browser OAuth) for deployments, domains, build logs, and project settings.',
    category: 'Dev & Git',
    docsUrl: 'https://vercel.com/docs/mcp/vercel-mcp',
    getConfig: (os) => npxCommand(os, ['mcp-remote', 'https://mcp.vercel.com']),
  },
  {
    id: 'filesystem',
    name: 'Filesystem',
    description:
      'Controlled read/write access to allowed local project directories with explicit path sandboxing.',
    category: 'Dev & Git',
    docsUrl: 'https://github.com/modelcontextprotocol/servers',
    getConfig: (os) =>
      npxCommand(os, [
        '@modelcontextprotocol/server-filesystem',
        defaultWorkspacePath(os),
      ]),
  },
  {
    id: 'playwright',
    name: 'Playwright',
    description:
      'Automate real Chromium/WebKit/Firefox browsers via accessibility snapshots for E2E testing and UI verification.',
    category: 'Browser & QA',
    docsUrl: 'https://github.com/microsoft/playwright-mcp',
    getConfig: (os) => npxCommand(os, ['@playwright/mcp@latest']),
  },
  {
    id: 'postgres',
    name: 'PostgreSQL',
    description:
      'Schema inspection, query tuning, and safe SQL execution via postgres-mcp using DATABASE_URI.',
    category: 'Data & DB',
    docsUrl: 'https://github.com/crystaldba/postgres-mcp',
    requiresEnv: ['DATABASE_URI'],
    getConfig: (os) => ({
      ...uvxCommand(os, ['postgres-mcp', '--access-mode=restricted']),
      env: {
        DATABASE_URI: '${DATABASE_URI}',
      },
    }),
  },
  {
    id: 'sqlite',
    name: 'SQLite',
    description:
      'Query local SQLite databases, inspect tables, and run lightweight analytics without external DB setup.',
    category: 'Data & DB',
    docsUrl: 'https://github.com/modelcontextprotocol/servers',
    getConfig: (os) =>
      uvxCommand(os, ['mcp-server-sqlite', '--db-path', defaultSqlitePath(os)]),
  },
  {
    id: 'supabase',
    name: 'Supabase',
    description:
      'Manage Supabase projects, Postgres migrations, Edge Functions, and project logs directly from your agent.',
    category: 'Data & DB',
    docsUrl: 'https://github.com/supabase-community/supabase-mcp',
    requiresEnv: ['SUPABASE_ACCESS_TOKEN'],
    getConfig: (os) => ({
      ...npxCommand(os, ['@supabase/mcp-server-supabase@latest']),
      env: {
        SUPABASE_ACCESS_TOKEN: '${SUPABASE_ACCESS_TOKEN}',
      },
    }),
  },
  {
    id: 'fetch',
    name: 'Fetch',
    description:
      'Retrieve web pages and convert HTML documentation into clean Markdown ready for LLM consumption.',
    category: 'Browser & QA',
    docsUrl: 'https://github.com/modelcontextprotocol/servers',
    getConfig: (os) => uvxCommand(os, ['mcp-server-fetch']),
  },
  {
    id: 'memory',
    name: 'Memory',
    description:
      'Persistent knowledge-graph memory store so agents remember project decisions and preferences across sessions.',
    category: 'Productivity',
    docsUrl: 'https://github.com/modelcontextprotocol/servers',
    getConfig: (os) => npxCommand(os, ['@modelcontextprotocol/server-memory']),
  },
  {
    id: 'sequential-thinking',
    name: 'Sequential Thinking',
    description:
      'Structured multi-step reasoning tool for breaking down complex architecture refactors and debugging plans.',
    category: 'Productivity',
    docsUrl: 'https://github.com/modelcontextprotocol/servers',
    getConfig: (os) =>
      npxCommand(os, ['@modelcontextprotocol/server-sequential-thinking']),
  },
  {
    id: 'docker',
    name: 'Docker',
    description:
      'Inspect containers, compose stacks, images, and logs locally to diagnose build and runtime issues.',
    category: 'Dev & Git',
    docsUrl: 'https://github.com/ckreiling/mcp-server-docker',
    getConfig: (os) => uvxCommand(os, ['mcp-server-docker']),
  },
  {
    id: 'figma',
    name: 'Figma',
    description:
      'Extract layout specs, design tokens, component hierarchy, and assets from Figma frames into production code.',
    category: '3D & Design',
    docsUrl: 'https://github.com/GLips/Figma-Context-MCP',
    requiresEnv: ['FIGMA_API_KEY'],
    getConfig: (os) => ({
      ...npxCommand(os, ['figma-developer-mcp', '--stdio']),
      env: {
        FIGMA_API_KEY: '${FIGMA_API_KEY}',
      },
    }),
  },
  {
    id: 'linear',
    name: 'Linear',
    description:
      'Official Linear remote MCP server (browser OAuth) for issues, roadmaps, and PR sync.',
    category: 'Productivity',
    docsUrl: 'https://linear.app/docs/mcp',
    getConfig: (os) =>
      npxCommand(os, ['mcp-remote', 'https://mcp.linear.app/sse']),
  },
  {
    id: 'brave-search',
    name: 'Brave Search',
    description:
      'Official Brave Search MCP server for real-time web and local search to verify current APIs and advisories.',
    category: 'Browser & QA',
    docsUrl: 'https://github.com/brave/brave-search-mcp-server',
    requiresEnv: ['BRAVE_API_KEY'],
    getConfig: (os) => ({
      ...npxCommand(os, ['@brave/brave-search-mcp-server']),
      env: {
        BRAVE_API_KEY: '${BRAVE_API_KEY}',
      },
    }),
  },
];

export function getMcpPresetById(id: string): McpServerPreset | undefined {
  return MCP_PRESETS.find((preset) => preset.id === id);
}

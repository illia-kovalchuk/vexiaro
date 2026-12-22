import type { McpServerPreset, TargetOS } from '../types/config';

function npxCommand(os: TargetOS, pkgArgs: string[]): { command: string; args: string[] } {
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

export const MCP_PRESETS: McpServerPreset[] = [
  {
    id: 'blender',
    name: 'Blender',
    description:
      'Connect AI agents directly to Blender via socket bridge for 3D modeling, scene inspection, and Python scripting.',
    category: '3D & Creative',
    docsUrl: 'https://github.com/ahujasid/blender-mcp',
    getConfig: (os) => {
      if (os === 'windows') {
        return {
          command: 'cmd',
          args: ['/c', 'uvx', 'blender-mcp'],
        };
      }
      return {
        command: 'uvx',
        args: ['blender-mcp'],
      };
    },
  },
  {
    id: 'context7',
    name: 'Context7',
    description:
      'Fetch up-to-date, version-specific library documentation and code examples directly into the agent context.',
    category: 'Docs & Context',
    docsUrl: 'https://github.com/upstash/context7',
    getConfig: (os) => npxCommand(os, ['@upstash/context7-mcp@latest']),
  },
  {
    id: 'vercel',
    name: 'Vercel',
    description:
      'Inspect deployments, manage domains, read build logs, and configure Vercel projects from your AI assistant.',
    category: 'Cloud & Deploy',
    docsUrl: 'https://vercel.com/docs/mcp/vercel-mcp',
    requiresEnv: ['VERCEL_API_TOKEN'],
    getConfig: (os) => ({
      ...npxCommand(os, ['mcp-remote', 'https://mcp.vercel.com']),
      env: {
        VERCEL_API_TOKEN: '${VERCEL_API_TOKEN}',
      },
    }),
  },
  {
    id: 'github',
    name: 'GitHub',
    description:
      'Search repositories, review pull requests, triage issues, and inspect Actions workflows via GitHub API.',
    category: 'Version Control',
    docsUrl: 'https://github.com/github/github-mcp-server',
    requiresEnv: ['GITHUB_PERSONAL_ACCESS_TOKEN'],
    getConfig: (os) => ({
      ...npxCommand(os, ['@modelcontextprotocol/server-github']),
      env: {
        GITHUB_PERSONAL_ACCESS_TOKEN: '${GITHUB_PERSONAL_ACCESS_TOKEN}',
      },
    }),
  },
  {
    id: 'filesystem',
    name: 'Filesystem',
    description:
      'Controlled read/write access to allowed local project directories with explicit path sandboxing.',
    category: 'Local System',
    docsUrl: 'https://github.com/modelcontextprotocol/servers',
    getConfig: (os) =>
      npxCommand(os, [
        '@modelcontextprotocol/server-filesystem',
        defaultWorkspacePath(os),
      ]),
  },
];

export function getMcpPresetById(id: string): McpServerPreset | undefined {
  return MCP_PRESETS.find((preset) => preset.id === id);
}

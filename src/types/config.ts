export type TargetPlatform = 'antigravity' | 'claude-code' | 'cursor' | 'codex';

export type TargetOS = 'linux' | 'macos' | 'windows';

export type ThemeMode = 'light' | 'dark';

export type NavSection = 'studio' | 'templates' | 'mcp-hub' | 'converter';

export type StudioViewMode = 'form' | 'graph';

export type CliShell = 'bash' | 'powershell';

export type ImportMode = 'replace' | 'merge';

export type McpCategory =
  | 'Dev & Git'
  | 'Browser & QA'
  | 'Data & DB'
  | '3D & Design'
  | 'Productivity';

export interface ProjectRules {
  projectName: string;
  techStack: string;
  systemInstructions: string;
  constraints: string;
}

export interface SubagentConfig {
  id: string;
  name: string;
  description: string;
  role: string;
  model: string;
  instructions: string;
  isSubagent: boolean;
}

export interface SkillConfig {
  id: string;
  name: string;
  triggerWhen: string;
  instructions: string;
}

export interface McpServerCommand {
  command: string;
  args: string[];
  env?: Record<string, string>;
}

export interface McpServerPreset {
  id: string;
  name: string;
  description: string;
  category: McpCategory;
  docsUrl: string;
  requiresEnv?: string[];
  getConfig: (os: TargetOS) => McpServerCommand;
}

export interface StudioConfig {
  platform: TargetPlatform;
  os: TargetOS;
  rules: ProjectRules;
  subagents: SubagentConfig[];
  skills: SkillConfig[];
  enabledMcpIds: string[];
  /** Maps skill.id -> owner node IDs ('orchestrator' or subagent.id) */
  skillLinks?: Record<string, string[]>;
  /** Maps mcpPreset.id -> owner node IDs ('orchestrator' or subagent.id) */
  mcpLinks?: Record<string, string[]>;
}

export interface StudioTemplate {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  tags: string[];
  config: StudioConfig;
}

export interface GeneratedFile {
  path: string;
  language: 'markdown' | 'json' | 'toml';
  content: string;
  tokens: number;
  isEdited?: boolean;
}

export interface ImportResult {
  config: Partial<StudioConfig>;
  detectedPlatform?: TargetPlatform;
  matchedFiles: number;
  summary: string[];
}

export type ValidationSeverity = 'error' | 'warning';

export interface ValidationIssue {
  filePath: string;
  severity: ValidationSeverity;
  message: string;
}

export interface ConversionReport {
  sourcePlatform: TargetPlatform | 'unknown';
  targetPlatform: TargetPlatform;
  preserved: string[];
  adapted: string[];
  warnings: string[];
  convertedConfig: StudioConfig;
  files: GeneratedFile[];
}

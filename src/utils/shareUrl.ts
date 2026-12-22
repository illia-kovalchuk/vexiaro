import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from 'lz-string';
import { DEFAULT_CONFIG } from '../data/templates';
import type {
  ProjectRules,
  StudioConfig,
  TargetOS,
  TargetPlatform,
} from '../types/config';

const HASH_PREFIX = '#cfg=';
const VALID_PLATFORMS: readonly TargetPlatform[] = [
  'antigravity',
  'claude-code',
  'cursor',
  'codex',
];
const VALID_OS: readonly TargetOS[] = ['linux', 'macos', 'windows'];

export function sanitizeStudioConfig(raw: unknown): StudioConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<StudioConfig>;

  const platform: TargetPlatform =
    typeof candidate.platform === 'string' &&
    VALID_PLATFORMS.includes(candidate.platform as TargetPlatform)
      ? (candidate.platform as TargetPlatform)
      : DEFAULT_CONFIG.platform;

  const os: TargetOS =
    typeof candidate.os === 'string' &&
    VALID_OS.includes(candidate.os as TargetOS)
      ? (candidate.os as TargetOS)
      : DEFAULT_CONFIG.os;

  const rawRules: Partial<ProjectRules> =
    candidate.rules && typeof candidate.rules === 'object'
      ? candidate.rules
      : {};

  const rules = {
    projectName:
      typeof rawRules.projectName === 'string'
        ? rawRules.projectName
        : DEFAULT_CONFIG.rules.projectName,
    techStack:
      typeof rawRules.techStack === 'string'
        ? rawRules.techStack
        : DEFAULT_CONFIG.rules.techStack,
    systemInstructions:
      typeof rawRules.systemInstructions === 'string'
        ? rawRules.systemInstructions
        : DEFAULT_CONFIG.rules.systemInstructions,
    constraints:
      typeof rawRules.constraints === 'string'
        ? rawRules.constraints
        : DEFAULT_CONFIG.rules.constraints,
  };

  const subagents = Array.isArray(candidate.subagents)
    ? candidate.subagents
        .filter((item) => item && typeof item === 'object')
        .map((item, idx) => ({
          id:
            typeof item.id === 'string' && item.id.trim()
              ? item.id
              : `sub-${idx + 1}`,
          name: typeof item.name === 'string' ? item.name : `agent-${idx + 1}`,
          description:
            typeof item.description === 'string' ? item.description : '',
          role: typeof item.role === 'string' ? item.role : '',
          model: typeof item.model === 'string' ? item.model : '',
          instructions:
            typeof item.instructions === 'string' ? item.instructions : '',
          isSubagent:
            typeof item.isSubagent === 'boolean' ? item.isSubagent : true,
        }))
    : DEFAULT_CONFIG.subagents;

  const skills = Array.isArray(candidate.skills)
    ? candidate.skills
        .filter((item) => item && typeof item === 'object')
        .map((item, idx) => ({
          id:
            typeof item.id === 'string' && item.id.trim()
              ? item.id
              : `skill-${idx + 1}`,
          name: typeof item.name === 'string' ? item.name : `skill-${idx + 1}`,
          triggerWhen:
            typeof item.triggerWhen === 'string' ? item.triggerWhen : '',
          instructions:
            typeof item.instructions === 'string' ? item.instructions : '',
        }))
    : DEFAULT_CONFIG.skills;

  const enabledMcpIds = Array.isArray(candidate.enabledMcpIds)
    ? candidate.enabledMcpIds.filter((id): id is string => typeof id === 'string')
    : DEFAULT_CONFIG.enabledMcpIds;

  const sanitizeLinks = (
    input: unknown
  ): Record<string, string[]> | undefined => {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return undefined;
    }
    const result: Record<string, string[]> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (Array.isArray(val)) {
        result[key] = val.filter((v): v is string => typeof v === 'string');
      }
    }
    return result;
  };

  return {
    platform,
    os,
    rules,
    subagents,
    skills,
    enabledMcpIds,
    skillLinks: sanitizeLinks(candidate.skillLinks),
    mcpLinks: sanitizeLinks(candidate.mcpLinks),
  };
}

export function encodeConfigToHash(config: StudioConfig): string {
  const json = JSON.stringify(config);
  const compressed = compressToEncodedURIComponent(json);
  return `${HASH_PREFIX}${compressed}`;
}

export function buildShareUrl(config: StudioConfig): string {
  const hash = encodeConfigToHash(config);
  if (typeof window === 'undefined') {
    return hash;
  }
  return `${window.location.origin}${window.location.pathname}${hash}`;
}

export function decodeConfigFromHash(hash: string): StudioConfig | null {
  try {
    if (!hash || !hash.startsWith(HASH_PREFIX)) return null;
    const encoded = hash.slice(HASH_PREFIX.length).trim();
    if (!encoded) return null;
    const decompressed = decompressFromEncodedURIComponent(encoded);
    if (!decompressed) return null;
    const parsed: unknown = JSON.parse(decompressed);
    return sanitizeStudioConfig(parsed);
  } catch {
    return null;
  }
}

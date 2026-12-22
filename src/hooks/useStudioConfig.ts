import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CONFIG } from '../data/templates';
import type {
  ImportMode,
  ImportResult,
  ProjectRules,
  SkillConfig,
  StudioConfig,
  StudioTemplate,
  SubagentConfig,
  TargetOS,
  TargetPlatform,
} from '../types/config';
import {
  decodeConfigFromHash,
  sanitizeStudioConfig,
} from '../utils/shareUrl';

const STORAGE_KEY = 'vexiaro-studio-config-v1';
const OVERRIDES_STORAGE_KEY = 'vexiaro-studio-overrides-v1';

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function pruneStaleLinks(config: StudioConfig): StudioConfig {
  const validSubagentIds = new Set(config.subagents.map((s) => s.id));
  const validSkillIds = new Set(config.skills.map((s) => s.id));
  const validMcpIds = new Set(config.enabledMcpIds);

  let nextSkillLinks: Record<string, string[]> | undefined;
  if (config.skillLinks) {
    nextSkillLinks = {};
    for (const [skillId, owners] of Object.entries(config.skillLinks)) {
      if (!validSkillIds.has(skillId)) continue;
      nextSkillLinks[skillId] = owners.filter(
        (o) => o === 'orchestrator' || validSubagentIds.has(o)
      );
    }
  }

  let nextMcpLinks: Record<string, string[]> | undefined;
  if (config.mcpLinks) {
    nextMcpLinks = {};
    for (const [mcpId, owners] of Object.entries(config.mcpLinks)) {
      if (!validMcpIds.has(mcpId)) continue;
      nextMcpLinks[mcpId] = owners.filter(
        (o) => o === 'orchestrator' || validSubagentIds.has(o)
      );
    }
  }

  return {
    ...config,
    skillLinks: nextSkillLinks,
    mcpLinks: nextMcpLinks,
  };
}

function clearHashFromUrl(): void {
  if (typeof window === 'undefined') return;
  if (!window.location.hash.startsWith('#cfg=')) return;
  try {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`
    );
  } catch {
    // Ignore history API restrictions
  }
}

function readStoredConfig(): StudioConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return sanitizeStudioConfig(parsed);
  } catch {
    return null;
  }
}

function readStoredOverrides(): Record<string, string> {
  try {
    const raw = localStorage.getItem(OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string') clean[k] = v;
    }
    return clean;
  } catch {
    return {};
  }
}

function loadInitialState(): {
  config: StudioConfig;
  pendingSharedConfig: StudioConfig | null;
  loadedFromShareUrl: boolean;
} {
  const stored = readStoredConfig();
  const shared =
    typeof window !== 'undefined' && window.location.hash.startsWith('#cfg=')
      ? decodeConfigFromHash(window.location.hash)
      : null;

  if (shared) {
    // Clear #cfg=... immediately so F5 never overwrites subsequent edits
    clearHashFromUrl();
    if (stored) {
      // Preserve user's existing config and ask before replacing
      return {
        config: stored,
        pendingSharedConfig: shared,
        loadedFromShareUrl: false,
      };
    }
    return {
      config: shared,
      pendingSharedConfig: null,
      loadedFromShareUrl: true,
    };
  }

  return {
    config: stored ?? DEFAULT_CONFIG,
    pendingSharedConfig: null,
    loadedFromShareUrl: false,
  };
}

export function useStudioConfig() {
  const [initial] = useState(loadInitialState);
  const [config, setConfig] = useState<StudioConfig>(initial.config);
  const [pendingSharedConfig, setPendingSharedConfig] =
    useState<StudioConfig | null>(initial.pendingSharedConfig);
  const [loadedFromShareUrl, setLoadedFromShareUrl] = useState(
    initial.loadedFromShareUrl
  );
  const [fileOverrides, setFileOverrides] =
    useState<Record<string, string>>(readStoredOverrides);

  // Sync config to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota/privacy errors
    }
  }, [config]);

  // Sync manual preview overrides to localStorage
  useEffect(() => {
    try {
      if (Object.keys(fileOverrides).length === 0) {
        localStorage.removeItem(OVERRIDES_STORAGE_KEY);
      } else {
        localStorage.setItem(
          OVERRIDES_STORAGE_KEY,
          JSON.stringify(fileOverrides)
        );
      }
    } catch {
      // Ignore quota/privacy errors
    }
  }, [fileOverrides]);

  // Support opening/pasting a #cfg=... link while the app is open
  useEffect(() => {
    const handleHashChange = () => {
      if (!window.location.hash.startsWith('#cfg=')) return;
      const shared = decodeConfigFromHash(window.location.hash);
      if (shared) {
        clearHashFromUrl();
        setPendingSharedConfig(shared);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const acceptSharedConfig = useCallback(() => {
    if (!pendingSharedConfig) return;
    setConfig(pruneStaleLinks(pendingSharedConfig));
    setFileOverrides({});
    setPendingSharedConfig(null);
    setLoadedFromShareUrl(true);
  }, [pendingSharedConfig]);

  const dismissSharedConfig = useCallback(() => {
    setPendingSharedConfig(null);
  }, []);

  const setPlatform = useCallback((platform: TargetPlatform) => {
    setConfig((prev) => ({ ...prev, platform }));
  }, []);

  const setOS = useCallback((os: TargetOS) => {
    setConfig((prev) => ({ ...prev, os }));
  }, []);

  const updateRules = useCallback((patch: Partial<ProjectRules>) => {
    setConfig((prev) => ({
      ...prev,
      rules: { ...prev.rules, ...patch },
    }));
  }, []);

  const addSubagent = useCallback((): string => {
    const id = createId('sub');
    const newAgent: SubagentConfig = {
      id,
      name: 'new-agent',
      description: 'Specialized assistant for a focused part of the codebase.',
      role: 'Domain Specialist',
      model: 'claude-sonnet-4-5',
      instructions:
        'Describe responsibilities, boundaries, and expected deliverables for this subagent.',
      isSubagent: true,
    };
    setConfig((prev) => ({
      ...prev,
      subagents: [...prev.subagents, newAgent],
    }));
    return id;
  }, []);

  const updateSubagent = useCallback(
    (id: string, patch: Partial<Omit<SubagentConfig, 'id'>>) => {
      setConfig((prev) => ({
        ...prev,
        subagents: prev.subagents.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    []
  );

  const removeSubagent = useCallback((id: string) => {
    setConfig((prev) =>
      pruneStaleLinks({
        ...prev,
        subagents: prev.subagents.filter((item) => item.id !== id),
      })
    );
  }, []);

  const addSkill = useCallback((): string => {
    const id = createId('skill');
    const newSkill: SkillConfig = {
      id,
      name: 'new-skill',
      triggerWhen: 'When the user requests this specific workflow.',
      instructions:
        '1. Inspect relevant files.\n2. Execute checks.\n3. Report concise results.',
    };
    setConfig((prev) => ({
      ...prev,
      skills: [...prev.skills, newSkill],
    }));
    return id;
  }, []);

  const updateSkill = useCallback(
    (id: string, patch: Partial<Omit<SkillConfig, 'id'>>) => {
      setConfig((prev) => ({
        ...prev,
        skills: prev.skills.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    []
  );

  const removeSkill = useCallback((id: string) => {
    setConfig((prev) =>
      pruneStaleLinks({
        ...prev,
        skills: prev.skills.filter((item) => item.id !== id),
      })
    );
  }, []);

  const toggleMcp = useCallback((mcpId: string) => {
    setConfig((prev) => {
      const exists = prev.enabledMcpIds.includes(mcpId);
      return pruneStaleLinks({
        ...prev,
        enabledMcpIds: exists
          ? prev.enabledMcpIds.filter((id) => id !== mcpId)
          : [...prev.enabledMcpIds, mcpId],
      });
    });
  }, []);

  const connectNode = useCallback(
    (ownerId: string, targetKind: 'skill' | 'mcp', targetId: string) => {
      setConfig((prev) => {
        const key = targetKind === 'skill' ? 'skillLinks' : 'mcpLinks';
        const existingMap = prev[key] ?? {};
        const currentOwners = existingMap[targetId] ?? ['orchestrator'];
        if (currentOwners.includes(ownerId)) return prev;
        return {
          ...prev,
          [key]: {
            ...existingMap,
            [targetId]: [...currentOwners, ownerId],
          },
        };
      });
    },
    []
  );

  const disconnectNode = useCallback(
    (ownerId: string, targetKind: 'skill' | 'mcp', targetId: string) => {
      setConfig((prev) => {
        const key = targetKind === 'skill' ? 'skillLinks' : 'mcpLinks';
        const existingMap = prev[key] ?? {};
        const currentOwners = existingMap[targetId] ?? ['orchestrator'];
        return {
          ...prev,
          [key]: {
            ...existingMap,
            [targetId]: currentOwners.filter((id) => id !== ownerId),
          },
        };
      });
    },
    []
  );

  const applyImport = useCallback(
    (result: ImportResult, mode: ImportMode = 'replace') => {
      setConfig((prev) => {
        if (mode === 'merge') {
          const existingAgentNames = new Set(
            prev.subagents.map((a) => a.name.toLowerCase())
          );
          const mergedSubagents = [
            ...prev.subagents,
            ...(result.config.subagents ?? []).filter(
              (a) => !existingAgentNames.has(a.name.toLowerCase())
            ),
          ];

          const existingSkillNames = new Set(
            prev.skills.map((s) => s.name.toLowerCase())
          );
          const mergedSkills = [
            ...prev.skills,
            ...(result.config.skills ?? []).filter(
              (s) => !existingSkillNames.has(s.name.toLowerCase())
            ),
          ];

          const mergedMcpIds = Array.from(
            new Set([
              ...prev.enabledMcpIds,
              ...(result.config.enabledMcpIds ?? []),
            ])
          );

          return pruneStaleLinks({
            ...prev,
            platform: result.config.platform ?? prev.platform,
            os: result.config.os ?? prev.os,
            rules: result.config.rules
              ? { ...prev.rules, ...result.config.rules }
              : prev.rules,
            subagents: mergedSubagents,
            skills: mergedSkills,
            enabledMcpIds: mergedMcpIds,
          });
        }

        // Replace mode: prune stale graph links cleanly
        return pruneStaleLinks({
          ...prev,
          platform: result.config.platform ?? prev.platform,
          os: result.config.os ?? prev.os,
          rules: result.config.rules
            ? { ...prev.rules, ...result.config.rules }
            : prev.rules,
          subagents:
            result.config.subagents && result.config.subagents.length > 0
              ? result.config.subagents
              : prev.subagents,
          skills:
            result.config.skills && result.config.skills.length > 0
              ? result.config.skills
              : prev.skills,
          enabledMcpIds:
            result.config.enabledMcpIds &&
            result.config.enabledMcpIds.length > 0
              ? Array.from(new Set(result.config.enabledMcpIds))
              : prev.enabledMcpIds,
        });
      });
      setFileOverrides({});
    },
    []
  );

  const loadFullConfig = useCallback(
    (nextConfig: StudioConfig, mode: ImportMode = 'replace') => {
      if (mode === 'merge') {
        applyImport(
          {
            config: nextConfig,
            detectedPlatform: nextConfig.platform,
            matchedFiles: 1,
            summary: [],
          },
          'merge'
        );
        return;
      }
      setConfig(pruneStaleLinks(structuredClone(nextConfig)));
      setFileOverrides({});
    },
    [applyImport]
  );

  const applyTemplate = useCallback((template: StudioTemplate) => {
    setConfig(structuredClone(template.config));
    setFileOverrides({});
  }, []);

  const resetConfig = useCallback(() => {
    setConfig(structuredClone(DEFAULT_CONFIG));
    setFileOverrides({});
  }, []);

  const setFileOverride = useCallback((path: string, content: string) => {
    setFileOverrides((prev) => ({ ...prev, [path]: content }));
  }, []);

  const revertFileOverride = useCallback((path: string) => {
    setFileOverrides((prev) => {
      if (!(path in prev)) return prev;
      const next = { ...prev };
      delete next[path];
      return next;
    });
  }, []);

  const clearAllOverrides = useCallback(() => {
    setFileOverrides({});
  }, []);

  return {
    config,
    fileOverrides,
    pendingSharedConfig,
    loadedFromShareUrl,
    acceptSharedConfig,
    dismissSharedConfig,
    clearShareBanner: () => setLoadedFromShareUrl(false),
    setPlatform,
    setOS,
    updateRules,
    addSubagent,
    updateSubagent,
    removeSubagent,
    addSkill,
    updateSkill,
    removeSkill,
    toggleMcp,
    connectNode,
    disconnectNode,
    applyImport,
    loadFullConfig,
    applyTemplate,
    resetConfig,
    setFileOverride,
    revertFileOverride,
    clearAllOverrides,
  };
}

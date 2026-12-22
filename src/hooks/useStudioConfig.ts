import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CONFIG } from '../data/templates';
import type {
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

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadInitialState(): { config: StudioConfig; fromShareUrl: boolean } {
  if (typeof window !== 'undefined' && window.location.hash.startsWith('#cfg=')) {
    const shared = decodeConfigFromHash(window.location.hash);
    if (shared) {
      return { config: shared, fromShareUrl: true };
    }
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { config: DEFAULT_CONFIG, fromShareUrl: false };
    const parsed: unknown = JSON.parse(raw);
    const sanitized = sanitizeStudioConfig(parsed);
    if (sanitized) {
      return { config: sanitized, fromShareUrl: false };
    }
  } catch {
    // Ignore storage errors
  }

  return { config: DEFAULT_CONFIG, fromShareUrl: false };
}

export function useStudioConfig() {
  const [initial] = useState(loadInitialState);
  const [config, setConfig] = useState<StudioConfig>(initial.config);
  const [loadedFromShareUrl, setLoadedFromShareUrl] = useState(
    initial.fromShareUrl
  );

  // Sync changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota/privacy errors
    }
  }, [config]);

  // Support pasting/navigating to #cfg=... while the app is open
  useEffect(() => {
    const handleHashChange = () => {
      if (!window.location.hash.startsWith('#cfg=')) return;
      const shared = decodeConfigFromHash(window.location.hash);
      if (shared) {
        setConfig(shared);
        setLoadedFromShareUrl(true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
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
    setConfig((prev) => {
      const cleanLinks = (links?: Record<string, string[]>) => {
        if (!links) return undefined;
        const next: Record<string, string[]> = {};
        for (const [key, owners] of Object.entries(links)) {
          next[key] = owners.filter((owner) => owner !== id);
        }
        return next;
      };
      return {
        ...prev,
        subagents: prev.subagents.filter((item) => item.id !== id),
        skillLinks: cleanLinks(prev.skillLinks),
        mcpLinks: cleanLinks(prev.mcpLinks),
      };
    });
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
    setConfig((prev) => {
      const nextSkillLinks = prev.skillLinks ? { ...prev.skillLinks } : undefined;
      if (nextSkillLinks) {
        delete nextSkillLinks[id];
      }
      return {
        ...prev,
        skills: prev.skills.filter((item) => item.id !== id),
        skillLinks: nextSkillLinks,
      };
    });
  }, []);

  const toggleMcp = useCallback((mcpId: string) => {
    setConfig((prev) => {
      const exists = prev.enabledMcpIds.includes(mcpId);
      const nextMcpLinks = prev.mcpLinks ? { ...prev.mcpLinks } : undefined;
      if (exists && nextMcpLinks) {
        delete nextMcpLinks[mcpId];
      }
      return {
        ...prev,
        enabledMcpIds: exists
          ? prev.enabledMcpIds.filter((id) => id !== mcpId)
          : [...prev.enabledMcpIds, mcpId],
        mcpLinks: nextMcpLinks,
      };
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

  const applyImport = useCallback((result: ImportResult) => {
    setConfig((prev) => ({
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
        result.config.enabledMcpIds && result.config.enabledMcpIds.length > 0
          ? Array.from(new Set(result.config.enabledMcpIds))
          : prev.enabledMcpIds,
    }));
  }, []);

  const applyTemplate = useCallback((template: StudioTemplate) => {
    setConfig(structuredClone(template.config));
  }, []);

  const resetConfig = useCallback(() => {
    setConfig(structuredClone(DEFAULT_CONFIG));
  }, []);

  return {
    config,
    loadedFromShareUrl,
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
    applyTemplate,
    resetConfig,
  };
}

import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CONFIG } from '../data/templates';
import type {
  ProjectRules,
  SkillConfig,
  StudioConfig,
  StudioTemplate,
  SubagentConfig,
  TargetOS,
  TargetPlatform,
} from '../types/config';

const STORAGE_KEY = 'vexiaro-studio-config-v1';

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadInitialConfig(): StudioConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<StudioConfig>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    return {
      platform: parsed.platform ?? DEFAULT_CONFIG.platform,
      os: parsed.os ?? DEFAULT_CONFIG.os,
      rules: {
        ...DEFAULT_CONFIG.rules,
        ...(parsed.rules ?? {}),
      },
      subagents: Array.isArray(parsed.subagents)
        ? parsed.subagents
        : DEFAULT_CONFIG.subagents,
      skills: Array.isArray(parsed.skills)
        ? parsed.skills
        : DEFAULT_CONFIG.skills,
      enabledMcpIds: Array.isArray(parsed.enabledMcpIds)
        ? parsed.enabledMcpIds
        : DEFAULT_CONFIG.enabledMcpIds,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function useStudioConfig() {
  const [config, setConfig] = useState<StudioConfig>(loadInitialConfig);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota/privacy errors
    }
  }, [config]);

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

  const addSubagent = useCallback(() => {
    const newAgent: SubagentConfig = {
      id: createId('sub'),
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
    setConfig((prev) => ({
      ...prev,
      subagents: prev.subagents.filter((item) => item.id !== id),
    }));
  }, []);

  const addSkill = useCallback(() => {
    const newSkill: SkillConfig = {
      id: createId('skill'),
      name: 'new-skill',
      triggerWhen: 'When the user requests this specific workflow.',
      instructions: '1. Inspect relevant files.\n2. Execute checks.\n3. Report concise results.',
    };
    setConfig((prev) => ({
      ...prev,
      skills: [...prev.skills, newSkill],
    }));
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
    setConfig((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item.id !== id),
    }));
  }, []);

  const toggleMcp = useCallback((mcpId: string) => {
    setConfig((prev) => {
      const exists = prev.enabledMcpIds.includes(mcpId);
      return {
        ...prev,
        enabledMcpIds: exists
          ? prev.enabledMcpIds.filter((id) => id !== mcpId)
          : [...prev.enabledMcpIds, mcpId],
      };
    });
  }, []);

  const applyTemplate = useCallback((template: StudioTemplate) => {
    setConfig(structuredClone(template.config));
  }, []);

  const resetConfig = useCallback(() => {
    setConfig(structuredClone(DEFAULT_CONFIG));
  }, []);

  return {
    config,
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
    applyTemplate,
    resetConfig,
  };
}

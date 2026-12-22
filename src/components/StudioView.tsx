import { useState } from 'react';
import { Eye, RotateCcw, Sliders, X } from 'lucide-react';
import type {
  GeneratedFile,
  ProjectRules,
  SkillConfig,
  StudioConfig,
  SubagentConfig,
  TargetOS,
  TargetPlatform,
} from '../types/config';
import { McpSection } from './builder/McpSection';
import { PlatformSelector } from './builder/PlatformSelector';
import { ProjectRulesForm } from './builder/ProjectRulesForm';
import { SkillsBuilder } from './builder/SkillsBuilder';
import { SubagentsBuilder } from './builder/SubagentsBuilder';
import { PreviewPanel } from './preview/PreviewPanel';

interface StudioViewProps {
  config: StudioConfig;
  files: GeneratedFile[];
  totalTokens: number;
  onSetPlatform: (platform: TargetPlatform) => void;
  onSetOS: (os: TargetOS) => void;
  onUpdateRules: (patch: Partial<ProjectRules>) => void;
  onAddSubagent: () => void;
  onUpdateSubagent: (id: string, patch: Partial<Omit<SubagentConfig, 'id'>>) => void;
  onRemoveSubagent: (id: string) => void;
  onAddSkill: () => void;
  onUpdateSkill: (id: string, patch: Partial<Omit<SkillConfig, 'id'>>) => void;
  onRemoveSkill: (id: string) => void;
  onToggleMcp: (mcpId: string) => void;
  onResetConfig: () => void;
  onOpenMcpHub: () => void;
}

const PLATFORM_NAMES: Record<TargetPlatform, string> = {
  antigravity: 'Antigravity',
  'claude-code': 'Claude Code',
  cursor: 'Cursor',
};

export function StudioView({
  config,
  files,
  totalTokens,
  onSetPlatform,
  onSetOS,
  onUpdateRules,
  onAddSubagent,
  onUpdateSubagent,
  onRemoveSubagent,
  onAddSkill,
  onUpdateSkill,
  onRemoveSkill,
  onToggleMcp,
  onResetConfig,
  onOpenMcpHub,
}: StudioViewProps) {
  const [mobileTab, setMobileTab] = useState<'builder' | 'preview'>('builder');
  const [confirmingReset, setConfirmingReset] = useState(false);

  const handleConfirmReset = () => {
    onResetConfig();
    setConfirmingReset(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Studio Top Summary Bar */}
      <div
        className="mb-6 flex flex-col gap-3 rounded-3xl px-5 py-4 sm:flex-row sm:items-center sm:justify-between transition-colors duration-200"
        style={{ backgroundColor: 'var(--surface-container)' }}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1
              className="truncate text-lg font-semibold tracking-tight sm:text-xl"
              style={{ color: 'var(--text-primary)' }}
            >
              {config.rules.projectName.trim() || 'Untitled Project'}
            </h1>
            <span
              className="inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--primary-container)',
                color: 'var(--on-primary-container)',
              }}
            >
              {PLATFORM_NAMES[config.platform]}
            </span>
          </div>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            {config.subagents.length}{' '}
            {config.subagents.length === 1 ? 'subagent' : 'subagents'} · {config.skills.length}{' '}
            {config.skills.length === 1 ? 'skill' : 'skills'} · {config.enabledMcpIds.length} MCP ·{' '}
            {files.length} generated {files.length === 1 ? 'file' : 'files'} (~
            {totalTokens.toLocaleString()} tokens)
          </p>
        </div>

        {/* Inline Reset Confirmation */}
        <div className="flex shrink-0 items-center gap-2">
          {confirmingReset ? (
            <div
              role="alertdialog"
              aria-label="Confirm reset configuration"
              className="flex flex-wrap items-center gap-2 rounded-full px-3 py-1.5"
              style={{ backgroundColor: 'var(--surface-container-high)' }}
            >
              <span className="pl-1 text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                Reset to defaults?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="m3-focus rounded-full px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--on-primary)',
                }}
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                aria-label="Cancel reset"
                className="m3-focus inline-flex h-6 w-6 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--surface-container)',
                  color: 'var(--text-secondary)',
                }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="m3-focus inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200"
              style={{
                backgroundColor: 'var(--surface-container-high)',
                color: 'var(--text-primary)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Builder / Preview Segmented Switcher */}
      <div
        role="tablist"
        aria-label="Studio workspace view"
        className="mb-5 flex items-center gap-1 rounded-full p-1 lg:hidden transition-colors duration-200"
        style={{ backgroundColor: 'var(--surface-container)' }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'builder'}
          onClick={() => setMobileTab('builder')}
          className="m3-focus flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-200"
          style={
            mobileTab === 'builder'
              ? {
                  backgroundColor: 'var(--primary-container)',
                  color: 'var(--on-primary-container)',
                }
              : {
                  backgroundColor: 'transparent',
                  color: 'var(--text-secondary)',
                }
          }
        >
          <Sliders className="h-4 w-4" />
          <span>Builder</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'preview'}
          onClick={() => setMobileTab('preview')}
          className="m3-focus flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-200"
          style={
            mobileTab === 'preview'
              ? {
                  backgroundColor: 'var(--primary-container)',
                  color: 'var(--on-primary-container)',
                }
              : {
                  backgroundColor: 'transparent',
                  color: 'var(--text-secondary)',
                }
          }
        >
          <Eye className="h-4 w-4" />
          <span>Live Preview ({files.length})</span>
        </button>
      </div>

      {/* Main Two-Column Responsive Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        {/* Left Column: Visual Builder */}
        <div
          className={`space-y-6 ${mobileTab === 'preview' ? 'hidden lg:block' : 'block'}`}
        >
          <PlatformSelector platform={config.platform} onChange={onSetPlatform} />
          <ProjectRulesForm rules={config.rules} onUpdate={onUpdateRules} />
          <SubagentsBuilder
            subagents={config.subagents}
            onAdd={onAddSubagent}
            onUpdate={onUpdateSubagent}
            onRemove={onRemoveSubagent}
          />
          <SkillsBuilder
            skills={config.skills}
            onAdd={onAddSkill}
            onUpdate={onUpdateSkill}
            onRemove={onRemoveSkill}
          />
          <McpSection
            os={config.os}
            enabledMcpIds={config.enabledMcpIds}
            onChangeOS={onSetOS}
            onToggleMcp={onToggleMcp}
            onOpenMcpHub={onOpenMcpHub}
          />
        </div>

        {/* Right Column: Sticky Live Preview & Export */}
        <div
          className={`${mobileTab === 'builder' ? 'hidden lg:block' : 'block'}`}
        >
          <PreviewPanel
            files={files}
            totalTokens={totalTokens}
            projectName={config.rules.projectName}
            platform={config.platform}
          />
        </div>
      </div>
    </div>
  );
}

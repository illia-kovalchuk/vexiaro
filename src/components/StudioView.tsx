import {
  Suspense,
  lazy,
  useRef,
  useState,
  type DragEvent,
} from 'react';
import {
  CheckCircle2,
  Eye,
  FileUp,
  GitFork,
  Link2,
  RotateCcw,
  Sliders,
  Upload,
  X,
} from 'lucide-react';
import { parseImportedConfigs } from '../parsers/configImporter';
import type {
  GeneratedFile,
  ImportMode,
  ImportResult,
  ProjectRules,
  SkillConfig,
  StudioConfig,
  StudioViewMode,
  SubagentConfig,
  TargetOS,
  TargetPlatform,
  ValidationIssue,
} from '../types/config';
import { McpSection } from './builder/McpSection';
import { PlatformSelector } from './builder/PlatformSelector';
import { ProjectRulesForm } from './builder/ProjectRulesForm';
import { SkillsBuilder } from './builder/SkillsBuilder';
import { SubagentsBuilder } from './builder/SubagentsBuilder';
import { PreviewPanel } from './preview/PreviewPanel';

const LazyNodeGraphView = lazy(() => import('./graph/NodeGraphView'));

interface StudioViewProps {
  config: StudioConfig;
  files: GeneratedFile[];
  totalTokens: number;
  validationIssues: ValidationIssue[];
  pendingSharedConfig: StudioConfig | null;
  loadedFromShareUrl: boolean;
  onAcceptSharedConfig: () => void;
  onDismissSharedConfig: () => void;
  onClearShareBanner: () => void;
  onSetPlatform: (platform: TargetPlatform) => void;
  onSetOS: (os: TargetOS) => void;
  onUpdateRules: (patch: Partial<ProjectRules>) => void;
  onAddSubagent: () => string;
  onUpdateSubagent: (id: string, patch: Partial<Omit<SubagentConfig, 'id'>>) => void;
  onRemoveSubagent: (id: string) => void;
  onAddSkill: () => string;
  onUpdateSkill: (id: string, patch: Partial<Omit<SkillConfig, 'id'>>) => void;
  onRemoveSkill: (id: string) => void;
  onToggleMcp: (mcpId: string) => void;
  onConnectNode: (
    ownerId: string,
    targetKind: 'skill' | 'mcp',
    targetId: string
  ) => void;
  onDisconnectNode: (
    ownerId: string,
    targetKind: 'skill' | 'mcp',
    targetId: string
  ) => void;
  onApplyImport: (result: ImportResult, mode?: ImportMode) => void;
  onSetFileOverride: (path: string, content: string) => void;
  onRevertFileOverride: (path: string) => void;
  onResetConfig: () => void;
  onOpenMcpHub: () => void;
}

const PLATFORM_NAMES: Record<TargetPlatform, string> = {
  antigravity: 'Antigravity',
  'claude-code': 'Claude Code',
  cursor: 'Cursor',
  codex: 'Codex',
};

const PASTE_FILE_OPTIONS = [
  'GEMINI.md',
  'CLAUDE.md',
  'AGENTS.md',
  '.cursorrules',
  'mcp_config.json',
  '.mcp.json',
  'config.toml',
  '.agents/agents/reviewer.md',
  '.agents/skills/check/SKILL.md',
] as const;

export function StudioView({
  config,
  files,
  totalTokens,
  validationIssues,
  pendingSharedConfig,
  loadedFromShareUrl,
  onAcceptSharedConfig,
  onDismissSharedConfig,
  onClearShareBanner,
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
  onConnectNode,
  onDisconnectNode,
  onApplyImport,
  onSetFileOverride,
  onRevertFileOverride,
  onResetConfig,
  onOpenMcpHub,
}: StudioViewProps) {
  const [viewMode, setViewMode] = useState<StudioViewMode>('form');
  const [mobileTab, setMobileTab] = useState<'builder' | 'preview'>('builder');
  const [confirmingReset, setConfirmingReset] = useState(false);

  // Import modal & drag-and-drop state
  const [importOpen, setImportOpen] = useState(false);
  const [importMode, setImportMode] = useState<ImportMode>('replace');
  const [pasteFileName, setPasteFileName] = useState<string>('GEMINI.md');
  const [pasteContent, setPasteContent] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const dragDepthRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showImportFeedback = (message: string) => {
    setImportFeedback(message);
    window.setTimeout(() => {
      setImportFeedback((prev) => (prev === message ? null : prev));
    }, 4500);
  };

  const processFileList = async (fileList: FileList | File[]) => {
    const arr = Array.from(fileList);
    if (arr.length === 0) return;

    const loaded = await Promise.all(
      arr.map(async (file) => ({
        name: file.webkitRelativePath || file.name,
        content: await file.text(),
      }))
    );

    const result = parseImportedConfigs(loaded);
    if (result.matchedFiles > 0) {
      onApplyImport(result, importMode);
      setImportOpen(false);
      showImportFeedback(
        `${importMode === 'merge' ? 'Merged' : 'Imported'} ${result.matchedFiles} ${result.matchedFiles === 1 ? 'file' : 'files'}: ${result.summary.slice(0, 2).join(' · ')}`
      );
    } else {
      showImportFeedback(
        'No supported config files recognized (.md, .mdc, .json, .toml, .cursorrules).'
      );
    }
  };

  const handlePasteImport = () => {
    const trimmed = pasteContent.trim();
    if (!trimmed) return;
    const result = parseImportedConfigs([
      { name: pasteFileName, content: trimmed },
    ]);
    if (result.matchedFiles > 0) {
      onApplyImport(result, importMode);
      setPasteContent('');
      setImportOpen(false);
      showImportFeedback(result.summary[0] ?? `Imported ${pasteFileName}`);
    } else {
      showImportFeedback(`Could not parse ${pasteFileName}. Check file type & content.`);
    }
  };

  const handleWorkspaceDragEnter = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current += 1;
    setIsDraggingOver(true);
  };

  const handleWorkspaceDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
  };

  const handleWorkspaceDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDraggingOver(false);
    }
  };

  const handleWorkspaceDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void processFileList(e.dataTransfer.files);
    }
  };

  const handleConfirmReset = () => {
    onResetConfig();
    setConfirmingReset(false);
  };

  return (
    <div
      className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
      onDragEnter={handleWorkspaceDragEnter}
      onDragOver={handleWorkspaceDragOver}
      onDragLeave={handleWorkspaceDragLeave}
      onDrop={handleWorkspaceDrop}
    >
      {/* Full-workspace Drag & Drop Overlay */}
      {isDraggingOver && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-sm"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg) 78%, transparent)',
          }}
        >
          <div
            className="flex max-w-md flex-col items-center rounded-3xl p-10 text-center"
            style={{
              backgroundColor: 'var(--surface-container)',
              boxShadow: '0 0 0 2px var(--primary)',
            }}
          >
            <span
              className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--primary-container)',
                color: 'var(--on-primary-container)',
              }}
            >
              <Upload className="h-6 w-6" />
            </span>
            <h2
              className="text-lg font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Drop config files to import
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Supports <span className="font-mono">GEMINI.md</span>,{' '}
              <span className="font-mono">CLAUDE.md</span>,{' '}
              <span className="font-mono">AGENTS.md</span>,{' '}
              <span className="font-mono">.cursorrules</span>,{' '}
              <span className="font-mono">*.mdc</span>,{' '}
              <span className="font-mono">mcp_config.json</span>, and{' '}
              <span className="font-mono">config.toml</span>.
            </p>
          </div>
        </div>
      )}

      {/* Pending Shared Config Confirmation Banner */}
      {pendingSharedConfig && (
        <div
          role="alertdialog"
          aria-label="Confirm loading shared configuration"
          className="mb-4 flex flex-col gap-3 rounded-3xl px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between transition-colors duration-200"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <div className="flex items-start gap-2.5 text-xs sm:items-center sm:text-sm">
            <Link2 className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
            <span>
              Shared configuration detected (
              <strong className="font-semibold">
                {pendingSharedConfig.rules.projectName.trim() || 'Untitled Project'}
              </strong>
              ). Load it into Studio or keep your current workspace?
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onAcceptSharedConfig}
              className="m3-focus rounded-full px-4 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--on-primary)',
              }}
            >
              Load Shared
            </button>
            <button
              type="button"
              onClick={onDismissSharedConfig}
              className="m3-focus rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200"
              style={{
                backgroundColor: 'var(--surface-container)',
                color: 'var(--text-primary)',
              }}
            >
              Keep Mine
            </button>
          </div>
        </div>
      )}

      {/* Dismissible Shared URL Banner */}
      {loadedFromShareUrl && !pendingSharedConfig && (
        <div
          role="status"
          className="mb-4 flex items-center justify-between gap-3 rounded-full px-4 py-2.5 text-xs font-medium transition-colors duration-200"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <span className="inline-flex items-center gap-2">
            <Link2 className="h-4 w-4 shrink-0" />
            <span>Shared configuration loaded from URL</span>
          </span>
          <button
            type="button"
            onClick={onClearShareBanner}
            aria-label="Dismiss shared configuration banner"
            className="m3-focus inline-flex h-6 w-6 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--primary) 16%, transparent)',
              color: 'var(--on-primary-container)',
            }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Import Feedback Pill */}
      {importFeedback && (
        <div
          role="status"
          className="mb-4 flex items-center justify-between gap-3 rounded-full px-4 py-2.5 text-xs font-medium transition-colors duration-200"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{importFeedback}</span>
          </span>
          <button
            type="button"
            onClick={() => setImportFeedback(null)}
            aria-label="Dismiss import message"
            className="m3-focus inline-flex h-6 w-6 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--primary) 16%, transparent)',
              color: 'var(--on-primary-container)',
            }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Studio Top Summary Bar */}
      <div
        className="mb-6 flex flex-col gap-4 rounded-3xl px-5 py-4 lg:flex-row lg:items-center lg:justify-between transition-colors duration-200"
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

        {/* Right Controls: Form/Graph Segmented Toggle + Import + Reset */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Form View | Node Graph Segmented Toggle */}
          <div
            role="radiogroup"
            aria-label="Studio editor mode"
            className="inline-flex items-center gap-1 rounded-full p-1 transition-colors duration-200"
            style={{ backgroundColor: 'var(--surface-container-high)' }}
          >
            <button
              type="button"
              role="radio"
              aria-checked={viewMode === 'form'}
              onClick={() => setViewMode('form')}
              className="m3-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200"
              style={
                viewMode === 'form'
                  ? {
                      backgroundColor: 'var(--primary)',
                      color: 'var(--on-primary)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Form View</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={viewMode === 'graph'}
              onClick={() => setViewMode('graph')}
              className="m3-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200"
              style={
                viewMode === 'graph'
                  ? {
                      backgroundColor: 'var(--primary)',
                      color: 'var(--on-primary)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              <GitFork className="h-3.5 w-3.5" />
              <span>Node Graph</span>
            </button>
          </div>

          {/* Import Button */}
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="m3-focus inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200"
            style={{
              backgroundColor: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
            }}
          >
            <FileUp className="h-3.5 w-3.5" />
            <span>Import</span>
          </button>

          {/* Inline Reset Confirmation */}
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

      {/* Node Graph View Mode */}
      {viewMode === 'graph' ? (
        <div className="space-y-6">
          <Suspense
            fallback={
              <div
                className="flex h-[640px] w-full flex-col items-center justify-center gap-3 rounded-3xl"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <span
                  className="inline-flex h-11 w-11 animate-pulse items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--primary-container)',
                    color: 'var(--on-primary-container)',
                  }}
                >
                  <GitFork className="h-5 w-5" />
                </span>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  Loading Node Graph...
                </p>
              </div>
            }
          >
            <LazyNodeGraphView
              config={config}
              onUpdateRules={onUpdateRules}
              onAddSubagent={onAddSubagent}
              onUpdateSubagent={onUpdateSubagent}
              onRemoveSubagent={onRemoveSubagent}
              onAddSkill={onAddSkill}
              onUpdateSkill={onUpdateSkill}
              onRemoveSkill={onRemoveSkill}
              onToggleMcp={onToggleMcp}
              onConnectNode={onConnectNode}
              onDisconnectNode={onDisconnectNode}
            />
          </Suspense>

          <PreviewPanel
            files={files}
            totalTokens={totalTokens}
            projectName={config.rules.projectName}
            platform={config.platform}
            os={config.os}
            issues={validationIssues}
            onEditFile={onSetFileOverride}
            onRevertFile={onRevertFileOverride}
          />
        </div>
      ) : (
        <>
          {/* Mobile Builder / Preview Segmented Switcher */}
          <div
            role="radiogroup"
            aria-label="Studio workspace view"
            className="mb-5 flex items-center gap-1 rounded-full p-1 lg:hidden transition-colors duration-200"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            <button
              type="button"
              role="radio"
              aria-checked={mobileTab === 'builder'}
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
              role="radio"
              aria-checked={mobileTab === 'preview'}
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
                os={config.os}
                issues={validationIssues}
                onEditFile={onSetFileOverride}
                onRevertFile={onRevertFileOverride}
              />
            </div>
          </div>
        </>
      )}

      {/* Import Modal */}
      {importOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Import existing configuration"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg) 72%, transparent)',
          }}
          onClick={() => setImportOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-3xl p-6 transition-colors duration-200"
            style={{
              backgroundColor: 'var(--surface-container)',
              boxShadow: '0 0 0 1px color-mix(in srgb, var(--outline-variant) 55%, transparent)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--primary-container)',
                    color: 'var(--on-primary-container)',
                  }}
                >
                  <FileUp className="h-4 w-4" />
                </span>
                <div>
                  <h2
                    className="text-base font-semibold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Import Configuration
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Upload or paste existing rules, subagents, skills, or MCP files.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                aria-label="Close import modal"
                className="m3-focus inline-flex h-9 w-9 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--surface-container-high)',
                  color: 'var(--text-secondary)',
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Replace | Merge Mode Toggle */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Import Strategy
              </span>
              <div
                role="radiogroup"
                aria-label="Import strategy"
                className="inline-flex items-center gap-1 rounded-full p-1"
                style={{ backgroundColor: 'var(--surface-container-high)' }}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={importMode === 'replace'}
                  onClick={() => setImportMode('replace')}
                  className="m3-focus rounded-full px-3.5 py-1 text-xs font-semibold transition-colors duration-200"
                  style={
                    importMode === 'replace'
                      ? {
                          backgroundColor: 'var(--primary)',
                          color: 'var(--on-primary)',
                        }
                      : {
                          backgroundColor: 'transparent',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  Replace
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={importMode === 'merge'}
                  onClick={() => setImportMode('merge')}
                  className="m3-focus rounded-full px-3.5 py-1 text-xs font-semibold transition-colors duration-200"
                  style={
                    importMode === 'merge'
                      ? {
                          backgroundColor: 'var(--primary)',
                          color: 'var(--on-primary)',
                        }
                      : {
                          backgroundColor: 'transparent',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  Merge
                </button>
              </div>
            </div>

            {/* File Dropzone */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              aria-label="Upload configuration files"
              tabIndex={-1}
              accept=".md,.mdc,.json,.toml,.cursorrules,text/plain,application/json"
              className="hidden"
              onChange={(e) => {
                if (e.target.files) {
                  void processFileList(e.target.files);
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="m3-focus flex w-full flex-col items-center justify-center gap-2 rounded-2xl px-4 py-6 text-center transition-colors duration-200"
              style={{
                backgroundColor: 'var(--surface-container-high)',
                color: 'var(--text-primary)',
              }}
            >
              <Upload className="h-5 w-5" style={{ color: 'var(--primary)' }} />
              <span className="text-sm font-semibold">
                Click to select files or drag &amp; drop anywhere
              </span>
              <span className="font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                GEMINI.md · CLAUDE.md · AGENTS.md · .cursorrules · *.mdc · mcp_config.json · config.toml
              </span>
            </button>

            {/* Quick Paste Fallback */}
            <div className="mt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="import-paste-area"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Or paste file content directly
                </label>
                <select
                  aria-label="Pasted file type"
                  value={pasteFileName}
                  onChange={(e) => setPasteFileName(e.target.value)}
                  className="m3-input rounded-full px-3 py-1 font-mono text-xs"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {PASTE_FILE_OPTIONS.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                id="import-paste-area"
                rows={5}
                value={pasteContent}
                onChange={(e) => setPasteContent(e.target.value)}
                placeholder="Paste GEMINI.md, CLAUDE.md, mcp_config.json, config.toml..."
                className="m3-input m3-scroll w-full resize-y rounded-2xl px-4 py-3 font-mono text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--surface-container-high)',
                  color: 'var(--text-primary)',
                }}
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setImportOpen(false)}
                  className="m3-focus rounded-full px-4 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handlePasteImport}
                  disabled={!pasteContent.trim()}
                  className="m3-focus rounded-full px-5 py-2 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--on-primary)',
                  }}
                >
                  Parse &amp; {importMode === 'merge' ? 'Merge' : 'Import'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

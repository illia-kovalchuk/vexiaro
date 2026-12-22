import { useMemo, useRef, useState, type DragEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Check,
  CheckCircle2,
  FileCode2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { getTotalTokens } from '../generators';
import { convertConfigsToPlatform } from '../parsers/configConverter';
import type { ImportedFileInput } from '../parsers/configImporter';
import type {
  ImportMode,
  StudioConfig,
  TargetOS,
  TargetPlatform,
} from '../types/config';
import { validateGeneratedFiles } from '../validators/configValidator';
import { PreviewPanel } from './preview/PreviewPanel';

interface ConverterViewProps {
  defaultTargetPlatform: TargetPlatform;
  defaultOs: TargetOS;
  onOpenInStudio: (config: StudioConfig, mode: ImportMode) => void;
}

const PLATFORMS: Array<{ id: TargetPlatform; label: string }> = [
  { id: 'antigravity', label: 'Antigravity' },
  { id: 'claude-code', label: 'Claude Code' },
  { id: 'cursor', label: 'Cursor' },
  { id: 'codex', label: 'Codex' },
];

const OS_OPTIONS: Array<{ id: TargetOS; label: string }> = [
  { id: 'linux', label: 'Linux' },
  { id: 'macos', label: 'macOS' },
  { id: 'windows', label: 'Windows' },
];

const PASTE_FILE_OPTIONS = [
  'CLAUDE.md',
  'GEMINI.md',
  'AGENTS.md',
  'rule.mdc',
  'mcp_config.json',
  '.mcp.json',
  'config.toml',
] as const;

const PLATFORM_LABELS: Record<TargetPlatform | 'unknown', string> = {
  antigravity: 'Antigravity',
  'claude-code': 'Claude Code',
  cursor: 'Cursor',
  codex: 'Codex',
  unknown: 'Auto-detect',
};

const SAMPLE_CLAUDE_FILES: ImportedFileInput[] = [
  {
    name: 'CLAUDE.md',
    content: `# Acme Web Platform — Agent Rules

## Tech Stack
React 19, Vite, TypeScript, Tailwind CSS, PostgreSQL

## System Instructions
Write strict, clean TypeScript with zero unused variables. Prefer small pure modules in \`src/lib/\` and accessible semantic HTML components.

## Constraints
- Never commit .env files, tokens, or secrets.
- Always run \`npm run build\` and \`npm test\` before finishing.
`,
  },
  {
    name: '.mcp.json',
    content: JSON.stringify(
      {
        mcpServers: {
          context7: {
            command: 'npx',
            args: ['-y', '@upstash/context7-mcp@latest'],
          },
          github: {
            command: 'npx',
            args: ['-y', '@modelcontextprotocol/server-github'],
            env: {
              GITHUB_PERSONAL_ACCESS_TOKEN: '${GITHUB_PERSONAL_ACCESS_TOKEN}',
            },
          },
        },
      },
      null,
      2
    ),
  },
];

export function ConverterView({
  defaultTargetPlatform,
  defaultOs,
  onOpenInStudio,
}: ConverterViewProps) {
  const [sourceFiles, setSourceFiles] = useState<ImportedFileInput[]>([]);
  const [targetPlatform, setTargetPlatform] = useState<TargetPlatform>(
    defaultTargetPlatform === 'claude-code' ? 'codex' : defaultTargetPlatform
  );
  const [targetOs, setTargetOs] = useState<TargetOS>(defaultOs);
  const [pasteFileName, setPasteFileName] = useState<string>('CLAUDE.md');
  const [pasteContent, setPasteContent] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const report = useMemo(
    () =>
      sourceFiles.length > 0
        ? convertConfigsToPlatform(sourceFiles, targetPlatform, targetOs)
        : null,
    [sourceFiles, targetPlatform, targetOs]
  );

  const reportIssues = useMemo(
    () => (report ? validateGeneratedFiles(report.files) : []),
    [report]
  );

  const reportTotalTokens = useMemo(
    () => (report ? getTotalTokens(report.files) : 0),
    [report]
  );

  const addUploadedFiles = async (fileList: FileList | File[]) => {
    const arr = Array.from(fileList);
    if (arr.length === 0) return;
    const loaded = await Promise.all(
      arr.map(async (file) => ({
        name: file.webkitRelativePath || file.name,
        content: await file.text(),
      }))
    );
    setSourceFiles((prev) => {
      const byName = new Map(prev.map((f) => [f.name, f]));
      for (const item of loaded) {
        byName.set(item.name, item);
      }
      return Array.from(byName.values());
    });
  };

  const handleAddPasted = () => {
    const trimmed = pasteContent.trim();
    if (!trimmed) return;
    setSourceFiles((prev) => {
      const next = prev.filter((f) => f.name !== pasteFileName);
      return [...next, { name: pasteFileName, content: trimmed }];
    });
    setPasteContent('');
  };

  const handleRemoveFile = (name: string) => {
    setSourceFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void addUploadedFiles(e.dataTransfer.files);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 space-y-2">
        <div
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>Cross-Platform Converter</span>
        </div>
        <h1
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
          style={{ color: 'var(--text-primary)' }}
        >
          Config Converter
        </h1>
        <p
          className="max-w-2xl text-sm leading-relaxed sm:text-base"
          style={{ color: 'var(--text-secondary)' }}
        >
          Migrate existing agent rules, subagents, skills, and MCP configs between Google
          Antigravity, Claude Code, Cursor, and OpenAI Codex — 100% locally in your browser.
        </p>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* Left Column: Source Files & Target Controls */}
        <div className="space-y-6">
          {/* Source Upload & Paste Card */}
          <div
            className="rounded-3xl p-5 sm:p-6 transition-colors duration-200"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  className="text-base font-semibold tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  1. Source Config Files
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Upload or paste files from any supported IDE / CLI.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSourceFiles(SAMPLE_CLAUDE_FILES)}
                className="m3-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200"
                style={{
                  backgroundColor: 'var(--primary-container)',
                  color: 'var(--on-primary-container)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Load Sample CLAUDE.md</span>
              </button>
            </div>

            {/* Drag & Drop Zone */}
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
                  void addUploadedFiles(e.target.files);
                  e.target.value = '';
                }
              }}
            />
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className="rounded-2xl p-5 text-center transition-colors duration-200"
              style={{
                backgroundColor: 'var(--surface-container-high)',
                boxShadow: isDragging ? '0 0 0 2px var(--primary)' : 'none',
              }}
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="m3-focus flex w-full flex-col items-center gap-2 rounded-xl py-2"
              >
                <Upload className="h-5 w-5" style={{ color: 'var(--primary)' }} />
                <span
                  className="text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Drop files here or click to browse
                </span>
                <span
                  className="font-mono text-[11px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  CLAUDE.md · GEMINI.md · AGENTS.md · *.mdc · mcp_config.json · .mcp.json · config.toml
                </span>
              </button>
            </div>

            {/* Quick Paste */}
            <div className="mt-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="converter-paste-area"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Quick Paste
                </label>
                <select
                  aria-label="Select filename for pasted content"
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
                id="converter-paste-area"
                rows={4}
                value={pasteContent}
                onChange={(e) => setPasteContent(e.target.value)}
                placeholder="Paste CLAUDE.md, GEMINI.md, .mcp.json, or config.toml..."
                className="m3-input m3-scroll w-full resize-y rounded-2xl px-4 py-3 font-mono text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--surface-container-high)',
                  color: 'var(--text-primary)',
                }}
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAddPasted}
                  disabled={!pasteContent.trim()}
                  className="m3-focus inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200 disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--primary-container)',
                    color: 'var(--on-primary-container)',
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Pasted File</span>
                </button>
              </div>
            </div>

            {/* Loaded Source Files List */}
            {sourceFiles.length > 0 && (
              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Loaded Files ({sourceFiles.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSourceFiles([])}
                    className="m3-focus rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Clear all
                  </button>
                </div>

                <ul className="space-y-1.5">
                  {sourceFiles.map((file) => (
                    <li
                      key={file.name}
                      className="flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2"
                      style={{ backgroundColor: 'var(--surface-container-high)' }}
                    >
                      <span
                        className="inline-flex min-w-0 items-center gap-2 font-mono text-xs"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <FileCode2
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: 'var(--primary)' }}
                        />
                        <span className="truncate">{file.name}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(file.name)}
                        aria-label={`Remove ${file.name}`}
                        className="m3-focus inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: 'var(--surface-container)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Target Platform & OS Controls */}
          <div
            className="rounded-3xl p-5 sm:p-6 transition-colors duration-200"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            <h2
              className="mb-4 text-base font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              2. Target Format
            </h2>

            <div className="space-y-4">
              <div>
                <div
                  className="mb-2 text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Target Platform
                </div>
                <div
                  role="radiogroup"
                  aria-label="Converter target platform"
                  className="flex flex-wrap gap-2"
                >
                  {PLATFORMS.map((item) => {
                    const selected = targetPlatform === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setTargetPlatform(item.id)}
                        className="m3-focus inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200"
                        style={
                          selected
                            ? {
                                backgroundColor: 'var(--primary)',
                                color: 'var(--on-primary)',
                              }
                            : {
                                backgroundColor: 'var(--surface-container-high)',
                                color: 'var(--text-primary)',
                              }
                        }
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div
                  className="mb-2 text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Target OS (for MCP commands)
                </div>
                <div
                  role="radiogroup"
                  aria-label="Converter target OS"
                  className="inline-flex items-center gap-1 rounded-full p-1"
                  style={{ backgroundColor: 'var(--surface-container-high)' }}
                >
                  {OS_OPTIONS.map((item) => {
                    const selected = targetOs === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setTargetOs(item.id)}
                        className="m3-focus rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200"
                        style={
                          selected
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
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Conversion Report & Preview */}
        <div className="space-y-6">
          {!report ? (
            <div
              className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl p-8 text-center transition-colors duration-200"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <span
                className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--primary-container)',
                  color: 'var(--on-primary-container)',
                }}
              >
                <ArrowLeftRight className="h-5 w-5" />
              </span>
              <h2
                className="text-base font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Add source files to convert
              </h2>
              <p
                className="mt-1.5 max-w-sm text-xs leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                Drop a <span className="font-mono">CLAUDE.md</span>,{' '}
                <span className="font-mono">GEMINI.md</span>,{' '}
                <span className="font-mono">AGENTS.md</span>, or{' '}
                <span className="font-mono">mcp_config.json</span> on the left — or click{' '}
                <strong>Load Sample CLAUDE.md</strong> to try it instantly.
              </p>
            </div>
          ) : (
            <>
              {/* Conversion Summary Card */}
              <div
                className="rounded-3xl p-5 sm:p-6 transition-colors duration-200"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--surface-container-high)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {PLATFORM_LABELS[report.sourcePlatform]}
                    </span>
                    <ArrowRight
                      className="h-4 w-4"
                      style={{ color: 'var(--primary)' }}
                    />
                    <span
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--primary-container)',
                        color: 'var(--on-primary-container)',
                      }}
                    >
                      {PLATFORM_LABELS[report.targetPlatform]}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInStudio(report.convertedConfig, 'replace')
                      }
                      className="m3-focus rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: 'var(--primary)',
                        color: 'var(--on-primary)',
                      }}
                    >
                      Open in Studio (Replace)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInStudio(report.convertedConfig, 'merge')
                      }
                      className="m3-focus rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200"
                      style={{
                        backgroundColor: 'var(--surface-container-high)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      Merge into Studio
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  {report.preserved.length > 0 && (
                    <div
                      className="rounded-2xl p-3.5"
                      style={{ backgroundColor: 'var(--surface-container-high)' }}
                    >
                      <div
                        className="mb-1.5 inline-flex items-center gap-1.5 font-semibold"
                        style={{ color: 'var(--primary)' }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Preserved</span>
                      </div>
                      <ul
                        className="list-disc space-y-1 pl-5"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {report.preserved.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {report.adapted.length > 0 && (
                    <div
                      className="rounded-2xl p-3.5"
                      style={{ backgroundColor: 'var(--surface-container-high)' }}
                    >
                      <div
                        className="mb-1.5 font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        Adapted for {PLATFORM_LABELS[report.targetPlatform]}
                      </div>
                      <ul
                        className="list-disc space-y-1 pl-5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {report.adapted.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {report.warnings.length > 0 && (
                    <div
                      className="rounded-2xl p-3.5"
                      style={{
                        backgroundColor: 'var(--primary-container)',
                        color: 'var(--on-primary-container)',
                      }}
                    >
                      <div className="mb-1.5 inline-flex items-center gap-1.5 font-semibold">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>Warnings</span>
                      </div>
                      <ul className="list-disc space-y-1 pl-5">
                        {report.warnings.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Converted Files Preview */}
              <PreviewPanel
                files={report.files}
                totalTokens={reportTotalTokens}
                projectName={report.convertedConfig.rules.projectName}
                platform={report.targetPlatform}
                os={targetOs}
                issues={reportIssues}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}

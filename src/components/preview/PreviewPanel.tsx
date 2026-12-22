import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FileText,
  Gauge,
  Terminal,
} from 'lucide-react';
import { generateCliScript } from '../../generators/cliScript';
import { exportConfigAsZip } from '../../generators/zipExporter';
import type {
  CliShell,
  GeneratedFile,
  TargetOS,
  TargetPlatform,
} from '../../types/config';

interface PreviewPanelProps {
  files: GeneratedFile[];
  totalTokens: number;
  projectName: string;
  platform: TargetPlatform;
  os: TargetOS;
}

function getTabLabel(filePath: string): string {
  const parts = filePath.split('/');
  if (parts.length >= 2 && parts[parts.length - 1] === 'SKILL.md') {
    return `${parts[parts.length - 2]}/SKILL.md`;
  }
  return parts[parts.length - 1] || filePath;
}

async function copyTextToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

export function PreviewPanel({
  files,
  totalTokens,
  projectName,
  platform,
  os,
}: PreviewPanelProps) {
  const [activePath, setActivePath] = useState<string>(files[0]?.path ?? '');
  const [copied, setCopied] = useState(false);
  const [copiedCli, setCopiedCli] = useState<CliShell | null>(null);
  const [cliShell, setCliShell] = useState<CliShell>(
    os === 'windows' ? 'powershell' : 'bash'
  );
  const [exporting, setExporting] = useState(false);
  const [wrapMode, setWrapMode] = useState<'wrap' | 'scroll'>('wrap');

  // Sync default CLI shell when TargetOS changes
  useEffect(() => {
    setCliShell(os === 'windows' ? 'powershell' : 'bash');
  }, [os]);

  // Auto-select first valid tab when platform changes or active tab disappears
  useEffect(() => {
    if (files.length === 0) {
      setActivePath('');
      return;
    }
    const stillExists = files.some((file) => file.path === activePath);
    if (!stillExists) {
      setActivePath(files[0].path);
    }
  }, [files, activePath]);

  const activeFile = files.find((file) => file.path === activePath) ?? files[0];

  const handleCopy = async () => {
    if (!activeFile) return;
    await copyTextToClipboard(activeFile.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCliScript = async () => {
    if (files.length === 0) return;
    const script = generateCliScript(files, cliShell);
    await copyTextToClipboard(script);
    setCopiedCli(cliShell);
    window.setTimeout(() => setCopiedCli(null), 2000);
  };

  const handleExportZip = async () => {
    if (files.length === 0 || exporting) return;
    setExporting(true);
    try {
      await exportConfigAsZip(files, projectName, platform);
    } finally {
      setExporting(false);
    }
  };

  return (
    <aside
      aria-label="Live configuration preview and export"
      className="rounded-3xl p-5 sm:p-6 lg:sticky lg:top-24 transition-colors duration-200"
      style={{ backgroundColor: 'var(--surface-container)' }}
    >
      {/* Panel Header & Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            className="text-base font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Live Preview
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {files.length} {files.length === 1 ? 'file' : 'files'} ready for export
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!activeFile}
            className="m3-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors duration-200 disabled:opacity-50"
            style={{
              backgroundColor: copied
                ? 'var(--primary-container)'
                : 'var(--surface-container-high)',
              color: copied ? 'var(--on-primary-container)' : 'var(--text-primary)',
            }}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportZip}
            disabled={files.length === 0 || exporting}
            className="m3-focus inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--primary)',
              color: 'var(--on-primary)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{exporting ? 'Exporting...' : 'Export .zip'}</span>
          </button>
        </div>
      </div>

      {/* One-Command CLI Script Bar */}
      <div
        className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2 transition-colors duration-200"
        style={{ backgroundColor: 'var(--surface-container-high)' }}
      >
        <div
          role="radiogroup"
          aria-label="CLI script shell"
          className="inline-flex items-center gap-1 rounded-full p-0.5"
          style={{ backgroundColor: 'var(--surface-container)' }}
        >
          <button
            type="button"
            role="radio"
            aria-checked={cliShell === 'bash'}
            onClick={() => setCliShell('bash')}
            className="m3-focus rounded-full px-3 py-1 text-[11px] font-semibold transition-colors duration-200"
            style={
              cliShell === 'bash'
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
            Bash
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={cliShell === 'powershell'}
            onClick={() => setCliShell('powershell')}
            className="m3-focus rounded-full px-3 py-1 text-[11px] font-semibold transition-colors duration-200"
            style={
              cliShell === 'powershell'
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
            PowerShell
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopyCliScript}
          disabled={files.length === 0}
          className="m3-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 disabled:opacity-50"
          style={{
            backgroundColor: copiedCli
              ? 'var(--primary)'
              : 'var(--primary-container)',
            color: copiedCli
              ? 'var(--on-primary)'
              : 'var(--on-primary-container)',
          }}
        >
          {copiedCli ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>{copiedCli === 'powershell' ? 'Copied PS1' : 'Copied Bash'}</span>
            </>
          ) : (
            <>
              <Terminal className="h-3.5 w-3.5" />
              <span>CLI Script</span>
            </>
          )}
        </button>
      </div>

      {/* Context Size / Token Indicator */}
      <div
        className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-xs transition-colors duration-200"
        style={{ backgroundColor: 'var(--surface-container-high)' }}
      >
        <span
          className="inline-flex items-center gap-1.5 font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Gauge className="h-3.5 w-3.5" style={{ color: 'var(--primary)' }} />
          <span>Context size</span>
        </span>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          {activeFile && (
            <span
              className="rounded-full px-2.5 py-0.5 font-semibold"
              style={{
                backgroundColor: 'var(--surface-container)',
                color: 'var(--text-primary)',
              }}
            >
              File: ~{activeFile.tokens.toLocaleString()} tokens
            </span>
          )}
          <span
            className="rounded-full px-2.5 py-0.5 font-semibold"
            style={{
              backgroundColor: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
            }}
          >
            Total: ~{totalTokens.toLocaleString()} tokens ({files.length})
          </span>
        </div>
      </div>

      {/* File Tabs */}
      <div
        role="tablist"
        aria-label="Generated configuration files"
        className="m3-scroll mt-4 flex items-center gap-1.5 overflow-x-auto pb-2"
      >
        {files.map((file) => {
          const isSelected = activeFile?.path === file.path;
          const tabLabel = getTabLabel(file.path);
          const isCodeFile = file.language === 'json' || file.language === 'toml';
          return (
            <button
              key={file.path}
              type="button"
              role="tab"
              aria-selected={isSelected}
              title={file.path}
              onClick={() => setActivePath(file.path)}
              className="m3-focus inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors duration-200"
              style={
                isSelected
                  ? {
                      backgroundColor: 'var(--primary-container)',
                      color: 'var(--on-primary-container)',
                    }
                  : {
                      backgroundColor: 'var(--surface-container-high)',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              {isCodeFile ? (
                <FileCode2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <FileText className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{tabLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Code Preview Block */}
      <div
        className="mt-2.5 overflow-hidden rounded-2xl transition-colors duration-200"
        style={{ backgroundColor: 'var(--surface-container-high)' }}
      >
        {activeFile ? (
          <>
            <div
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11px]"
              style={{
                borderBottom:
                  '1px solid color-mix(in srgb, var(--outline-variant) 55%, transparent)',
                color: 'var(--text-secondary)',
              }}
            >
              <span
                className="min-w-0 truncate font-mono font-medium"
                style={{ color: 'var(--text-primary)' }}
                title={activeFile.path}
              >
                {activeFile.path}
              </span>

              <div className="flex shrink-0 items-center gap-2">
                <span className="font-mono uppercase tracking-wider">
                  {activeFile.language}
                </span>

                {/* Wrap / Scroll Segmented Toggle */}
                <div
                  role="radiogroup"
                  aria-label="Code preview line wrapping"
                  className="inline-flex items-center gap-0.5 rounded-full p-0.5"
                  style={{ backgroundColor: 'var(--surface-container)' }}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={wrapMode === 'wrap'}
                    onClick={() => setWrapMode('wrap')}
                    className="m3-focus rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors duration-200"
                    style={
                      wrapMode === 'wrap'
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
                    Wrap
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={wrapMode === 'scroll'}
                    onClick={() => setWrapMode('scroll')}
                    className="m3-focus rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors duration-200"
                    style={
                      wrapMode === 'scroll'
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
                    Scroll
                  </button>
                </div>
              </div>
            </div>

            <pre
              className={`m3-scroll max-h-[58vh] overflow-y-auto p-4 font-mono text-xs leading-relaxed ${
                wrapMode === 'wrap'
                  ? 'whitespace-pre-wrap break-words'
                  : 'whitespace-pre overflow-x-auto'
              }`}
              style={{ color: 'var(--text-primary)' }}
            >
              <code>{activeFile.content}</code>
            </pre>
          </>
        ) : (
          <div className="p-6 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
            No generated files to preview.
          </div>
        )}
      </div>
    </aside>
  );
}

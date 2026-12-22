import { useEffect, useState } from 'react';
import { Check, Copy, Download, FileCode2, FileText, Gauge } from 'lucide-react';
import { exportConfigAsZip } from '../../generators/zipExporter';
import type { GeneratedFile, TargetPlatform } from '../../types/config';

interface PreviewPanelProps {
  files: GeneratedFile[];
  totalTokens: number;
  projectName: string;
  platform: TargetPlatform;
}

export function PreviewPanel({
  files,
  totalTokens,
  projectName,
  platform,
}: PreviewPanelProps) {
  const [activePath, setActivePath] = useState<string>(files[0]?.path ?? '');
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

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
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for non-secure contexts
      const textarea = document.createElement('textarea');
      textarea.value = activeFile.content;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!activeFile}
            className="m3-focus inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200 disabled:opacity-50"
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

      {/* Context Size / Token Indicator */}
      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-xs transition-colors duration-200"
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
        className="m3-scroll mt-4 flex items-center gap-1.5 overflow-x-auto pb-1.5"
      >
        {files.map((file) => {
          const isSelected = activeFile?.path === file.path;
          const shortName = file.path.split('/').pop() || file.path;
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
              {file.language === 'json' ? (
                <FileCode2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <FileText className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Code Preview Block */}
      <div
        className="mt-3 overflow-hidden rounded-2xl transition-colors duration-200"
        style={{ backgroundColor: 'var(--surface-container-high)' }}
      >
        {activeFile ? (
          <>
            <div
              className="flex items-center justify-between gap-2 px-4 py-2.5 text-[11px]"
              style={{
                borderBottom:
                  '1px solid color-mix(in srgb, var(--outline-variant) 55%, transparent)',
                color: 'var(--text-secondary)',
              }}
            >
              <span className="truncate font-mono font-medium" style={{ color: 'var(--text-primary)' }}>
                {activeFile.path}
              </span>
              <span className="shrink-0 uppercase tracking-wider">{activeFile.language}</span>
            </div>
            <pre
              className="m3-scroll max-h-[58vh] overflow-auto p-4 font-mono text-xs leading-relaxed"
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

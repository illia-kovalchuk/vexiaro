import { useCallback, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Header } from './components/Header';
import { McpHubView } from './components/McpHubView';
import { StudioView } from './components/StudioView';
import { TemplatesView } from './components/TemplatesView';
import { generateFiles, getTotalTokens } from './generators';
import { useStudioConfig } from './hooks/useStudioConfig';
import { useTheme } from './hooks/useTheme';
import type { NavSection, StudioTemplate } from './types/config';
import { buildShareUrl, encodeConfigToHash } from './utils/shareUrl';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    config,
    loadedFromShareUrl,
    clearShareBanner,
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
  } = useStudioConfig();

  const [activeSection, setActiveSection] = useState<NavSection>('studio');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const files = useMemo(() => generateFiles(config), [config]);
  const totalTokens = useMemo(() => getTotalTokens(files), [files]);

  const handleUseTemplate = (template: StudioTemplate) => {
    applyTemplate(template);
    setActiveSection('studio');
  };

  const handleShare = useCallback(async () => {
    const hash = encodeConfigToHash(config);
    const shareUrl = buildShareUrl(config);

    try {
      window.history.replaceState(null, '', hash);
    } catch {
      // Ignore history API restrictions
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    const msg = 'Share link copied to clipboard!';
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2500);
  }, [config]);

  return (
    <div
      className="flex min-h-screen flex-col transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg)',
        color: 'var(--text-primary)',
      }}
    >
      <Header
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        theme={theme}
        onToggleTheme={toggleTheme}
        onShare={handleShare}
        enabledMcpCount={config.enabledMcpIds.length}
      />

      <main className="flex-1">
        {activeSection === 'studio' && (
          <StudioView
            config={config}
            files={files}
            totalTokens={totalTokens}
            loadedFromShareUrl={loadedFromShareUrl}
            onClearShareBanner={clearShareBanner}
            onSetPlatform={setPlatform}
            onSetOS={setOS}
            onUpdateRules={updateRules}
            onAddSubagent={addSubagent}
            onUpdateSubagent={updateSubagent}
            onRemoveSubagent={removeSubagent}
            onAddSkill={addSkill}
            onUpdateSkill={updateSkill}
            onRemoveSkill={removeSkill}
            onToggleMcp={toggleMcp}
            onConnectNode={connectNode}
            onDisconnectNode={disconnectNode}
            onApplyImport={applyImport}
            onResetConfig={resetConfig}
            onOpenMcpHub={() => setActiveSection('mcp-hub')}
          />
        )}

        {activeSection === 'templates' && (
          <TemplatesView onUseTemplate={handleUseTemplate} />
        )}

        {activeSection === 'mcp-hub' && (
          <McpHubView
            os={config.os}
            enabledMcpIds={config.enabledMcpIds}
            onChangeOS={setOS}
            onToggleMcp={toggleMcp}
            onOpenStudio={() => setActiveSection('studio')}
          />
        )}
      </main>

      <footer
        className="mt-10 py-6 text-center text-xs transition-colors duration-200"
        style={{
          color: 'var(--text-secondary)',
          borderTop: '1px solid color-mix(in srgb, var(--outline-variant) 40%, transparent)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          100% client-side · Open-source · No data leaves your browser
        </div>
      </footer>

      {/* Floating Bottom-Right M3 Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-colors duration-200"
          style={{
            backgroundColor: 'var(--primary)',
            color: 'var(--on-primary)',
          }}
        >
          <Check className="h-4 w-4" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

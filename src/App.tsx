import { useCallback, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { ConverterView } from './components/ConverterView';
import { Header } from './components/Header';
import { McpHubView } from './components/McpHubView';
import { StudioView } from './components/StudioView';
import { TemplatesView } from './components/TemplatesView';
import {
  applyFileOverrides,
  generateFiles,
  getTotalTokens,
} from './generators';
import { useRoute } from './hooks/useRoute';
import { useStudioConfig } from './hooks/useStudioConfig';
import { useTheme } from './hooks/useTheme';
import type { ImportMode, StudioConfig, StudioTemplate } from './types/config';
import { buildShareUrl, encodeConfigToHash } from './utils/shareUrl';
import { validateGeneratedFiles } from './validators/configValidator';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { section, navigate } = useRoute();
  const {
    config,
    fileOverrides,
    pendingSharedConfig,
    loadedFromShareUrl,
    acceptSharedConfig,
    dismissSharedConfig,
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
    loadFullConfig,
    applyTemplate,
    resetConfig,
    setFileOverride,
    revertFileOverride,
  } = useStudioConfig();

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const files = useMemo(
    () => applyFileOverrides(generateFiles(config), fileOverrides),
    [config, fileOverrides]
  );
  const totalTokens = useMemo(() => getTotalTokens(files), [files]);
  const validationIssues = useMemo(() => validateGeneratedFiles(files), [files]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2500);
  }, []);

  const handleUseTemplate = (template: StudioTemplate) => {
    applyTemplate(template);
    navigate('studio');
  };

  const handleOpenConvertedInStudio = (
    nextConfig: StudioConfig,
    mode: ImportMode
  ) => {
    loadFullConfig(nextConfig, mode);
    navigate('studio');
    showToast(
      mode === 'merge'
        ? 'Merged converted config into Studio'
        : 'Loaded converted config in Studio'
    );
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

    showToast('Share link copied to clipboard!');
  }, [config, showToast]);

  return (
    <div
      className="flex min-h-screen flex-col transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg)',
        color: 'var(--text-primary)',
      }}
    >
      <Analytics />
      <SpeedInsights />
      <Header
        activeSection={section}
        onSelectSection={navigate}
        theme={theme}
        onToggleTheme={toggleTheme}
        onShare={handleShare}
        enabledMcpCount={config.enabledMcpIds.length}
      />

      <main className="flex-1">
        {section === 'studio' && (
          <StudioView
            config={config}
            files={files}
            totalTokens={totalTokens}
            validationIssues={validationIssues}
            pendingSharedConfig={pendingSharedConfig}
            loadedFromShareUrl={loadedFromShareUrl}
            onAcceptSharedConfig={acceptSharedConfig}
            onDismissSharedConfig={dismissSharedConfig}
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
            onSetFileOverride={setFileOverride}
            onRevertFileOverride={revertFileOverride}
            onResetConfig={resetConfig}
            onOpenMcpHub={() => navigate('mcp-hub')}
          />
        )}

        {section === 'templates' && (
          <TemplatesView onUseTemplate={handleUseTemplate} />
        )}

        {section === 'mcp-hub' && (
          <McpHubView
            os={config.os}
            enabledMcpIds={config.enabledMcpIds}
            onChangeOS={setOS}
            onToggleMcp={toggleMcp}
            onOpenStudio={() => navigate('studio')}
          />
        )}

        {section === 'converter' && (
          <ConverterView
            defaultTargetPlatform={config.platform}
            defaultOs={config.os}
            onOpenInStudio={handleOpenConvertedInStudio}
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

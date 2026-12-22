import { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { McpHubView } from './components/McpHubView';
import { StudioView } from './components/StudioView';
import { TemplatesView } from './components/TemplatesView';
import { generateFiles, getTotalTokens } from './generators';
import { useStudioConfig } from './hooks/useStudioConfig';
import { useTheme } from './hooks/useTheme';
import type { NavSection, StudioTemplate } from './types/config';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const {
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
  } = useStudioConfig();

  const [activeSection, setActiveSection] = useState<NavSection>('studio');

  const files = useMemo(() => generateFiles(config), [config]);
  const totalTokens = useMemo(() => getTotalTokens(files), [files]);

  const handleUseTemplate = (template: StudioTemplate) => {
    applyTemplate(template);
    setActiveSection('studio');
  };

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
        enabledMcpCount={config.enabledMcpIds.length}
      />

      <main className="flex-1">
        {activeSection === 'studio' && (
          <StudioView
            config={config}
            files={files}
            totalTokens={totalTokens}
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
    </div>
  );
}

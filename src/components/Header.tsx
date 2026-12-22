import {
  ExternalLink,
  Layers,
  Moon,
  Plug,
  Share2,
  Sliders,
  Sun,
} from 'lucide-react';
import { GITHUB_URL } from '../config/site';
import type { NavSection, ThemeMode } from '../types/config';
import { Logo } from './Logo';

interface HeaderProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onShare: () => void;
  enabledMcpCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof Sliders;
}> = [
  { id: 'studio', label: 'Studio', icon: Sliders },
  { id: 'templates', label: 'Templates', icon: Layers },
  { id: 'mcp-hub', label: 'MCP Hub', icon: Plug },
];

export function Header({
  activeSection,
  onSelectSection,
  theme,
  onToggleTheme,
  onShare,
  enabledMcpCount,
}: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 backdrop-blur-md transition-colors duration-200"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg) 88%, transparent)',
        borderBottom: '1px solid color-mix(in srgb, var(--outline-variant) 45%, transparent)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectSection('studio')}
            className="m3-focus rounded-2xl py-1 pr-2 text-left transition-opacity hover:opacity-90"
            aria-label="Go to Vexiaro Studio"
          >
            <Logo />
          </button>

          {/* Desktop Navigation Pills */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full p-1 md:flex transition-colors duration-200"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectSection(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="m3-focus inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200"
                  style={
                    isActive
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
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  {id === 'mcp-hub' && enabledMcpCount > 0 && (
                    <span
                      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold"
                      style={
                        isActive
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
                      {enabledMcpCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onShare}
              className="m3-focus inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors duration-200 sm:px-4"
              style={{
                backgroundColor: 'var(--primary-container)',
                color: 'var(--on-primary-container)',
              }}
              aria-label="Copy shareable configuration link"
              title="Copy Share Link"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">Share</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="m3-focus inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200"
              style={{
                backgroundColor: 'var(--surface-container)',
                color: 'var(--text-primary)',
              }}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
            >
              {theme === 'light' ? (
                <Moon className="h-[18px] w-[18px]" />
              ) : (
                <Sun className="h-[18px] w-[18px]" />
              )}
            </button>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="m3-focus inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-medium transition-colors duration-200 sm:px-4"
              style={{
                backgroundColor: 'var(--surface-container)',
                color: 'var(--text-primary)',
              }}
            >
              <span className="hidden sm:inline">GitHub</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <nav
          aria-label="Mobile navigation"
          className="flex items-center gap-1.5 pb-3 md:hidden"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                aria-current={isActive ? 'page' : undefined}
                className="m3-focus flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors duration-200"
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--primary-container)',
                        color: 'var(--on-primary-container)',
                      }
                    : {
                        backgroundColor: 'var(--surface-container)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
                {id === 'mcp-hub' && enabledMcpCount > 0 && (
                  <span
                    className="inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold"
                    style={
                      isActive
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
                    {enabledMcpCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

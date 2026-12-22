import { useCallback, useEffect, useState } from 'react';
import type { NavSection } from '../types/config';

const SECTION_TO_PATH: Record<NavSection, string> = {
  studio: '/',
  templates: '/templates',
  'mcp-hub': '/mcp-hub',
  converter: '/converter',
};

const SECTION_TITLES: Record<NavSection, string> = {
  studio: 'Vexiaro Studio — Visual AI Agent & MCP Config Builder',
  templates: 'Starter Templates — Vexiaro Studio',
  'mcp-hub': 'MCP Hub (16 Presets) — Vexiaro Studio',
  converter: 'Config Converter — Vexiaro Studio',
};

export function pathToSection(pathname: string): NavSection {
  const clean = pathname.replace(/\/+$/, '') || '/';
  switch (clean) {
    case '/templates':
      return 'templates';
    case '/mcp-hub':
      return 'mcp-hub';
    case '/converter':
      return 'converter';
    case '/':
    default:
      return 'studio';
  }
}

export function sectionToPath(section: NavSection): string {
  return SECTION_TO_PATH[section];
}

export function useRoute() {
  const [section, setSection] = useState<NavSection>(() =>
    typeof window !== 'undefined' ? pathToSection(window.location.pathname) : 'studio'
  );

  useEffect(() => {
    document.title = SECTION_TITLES[section];
  }, [section]);

  useEffect(() => {
    const onPopState = () => {
      setSection(pathToSection(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((next: NavSection) => {
    setSection(next);
    if (typeof window === 'undefined') return;
    const targetPath = SECTION_TO_PATH[next];
    if (window.location.pathname !== targetPath) {
      try {
        window.history.pushState(null, '', targetPath);
      } catch {
        // Ignore history restrictions
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { section, navigate };
}

import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

interface RouteSeoMeta {
  route: string;
  title: string;
  description: string;
  heading: string;
  summary: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function seoPrerenderPlugin(siteUrl: string): Plugin {
  const routes: RouteSeoMeta[] = [
    {
      route: '/templates',
      title: 'Starter Templates — Vexiaro Studio',
      description:
        '1-click AI agent configuration templates for Indie Game Dev (Godot + Blender), Embedded ESP32, Web Fullstack (React + Vite), and Cybersecurity / Linux Scripts.',
      heading: 'Starter Templates for AI Coding Agents',
      summary:
        'Load ready-to-use CLAUDE.md, GEMINI.md, AGENTS.md, and Cursor .mdc presets for Godot + Blender, ESP32 PlatformIO, React + Vite Fullstack, and Linux Security scripts.',
    },
    {
      route: '/mcp-hub',
      title: 'MCP Hub (16 OS-Aware Presets) — Vexiaro Studio',
      description:
        'Generate valid mcp.json, mcp_config.json, and Codex config.toml entries for 16 popular MCP servers on Windows, macOS, and Linux (GitHub, Vercel, Context7, Playwright, Blender, Supabase, Postgres, Figma, and more).',
      heading: 'MCP Hub — 16 Pre-Configured MCP Servers for Windows, macOS & Linux',
      summary:
        'Browse and toggle Blender, Context7, GitHub, Vercel, Filesystem, Playwright, PostgreSQL, SQLite, Supabase, Fetch, Memory, Sequential Thinking, Docker, Figma, Linear, and Brave Search MCP presets.',
    },
    {
      route: '/converter',
      title: 'Convert CLAUDE.md, Cursor .mdc & AGENTS.md — Vexiaro Studio',
      description:
        'Instant client-side converter between CLAUDE.md, GEMINI.md, Cursor .cursorrules / .mdc, OpenAI Codex AGENTS.md, mcp.json, and config.toml.',
      heading: 'Cross-Platform AI Agent Config Converter',
      summary:
        'Drop or paste CLAUDE.md, GEMINI.md, AGENTS.md, .cursor/rules/*.mdc, mcp_config.json, or .codex/config.toml to convert between Antigravity, Claude Code, Cursor, and OpenAI Codex.',
    },
  ];

  return {
    name: 'vexiaro-seo-prerender',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const indexAsset = bundle['index.html'];
      if (!indexAsset || indexAsset.type !== 'asset') return;
      const baseHtml = String(indexAsset.source);

      for (const page of routes) {
        const canonical = `${siteUrl}${page.route}`;
        const safeTitle = escapeHtml(page.title);
        const safeDesc = escapeHtml(page.description);

        const html = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
            `<meta name="description" content="${safeDesc}" />`
          )
          .replace(
            /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
            `<link rel="canonical" href="${canonical}" />`
          )
          .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
            `<meta property="og:url" content="${canonical}" />`
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
            `<meta property="og:title" content="${safeTitle}" />`
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
            `<meta property="og:description" content="${safeDesc}" />`
          )
          .replace(
            /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/>/,
            `<meta name="twitter:url" content="${canonical}" />`
          )
          .replace(
            /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
            `<meta name="twitter:title" content="${safeTitle}" />`
          )
          .replace(
            /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
            `<meta name="twitter:description" content="${safeDesc}" />`
          )
          .replace(
            /<noscript>[\s\S]*?<\/noscript>/,
            `<noscript><main style="max-width:760px;margin:48px auto;padding:0 20px;font-family:system-ui,sans-serif;line-height:1.6;"><h1>${escapeHtml(page.heading)}</h1><p>${escapeHtml(page.summary)}</p><nav><a href="/">Studio</a> · <a href="/templates">Starter Templates</a> · <a href="/mcp-hub">MCP Hub</a> · <a href="/converter">Config Converter</a></nav></main></noscript>`
          );

        const fileName = `${page.route.replace(/^\//, '')}/index.html`;
        this.emitFile({
          type: 'asset',
          fileName,
          source: html,
        });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const siteUrl = (env.VITE_SITE_URL || 'https://www.vexiaro.dev').replace(/\/+$/, '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'html-site-url-transform',
        transformIndexHtml(html) {
          return html.replace(/__SITE_URL__/g, siteUrl);
        },
      },
      seoPrerenderPlugin(siteUrl),
    ],
  };
});

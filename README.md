# Vexiaro Studio

[![Live Demo](https://img.shields.io/badge/Live-www.vexiaro.dev-266A43?style=flat-square)](https://www.vexiaro.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-8BD8A3?style=flat-square)](./LICENSE)
[![Stack](https://img.shields.io/badge/Vite_+_React_19_+_TS-181E1A?style=flat-square)](https://vite.dev)
[![Tests](https://img.shields.io/badge/Tests-Vitest-266A43?style=flat-square)](./src/__tests__)

**Vexiaro Studio** is an open-source, **100% client-side** visual builder and cross-platform converter for AI coding agent rules, subagents, skills, and MCP server configurations.

No backend, no database, no login — everything runs locally in your browser.

![Vexiaro Studio Preview](./public/og-image.png)

**Live App:** [https://www.vexiaro.dev](https://www.vexiaro.dev)

---

## Supported Platforms

| Platform | Generated Files |
| :--- | :--- |
| **Google Antigravity** | `GEMINI.md`, `.agents/agents/<name>.md`, `.agents/skills/<name>/SKILL.md`, `.agents/mcp_config.json` |
| **Claude Code** | `CLAUDE.md`, `.claude/agents/<name>.md`, `.claude/skills/<name>/SKILL.md`, `.mcp.json` |
| **Cursor** | `.cursor/rules/<name>.mdc`, `.cursor/mcp.json` (with `${env:VAR}` interpolation) |
| **OpenAI Codex** | `AGENTS.md`, `.codex/skills/<name>/SKILL.md`, `.codex/config.toml` (with `env_vars` forwarding) |

---

## Key Features

- **Visual Form View & Lazy Node Graph (`/`)**: Switch between structured forms and an interactive `@xyflow/react` Node Canvas (lazy-loaded) with custom Material 3 nodes, bidirectional edge connections, auto-layout, and a slide-in Inspector Drawer.
- **Cross-Platform Config Converter (`/converter`)**: Drop or paste existing `CLAUDE.md`, `GEMINI.md`, `AGENTS.md`, `.cursor/rules/*.mdc`, `mcp_config.json`, `.mcp.json`, or `.codex/config.toml` files and convert them to any other platform with a Preserved / Adapted diff report.
- **Editable Live Preview & Real-Time Linter**: Edit any generated file directly in Live Preview (with per-file Revert), inspect approximate token counts (ASCII + Cyrillic-aware), and run live JSON, TOML, YAML frontmatter, and Codex 32 KiB size checks.
- **16 OS-Aware MCP Presets (`/mcp-hub`)**: Blender, Context7, GitHub, Vercel, Filesystem, Playwright, PostgreSQL, SQLite, Supabase, Fetch, Memory, Sequential Thinking, Docker, Figma, Linear, and Brave Search — automatically formatted for **Linux**, **macOS**, and **Windows** (`cmd /c`).
- **4 Starter Templates (`/templates`)**: *Indie Game Dev (Godot + Blender)*, *Embedded / ESP32*, *Web Fullstack (React + Vite)*, and *Cybersecurity / Linux Scripts*.
- **One-Click Export & Share**: Download a structured `.zip` bundle, copy a ready-to-run **Bash** or **PowerShell** CLI setup script, or share your entire workspace via a compressed `#cfg=...` URL (`lz-string`).
- **Material 3 (Mint / Sage) Design**: Tonal Light (`Airy Mint`) and Dark (`Tonal Dark`) themes with zero-flash initial load.

---

## Local Development

```bash
npm install
npm run dev
```

## Tests & Production Build

```bash
npm test
npm run build
npm run preview
```

## Configuration & Deployment

Set `VITE_SITE_URL` if deploying to a custom domain (defaults to `https://www.vexiaro.dev`):

```bash
VITE_SITE_URL=https://www.vexiaro.dev
```

See [DEPLOY.md](./DEPLOY.md) for Vercel + Name.com / Cloudflare DNS setup instructions, and [CONTRIBUTING.md](./CONTRIBUTING.md) if you want to contribute.

## License

[MIT](./LICENSE) © 2026 Illia Kovalchuk

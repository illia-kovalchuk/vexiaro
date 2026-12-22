# Vexiaro Studio

Open-source, 100% client-side visual builder for AI agent rules, subagents, skills, and MCP (`mcp_config.json`) configurations targeting **Google Antigravity**, **Claude Code**, and **Cursor**.

No backend, no database, no login — everything runs locally in your browser and persists via `localStorage`.

## Features

- **Multi-platform export:**
  - **Google Antigravity:** `GEMINI.md`, `.agents/agents/<name>.md`, `.agents/skills/<name>.md`, `.agents/mcp_config.json`
  - **Claude Code:** `CLAUDE.md`, `.claude/agents/<name>.md`, `.mcp.json`
  - **Cursor:** `.cursor/rules/<name>.mdc`, `.cursor/mcp.json`
- **4 starter templates:** *Indie Game Dev (Godot + Blender)*, *Embedded / ESP32*, *Web Fullstack (React + Vite)*, and *Cybersecurity / Linux Scripts*.
- **MCP Hub:** One-click presets (*Blender*, *Context7*, *Vercel*, *GitHub*, *Filesystem*) with OS-aware command generation (`Linux` / `macOS` / `Windows`).
- **Live Preview & `.zip` Export:** Instant file tabs, approximate token counter (per file and total), one-click Copy, and in-browser `.zip` bundling via `JSZip`.
- **Material 3 (Mint / Sage) Design:** Tonal Light (`Airy Mint`) and Dark (`Tonal Dark`) themes with zero-flash initial load.

## Tech Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- `lucide-react` icons
- `jszip` client-side archive generation

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Configuration

Set `VITE_SITE_URL` if deploying to a custom domain (defaults to `https://vexiaro.dev`):

```bash
VITE_SITE_URL=https://vexiaro.dev
```

See [DEPLOY.md](./DEPLOY.md) for deployment instructions on Vercel with Name.com / Cloudflare DNS.

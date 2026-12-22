# Contributing to Vexiaro Studio

Thanks for your interest in contributing to **Vexiaro Studio**! Contributions of new MCP presets, starter templates, platform generators, bug fixes, and documentation improvements are always welcome.

## Development Setup

```bash
git clone https://github.com/illia-kovalchuk/vexiaro.git
cd vexiaro
npm install
npm run dev
```

## Running Tests & Production Build

Before opening a pull request, make sure both the unit test suite and production build pass cleanly:

```bash
npm test
npm run build
```

## Good Ways to Contribute

- **Add an MCP preset:** Edit `src/data/mcpPresets.ts` with verified Linux, macOS, and Windows command configurations (no hardcoded secrets — use `${VAR}` placeholders for env vars).
- **Add a starter template:** Add a realistic stack preset to `src/data/templates.ts`.
- **Improve parsers & validators:** Extend `src/parsers/configImporter.ts`, `src/parsers/configConverter.ts`, or `src/validators/configValidator.ts` with corresponding tests in `src/__tests__/`.

## Design Guidelines

- Keep the app **100% client-side** (no backend, no tracking cookies, no login walls).
- Follow the existing **Material 3 (Mint / Sage)** tonal design system in `src/styles/theme.css` (Light `Airy Mint` and Dark `Tonal Dark`).
- Keep heavy dependencies lazy-loaded (`React.lazy` + `Suspense`) to preserve fast load times.

## Pull Request Process

1. Create a feature branch from `main` (e.g. `feat/add-mcp-preset`).
2. Keep commits focused and clear.
3. Run `npm test && npm run build`.
4. Open a Pull Request describing what changed and why.

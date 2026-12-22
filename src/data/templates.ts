import type { StudioConfig, StudioTemplate } from '../types/config';

export const DEFAULT_CONFIG: StudioConfig = {
  platform: 'antigravity',
  os: 'linux',
  rules: {
    projectName: 'vexiaro-app',
    techStack: 'Vite, React 19, TypeScript, Tailwind CSS',
    systemInstructions:
      'Write clean, strongly typed TypeScript code. Prefer modular components, zero-runtime-overhead patterns, and accessible semantic HTML. Keep functions small and pure where possible.',
    constraints:
      '- Never commit secrets, .env files, or API keys.\n- Do not add heavy UI frameworks when lightweight CSS/Tailwind suffices.\n- Always run `npm run build` to verify TypeScript and bundle integrity before finishing.',
  },
  subagents: [
    {
      id: 'sub-ui-designer',
      name: 'ui-designer',
      description:
        'Owns visual design, Material 3 surfaces, responsive layouts, and SVG iconography.',
      role: 'UI/UX Frontend Designer',
      model: 'claude-sonnet-4-5',
      instructions:
        'Focus strictly on layout, typography, spacing, and theme tokens. Do not alter business logic, data schemas, or build configs.',
      isSubagent: true,
    },
  ],
  skills: [
    {
      id: 'skill-pre-commit',
      name: 'pre-commit-check',
      triggerWhen:
        'Before creating a git commit or when the user asks to verify changes before pushing.',
      instructions:
        '1. Detect the project stack and run typecheck + production build.\n2. Scan staged diffs for accidental secrets, tokens, or debug logs.\n3. Summarize pass/fail status concisely.',
    },
  ],
  enabledMcpIds: ['context7', 'github'],
};

export const STUDIO_TEMPLATES: StudioTemplate[] = [
  {
    id: 'indie-game-dev',
    name: 'Indie Game Dev',
    subtitle: 'Godot 4 + Blender',
    description:
      'Structured AI workflow for 3D indie games with GDScript architecture, shader optimization, and live Blender MCP asset iteration.',
    tags: ['Godot 4', 'GDScript', 'Blender MCP', '3D Assets'],
    config: {
      platform: 'antigravity',
      os: 'windows',
      rules: {
        projectName: 'Echoes of Moss',
        techStack: 'Godot 4.4 (GDScript, GLSL Shaders), Blender 4.x (Python bpy)',
        systemInstructions:
          'Follow strict Godot 4 typed GDScript (`var speed: float = 6.0`). Favor composition with child nodes and signals over deep inheritance trees. Keep physics updates inside `_physics_process(delta)` and decouple UI via an EventBus autoload.',
        constraints:
          '- Never modify `.import` or `.godot/` cache directories directly.\n- Keep draw calls low; reuse StandardMaterial3D resources and trim sheets.\n- Export Blender meshes as `.glb` with applied scale (1,1,1) and Y-up orientation.',
      },
      subagents: [
        {
          id: 'sub-godot-gameplay',
          name: 'gameplay-architect',
          description:
            'Designs state machines, character controllers, combat feel, and Godot scene trees.',
          role: 'Gameplay Systems Engineer',
          model: 'gemini-2.5-pro',
          instructions:
            'Implement deterministic state machines using Resource-backed configs. Document exported `@export` parameters clearly so designers can tune values in the Inspector.',
          isSubagent: true,
        },
        {
          id: 'sub-blender-ta',
          name: 'blender-tech-artist',
          description:
            'Automates low-poly mesh generation, UV checks, and glTF export scripts via Blender MCP.',
          role: '3D Technical Artist',
          model: 'claude-sonnet-4-5',
          instructions:
            'Inspect active Blender scenes before editing. Enforce clean quad topology, non-overlapping UVs, and proper origin placement at mesh base.',
          isSubagent: true,
        },
      ],
      skills: [
        {
          id: 'skill-glb-export',
          name: 'godot-glb-checklist',
          triggerWhen:
            'When preparing or validating 3D models from Blender for import into Godot 4.',
          instructions:
            '1. Verify transforms are applied (`Ctrl+A` Scale & Rotation).\n2. Check face orientation (no inverted normals).\n3. Confirm polycount budget and LOD naming (`-lod0`, `-col`).\n4. Export `.glb` with embedded PBR textures.',
        },
      ],
      enabledMcpIds: ['blender', 'filesystem'],
    },
  },
  {
    id: 'embedded-esp32',
    name: 'Embedded / ESP32',
    subtitle: 'PlatformIO + C++ / FreeRTOS',
    description:
      'Hardware-aware agent setup for ESP32 firmware, pinout validation, low-power sleep budgets, and deterministic C++ memory management.',
    tags: ['ESP32', 'PlatformIO', 'FreeRTOS', 'C++'],
    config: {
      platform: 'antigravity',
      os: 'linux',
      rules: {
        projectName: 'ESP32 Sensor Node',
        techStack: 'ESP-IDF / PlatformIO, C++17, FreeRTOS, I2C/SPI/LoRa',
        systemInstructions:
          'Write deterministic, allocation-free embedded C++. Prefer fixed-size buffers (`std::array`, `snprintf`) over `String` or dynamic `malloc`. Isolate HAL drivers from application logic and check every peripheral return code (`esp_err_t`).',
        constraints:
          '- Never block inside ISRs; defer work to FreeRTOS queues or task notifications.\n- Verify ESP32 strapping pins (GPIO0, GPIO2, GPIO12, GPIO15) before assigning peripherals.\n- Keep Wi-Fi/BLE credentials strictly in local untracked `secrets.h`.',
      },
      subagents: [
        {
          id: 'sub-firmware-reviewer',
          name: 'firmware-auditor',
          description:
            'Reviews ISR safety, stack sizes, watchdog timers, and peripheral bus timing.',
          role: 'Embedded Firmware Reviewer',
          model: 'claude-sonnet-4-5',
          instructions:
            'Check for race conditions across FreeRTOS tasks, missing `volatile` qualifiers, unbounded loops without `vTaskDelay`, and potential brownout current spikes.',
          isSubagent: true,
        },
      ],
      skills: [
        {
          id: 'skill-pinout-check',
          name: 'esp32-pinout-audit',
          triggerWhen:
            'Whenever assigning GPIOs, editing `pins.h`, or integrating a new I2C/SPI/UART sensor.',
          instructions:
            '1. Check datasheet pin mux conflicts (ADC2 vs Wi-Fi, input-only GPIO34-39).\n2. Confirm external pull-ups on I2C SDA/SCL lines.\n3. Verify 3.3V logic-level compatibility with all connected modules.',
        },
      ],
      enabledMcpIds: ['context7', 'filesystem'],
    },
  },
  {
    id: 'web-fullstack',
    name: 'Web Fullstack',
    subtitle: 'React + Vite + TypeScript',
    description:
      'Modern frontend & serverless deployment workflow with strict TypeScript, component separation, Context7 live docs, and Vercel MCP.',
    tags: ['React', 'Vite', 'TypeScript', 'Vercel'],
    config: {
      platform: 'claude-code',
      os: 'macos',
      rules: {
        projectName: 'SaaS Dashboard',
        techStack: 'React 19, Vite, TypeScript, Tailwind CSS, Vercel Functions',
        systemInstructions:
          'Build accessible, keyboard-navigable React components with strict TypeScript types. Separate pure domain logic (`src/lib/`, `src/generators/`) from presentational UI components. Use CSS variables for theming and avoid layout shifts.',
        constraints:
          '- Never expose server secrets in `VITE_*` client environment variables.\n- Avoid unnecessary third-party packages; verify bundle size impact.\n- Run `tsc -b` and `npm run build` after any structural refactor.',
      },
      subagents: [
        {
          id: 'sub-frontend-ui',
          name: 'ui-engineer',
          description:
            'Crafts responsive Tailwind components, accessible forms, and micro-interactions.',
          role: 'Frontend UI Specialist',
          model: 'claude-sonnet-4-5',
          instructions:
            'Use semantic HTML, ARIA attributes where needed, and consistent spacing tokens. Ensure mobile breakpoints work down to 360px.',
          isSubagent: true,
        },
        {
          id: 'sub-release-ops',
          name: 'deploy-checker',
          description:
            'Validates Vercel config, security headers, SEO tags, and preview deployments.',
          role: 'Release & Deployment Engineer',
          model: 'gemini-2.5-flash',
          instructions:
            'Verify `vercel.json` rewrites, HTTP security headers, Open Graph metadata, and clean build logs before promoting to production.',
          isSubagent: true,
        },
      ],
      skills: [
        {
          id: 'skill-perf-audit',
          name: 'bundle-and-vitals-check',
          triggerWhen:
            'Before shipping a new route, heavy dependency, or landing page section.',
          instructions:
            '1. Inspect Vite build chunk sizes.\n2. Lazy-load non-critical views or heavy libraries.\n3. Verify images/SVGs have explicit dimensions and zero console warnings.',
        },
      ],
      enabledMcpIds: ['context7', 'vercel', 'github'],
    },
  },
  {
    id: 'cybersec-linux',
    name: 'Cybersecurity / Linux Scripts',
    subtitle: 'Bash + Python + Hardening',
    description:
      'Defensive security engineering and POSIX/Linux automation with strict safety rails, idempotent scripts, and static analysis checks.',
    tags: ['Linux', 'Bash', 'Python', 'Hardening'],
    config: {
      platform: 'cursor',
      os: 'linux',
      rules: {
        projectName: 'Linux Audit Toolkit',
        techStack: 'Bash (POSIX/GNU), Python 3.12, systemd, nftables, OpenSSH',
        systemInstructions:
          'Write defensive, auditable, idempotent Linux automation scripts. Always start Bash scripts with `set -euo pipefail`, quote all variable expansions (`"$var"`), and support `--dry-run` mode for any system-mutating action.',
        constraints:
          '- Never execute destructive commands (`rm -rf`, disk wipes, firewall flush) without explicit interactive confirmation.\n- Never hardcode credentials, SSH keys, or tokens.\n- Log all privileged actions to stderr/syslog with timestamps.',
      },
      subagents: [
        {
          id: 'sub-sec-auditor',
          name: 'script-hardener',
          description:
            'Audits shell and Python scripts for injection flaws, race conditions, and least-privilege violations.',
          role: 'Defensive Security Reviewer',
          model: 'claude-sonnet-4-5',
          instructions:
            'Flag unquoted expansions, `eval` usage, predictable `/tmp` paths (use `mktemp`), overly broad `chmod` permissions, and missing input validation.',
          isSubagent: true,
        },
      ],
      skills: [
        {
          id: 'skill-shellcheck',
          name: 'posix-script-verify',
          triggerWhen:
            'After creating or editing any `.sh`, `.bash`, or systemd unit file.',
          instructions:
            '1. Run `shellcheck` on modified shell scripts.\n2. Verify `--dry-run` and exit codes on error paths.\n3. Confirm least-privilege execution (no unnecessary `sudo`).',
        },
      ],
      enabledMcpIds: ['filesystem', 'github'],
    },
  },
];

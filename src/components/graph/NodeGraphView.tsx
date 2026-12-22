import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
  type NodeTypes,
  type OnNodeDrag,
  type OnNodesChange,
  type IsValidConnection,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Bot,
  Cpu,
  LayoutGrid,
  Maximize2,
  Plug,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { getMcpPresetById } from '../../data/mcpPresets';
import type {
  ProjectRules,
  SkillConfig,
  StudioConfig,
  SubagentConfig,
  TargetOS,
  TargetPlatform,
} from '../../types/config';

export interface NodeGraphViewProps {
  config: StudioConfig;
  onUpdateRules: (patch: Partial<ProjectRules>) => void;
  onAddSubagent: () => string;
  onUpdateSubagent: (id: string, patch: Partial<Omit<SubagentConfig, 'id'>>) => void;
  onRemoveSubagent: (id: string) => void;
  onAddSkill: () => string;
  onUpdateSkill: (id: string, patch: Partial<Omit<SkillConfig, 'id'>>) => void;
  onRemoveSkill: (id: string) => void;
  onToggleMcp: (mcpId: string) => void;
  onConnectNode: (
    ownerId: string,
    targetKind: 'skill' | 'mcp',
    targetId: string
  ) => void;
  onDisconnectNode: (
    ownerId: string,
    targetKind: 'skill' | 'mcp',
    targetId: string
  ) => void;
}

const PLATFORM_LABELS: Record<TargetPlatform, string> = {
  antigravity: 'Antigravity',
  'claude-code': 'Claude Code',
  cursor: 'Cursor',
  codex: 'Codex',
};

const OS_LABELS: Record<TargetOS, string> = {
  linux: 'Linux',
  macos: 'macOS',
  windows: 'Windows',
};

interface OrchestratorNodeData extends Record<string, unknown> {
  projectName: string;
  platform: TargetPlatform;
  techStack: string;
}

interface SubagentNodeData extends Record<string, unknown> {
  name: string;
  role: string;
  model: string;
}

interface SkillNodeData extends Record<string, unknown> {
  name: string;
  triggerWhen: string;
}

interface McpNodeData extends Record<string, unknown> {
  name: string;
  category: string;
  os: TargetOS;
}

type OrchestratorRFNode = Node<OrchestratorNodeData, 'orchestrator'>;
type SubagentRFNode = Node<SubagentNodeData, 'subagent'>;
type SkillRFNode = Node<SkillNodeData, 'skill'>;
type McpRFNode = Node<McpNodeData, 'mcp'>;
type VexiaroNode = OrchestratorRFNode | SubagentRFNode | SkillRFNode | McpRFNode;

function OrchestratorNode({ data, selected }: NodeProps<OrchestratorRFNode>) {
  return (
    <div
      className="w-[270px] rounded-3xl p-4 transition-colors duration-200"
      style={{
        backgroundColor: 'var(--surface-container)',
        boxShadow: selected ? '0 0 0 2.5px var(--primary)' : 'none',
      }}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <Cpu className="h-3.5 w-3.5" />
          <span>Orchestrator</span>
        </span>
        <span
          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--surface-container-high)',
            color: 'var(--text-primary)',
          }}
        >
          {PLATFORM_LABELS[data.platform]}
        </span>
      </div>

      <div
        className="truncate text-sm font-semibold tracking-tight"
        style={{ color: 'var(--text-primary)' }}
      >
        {data.projectName.trim() || 'Untitled Project'}
      </div>
      <div
        className="mt-1 line-clamp-2 text-[11px] leading-relaxed"
        style={{ color: 'var(--text-secondary)' }}
      >
        {data.techStack.trim() || 'Main project rules & system instructions'}
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

function SubagentNode({ data, selected }: NodeProps<SubagentRFNode>) {
  return (
    <div
      className="w-[235px] rounded-3xl p-4 transition-colors duration-200"
      style={{
        backgroundColor: 'var(--surface-container)',
        boxShadow: selected ? '0 0 0 2.5px var(--primary)' : 'none',
      }}
    >
      <Handle type="target" position={Position.Top} />

      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <Bot className="h-3 w-3" />
          <span>Subagent</span>
        </span>
        {data.model && (
          <span
            className="max-w-[110px] truncate rounded-full px-2 py-0.5 font-mono text-[10px] font-medium"
            style={{
              backgroundColor: 'var(--surface-container-high)',
              color: 'var(--text-secondary)',
            }}
            title={data.model}
          >
            {data.model}
          </span>
        )}
      </div>

      <div
        className="truncate font-mono text-xs font-semibold"
        style={{ color: 'var(--text-primary)' }}
      >
        {data.name.trim() || 'unnamed-agent'}
      </div>
      <div
        className="mt-0.5 truncate text-[11px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        {data.role.trim() || 'Domain Specialist'}
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

function SkillNode({ data, selected }: NodeProps<SkillRFNode>) {
  return (
    <div
      className="w-[220px] rounded-3xl p-3.5 transition-colors duration-200"
      style={{
        backgroundColor: 'var(--surface-container-high)',
        boxShadow: selected ? '0 0 0 2.5px var(--primary)' : 'none',
      }}
    >
      <Handle type="target" position={Position.Top} />

      <div className="mb-1.5 flex items-center gap-1.5">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <Sparkles className="h-3 w-3" />
          <span>Skill</span>
        </span>
      </div>

      <div
        className="truncate font-mono text-xs font-semibold"
        style={{ color: 'var(--text-primary)' }}
      >
        {data.name.trim() || 'unnamed-skill'}
      </div>
      <div
        className="mt-1 line-clamp-2 text-[11px] leading-snug"
        style={{ color: 'var(--text-secondary)' }}
      >
        {data.triggerWhen.trim() || 'No trigger defined'}
      </div>
    </div>
  );
}

function McpNode({ data, selected }: NodeProps<McpRFNode>) {
  return (
    <div
      className="w-[220px] rounded-3xl p-3.5 transition-colors duration-200"
      style={{
        backgroundColor: 'var(--surface-container-high)',
        boxShadow: selected ? '0 0 0 2.5px var(--primary)' : 'none',
      }}
    >
      <Handle type="target" position={Position.Top} />

      <div className="mb-1.5 flex items-center justify-between gap-1.5">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <Plug className="h-3 w-3" />
          <span>MCP</span>
        </span>
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
          style={{
            backgroundColor: 'var(--surface-container)',
            color: 'var(--text-secondary)',
          }}
        >
          {OS_LABELS[data.os]}
        </span>
      </div>

      <div
        className="truncate text-xs font-semibold"
        style={{ color: 'var(--text-primary)' }}
      >
        {data.name}
      </div>
      <div
        className="mt-0.5 truncate text-[11px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        {data.category}
      </div>
    </div>
  );
}

const NODE_TYPES: NodeTypes = {
  orchestrator: OrchestratorNode,
  subagent: SubagentNode,
  skill: SkillNode,
  mcp: McpNode,
};

function computeDefaultPositions(config: StudioConfig): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};

  const subCount = config.subagents.length;
  const bottomItems = [
    ...config.skills.map((s) => `skill:${s.id}`),
    ...config.enabledMcpIds.map((id) => `mcp:${id}`),
  ];

  const subSpacing = 270;
  const bottomSpacing = 250;

  const subRowWidth = Math.max(0, (subCount - 1) * subSpacing);
  const bottomRowWidth = Math.max(0, (bottomItems.length - 1) * bottomSpacing);
  const centerX = Math.max(subRowWidth, bottomRowWidth, 540) / 2;

  positions['orchestrator'] = { x: centerX - 135, y: 24 };

  config.subagents.forEach((sub, i) => {
    const startX = centerX - subRowWidth / 2 - 117;
    positions[`subagent:${sub.id}`] = { x: startX + i * subSpacing, y: 205 };
  });

  const bottomY = subCount > 0 ? 395 : 230;
  bottomItems.forEach((nodeId, i) => {
    const startX = centerX - bottomRowWidth / 2 - 110;
    positions[nodeId] = { x: startX + i * bottomSpacing, y: bottomY };
  });

  return positions;
}

function parseOwnerNodeId(nodeId: string): string | null {
  if (nodeId === 'orchestrator') return 'orchestrator';
  if (nodeId.startsWith('subagent:')) return nodeId.slice('subagent:'.length);
  return null;
}

function parseTargetNodeId(
  nodeId: string
): { kind: 'skill' | 'mcp'; id: string } | null {
  if (nodeId.startsWith('skill:')) {
    return { kind: 'skill', id: nodeId.slice('skill:'.length) };
  }
  if (nodeId.startsWith('mcp:')) {
    return { kind: 'mcp', id: nodeId.slice('mcp:'.length) };
  }
  return null;
}

function GraphCanvasInner({
  config,
  onUpdateRules,
  onAddSubagent,
  onUpdateSubagent,
  onRemoveSubagent,
  onAddSkill,
  onUpdateSkill,
  onRemoveSkill,
  onToggleMcp,
  onConnectNode,
  onDisconnectNode,
}: NodeGraphViewProps) {
  const { fitView } = useReactFlow();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const manualPositionsRef = useRef<Record<string, { x: number; y: number }>>({});
  const [nodes, setNodes] = useState<VexiaroNode[]>([]);

  // Synchronize React Flow nodes from StudioConfig while preserving dragged coordinates
  useEffect(() => {
    const defaults = computeDefaultPositions(config);
    const nextNodes: VexiaroNode[] = [
      {
        id: 'orchestrator',
        type: 'orchestrator',
        position: manualPositionsRef.current['orchestrator'] ?? defaults['orchestrator'],
        data: {
          projectName: config.rules.projectName,
          platform: config.platform,
          techStack: config.rules.techStack,
        },
        selected: selectedNodeId === 'orchestrator',
      },
      ...config.subagents.map((sub): SubagentRFNode => {
        const nodeId = `subagent:${sub.id}`;
        return {
          id: nodeId,
          type: 'subagent',
          position: manualPositionsRef.current[nodeId] ?? defaults[nodeId],
          data: {
            name: sub.name,
            role: sub.role,
            model: sub.model,
          },
          selected: selectedNodeId === nodeId,
        };
      }),
      ...config.skills.map((skill): SkillRFNode => {
        const nodeId = `skill:${skill.id}`;
        return {
          id: nodeId,
          type: 'skill',
          position: manualPositionsRef.current[nodeId] ?? defaults[nodeId],
          data: {
            name: skill.name,
            triggerWhen: skill.triggerWhen,
          },
          selected: selectedNodeId === nodeId,
        };
      }),
      ...config.enabledMcpIds.map((mcpId): McpRFNode => {
        const nodeId = `mcp:${mcpId}`;
        const preset = getMcpPresetById(mcpId);
        return {
          id: nodeId,
          type: 'mcp',
          position: manualPositionsRef.current[nodeId] ?? defaults[nodeId],
          data: {
            name: preset?.name ?? mcpId,
            category: preset?.category ?? 'MCP Server',
            os: config.os,
          },
          selected: selectedNodeId === nodeId,
        };
      }),
    ];

    // Prune stale manual positions for nodes that no longer exist
    const validIds = new Set(nextNodes.map((n) => n.id));
    for (const key of Object.keys(manualPositionsRef.current)) {
      if (!validIds.has(key)) {
        delete manualPositionsRef.current[key];
      }
    }

    setNodes(nextNodes);

    // Clear selection if selected node was removed
    if (selectedNodeId && !nextNodes.some((n) => n.id === selectedNodeId)) {
      setSelectedNodeId(null);
    }
  }, [config, selectedNodeId]);

  // Build edges from config relationships
  const edges = useMemo<Edge[]>(() => {
    const result: Edge[] = [];
    const validSubagentIds = new Set(config.subagents.map((s) => s.id));

    for (const sub of config.subagents) {
      result.push({
        id: `e-orchestrator-subagent:${sub.id}`,
        source: 'orchestrator',
        target: `subagent:${sub.id}`,
        animated: false,
        deletable: false,
      });
    }

    for (const skill of config.skills) {
      const owners = config.skillLinks?.[skill.id] ?? ['orchestrator'];
      for (const ownerId of owners) {
        if (ownerId !== 'orchestrator' && !validSubagentIds.has(ownerId)) continue;
        const sourceId = ownerId === 'orchestrator' ? 'orchestrator' : `subagent:${ownerId}`;
        result.push({
          id: `e-${sourceId}-skill:${skill.id}`,
          source: sourceId,
          target: `skill:${skill.id}`,
          animated: true,
        });
      }
    }

    for (const mcpId of config.enabledMcpIds) {
      const owners = config.mcpLinks?.[mcpId] ?? ['orchestrator'];
      for (const ownerId of owners) {
        if (ownerId !== 'orchestrator' && !validSubagentIds.has(ownerId)) continue;
        const sourceId = ownerId === 'orchestrator' ? 'orchestrator' : `subagent:${ownerId}`;
        result.push({
          id: `e-${sourceId}-mcp:${mcpId}`,
          source: sourceId,
          target: `mcp:${mcpId}`,
          animated: true,
        });
      }
    }

    return result;
  }, [config]);

  const handleNodesChange: OnNodesChange<VexiaroNode> = useCallback((changes) => {
    setNodes((prev) => changes.applyTo(prev));
  }, []);

  const handleNodeDragStop: OnNodeDrag<VexiaroNode> = useCallback(
    (_event, node) => {
      manualPositionsRef.current[node.id] = node.position;
    },
    []
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      const ownerId = parseOwnerNodeId(connection.source);
      const target = parseTargetNodeId(connection.target);
      if (!ownerId || !target) return;
      onConnectNode(ownerId, target.kind, target.id);
    },
    [onConnectNode]
  );

  const isValidConnection: IsValidConnection = useCallback((connection) => {
    if (!connection.source || !connection.target) return false;
    return (
      parseOwnerNodeId(connection.source) !== null &&
      parseTargetNodeId(connection.target) !== null
    );
  }, []);

  const handleEdgesDelete = useCallback(
    (deletedEdges: Edge[]) => {
      for (const edge of deletedEdges) {
        const ownerId = parseOwnerNodeId(edge.source);
        const target = parseTargetNodeId(edge.target);
        if (!ownerId || !target) continue;
        onDisconnectNode(ownerId, target.kind, target.id);
      }
    },
    [onDisconnectNode]
  );

  const handleAutoLayout = useCallback(() => {
    manualPositionsRef.current = {};
    const defaults = computeDefaultPositions(config);
    setNodes((prev) =>
      prev.map((node) => ({
        ...node,
        position: defaults[node.id] ?? node.position,
      }))
    );
    window.requestAnimationFrame(() => {
      fitView({ padding: 0.2, duration: 250 });
    });
  }, [config, fitView]);

  const handleFitView = useCallback(() => {
    fitView({ padding: 0.2, duration: 250 });
  }, [fitView]);

  const handleAddSubagentClick = () => {
    const newId = onAddSubagent();
    setSelectedNodeId(`subagent:${newId}`);
  };

  const handleAddSkillClick = () => {
    const newId = onAddSkill();
    setSelectedNodeId(`skill:${newId}`);
  };

  // Resolve selected entity for Inspector Drawer
  const selectedSubagent =
    selectedNodeId?.startsWith('subagent:')
      ? config.subagents.find((s) => s.id === selectedNodeId.slice('subagent:'.length))
      : undefined;

  const selectedSkill =
    selectedNodeId?.startsWith('skill:')
      ? config.skills.find((s) => s.id === selectedNodeId.slice('skill:'.length))
      : undefined;

  const selectedMcpId =
    selectedNodeId?.startsWith('mcp:')
      ? selectedNodeId.slice('mcp:'.length)
      : undefined;
  const selectedMcpPreset = selectedMcpId ? getMcpPresetById(selectedMcpId) : undefined;

  const ownerOptions: Array<{ id: string; label: string }> = [
    { id: 'orchestrator', label: 'Orchestrator (Main)' },
    ...config.subagents.map((s) => ({
      id: s.id,
      label: s.name.trim() || 'unnamed-agent',
    })),
  ];

  return (
    <div
      className="vexiaro-flow relative h-[640px] w-full overflow-hidden rounded-3xl transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg)',
        boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--outline-variant) 45%, transparent)',
      }}
    >
      {/* Floating M3 Toolbar */}
      <div
        className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-1.5 rounded-full p-1.5 backdrop-blur-md transition-colors duration-200"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--surface-container) 88%, transparent)',
        }}
      >
        <button
          type="button"
          onClick={handleAddSubagentClick}
          className="m3-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Subagent</span>
        </button>

        <button
          type="button"
          onClick={handleAddSkillClick}
          className="m3-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200"
          style={{
            backgroundColor: 'var(--primary-container)',
            color: 'var(--on-primary-container)',
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Skill</span>
        </button>

        <button
          type="button"
          onClick={handleAutoLayout}
          className="m3-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200"
          style={{
            backgroundColor: 'var(--surface-container-high)',
            color: 'var(--text-primary)',
          }}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span>Auto-layout</span>
        </button>

        <button
          type="button"
          onClick={handleFitView}
          className="m3-focus inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200"
          style={{
            backgroundColor: 'var(--surface-container-high)',
            color: 'var(--text-primary)',
          }}
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Fit View</span>
        </button>
      </div>

      {/* Helper hint pill */}
      {!selectedNodeId && (
        <div
          className="pointer-events-none absolute bottom-4 left-16 z-10 hidden rounded-full px-3.5 py-1.5 text-[11px] font-medium backdrop-blur-md sm:block"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface-container) 86%, transparent)',
            color: 'var(--text-secondary)',
          }}
        >
          Click any node to inspect &amp; edit · Drag handles to link Skills or MCPs to Subagents
        </div>
      )}

      {/* React Flow Canvas */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        onNodesChange={handleNodesChange}
        onNodeDragStop={handleNodeDragStop}
        onConnect={handleConnect}
        isValidConnection={isValidConnection}
        onEdgesDelete={handleEdgesDelete}
        deleteKeyCode={null}
        onNodeClick={(_event, node) => setSelectedNodeId(node.id)}
        onPaneClick={() => setSelectedNodeId(null)}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.35}
        maxZoom={1.6}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.4}
          color="var(--outline-variant)"
        />
        <Controls showInteractive={false} />
      </ReactFlow>

      {/* Inspector Drawer */}
      {selectedNodeId && (
        <aside
          aria-label="Node inspector"
          className="m3-scroll absolute top-4 right-4 bottom-4 z-20 flex w-[calc(100%-2rem)] max-w-[330px] flex-col overflow-y-auto rounded-3xl p-5 backdrop-blur-md transition-colors duration-200"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface-container) 96%, transparent)',
            boxShadow: '0 0 0 1px color-mix(in srgb, var(--outline-variant) 55%, transparent)',
          }}
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--primary-container)',
                color: 'var(--on-primary-container)',
              }}
            >
              {selectedNodeId === 'orchestrator' && 'Orchestrator Rules'}
              {selectedSubagent && 'Edit Subagent'}
              {selectedSkill && 'Edit Skill'}
              {selectedMcpId && 'MCP Server'}
            </span>
            <button
              type="button"
              onClick={() => setSelectedNodeId(null)}
              aria-label="Close inspector"
              className="m3-focus inline-flex h-8 w-8 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--surface-container-high)',
                color: 'var(--text-secondary)',
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Orchestrator Inspector */}
          {selectedNodeId === 'orchestrator' && (
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="graph-project-name"
                  className="mb-1 block text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Project Name
                </label>
                <input
                  id="graph-project-name"
                  type="text"
                  value={config.rules.projectName}
                  onChange={(e) => onUpdateRules({ projectName: e.target.value })}
                  className="m3-input w-full rounded-2xl px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="graph-tech-stack"
                  className="mb-1 block text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Tech Stack
                </label>
                <input
                  id="graph-tech-stack"
                  type="text"
                  value={config.rules.techStack}
                  onChange={(e) => onUpdateRules({ techStack: e.target.value })}
                  className="m3-input w-full rounded-2xl px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="graph-system-instructions"
                  className="mb-1 block text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  System Instructions
                </label>
                <textarea
                  id="graph-system-instructions"
                  rows={4}
                  value={config.rules.systemInstructions}
                  onChange={(e) => onUpdateRules({ systemInstructions: e.target.value })}
                  className="m3-input m3-scroll w-full resize-y rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="graph-constraints"
                  className="mb-1 block text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Constraints
                </label>
                <textarea
                  id="graph-constraints"
                  rows={4}
                  value={config.rules.constraints}
                  onChange={(e) => onUpdateRules({ constraints: e.target.value })}
                  className="m3-input m3-scroll w-full resize-y rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>
          )}

          {/* Subagent Inspector */}
          {selectedSubagent && (
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="graph-sub-name"
                  className="mb-1 block text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Name (slug)
                </label>
                <input
                  id="graph-sub-name"
                  type="text"
                  value={selectedSubagent.name}
                  onChange={(e) =>
                    onUpdateSubagent(selectedSubagent.id, { name: e.target.value })
                  }
                  className="m3-input w-full rounded-2xl px-3.5 py-2.5 font-mono text-xs"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="graph-sub-role"
                    className="mb-1 block text-[11px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Role
                  </label>
                  <input
                    id="graph-sub-role"
                    type="text"
                    value={selectedSubagent.role}
                    onChange={(e) =>
                      onUpdateSubagent(selectedSubagent.id, { role: e.target.value })
                    }
                    className="m3-input w-full rounded-2xl px-3 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--surface-container-high)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="graph-sub-model"
                    className="mb-1 block text-[11px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Model
                  </label>
                  <input
                    id="graph-sub-model"
                    type="text"
                    value={selectedSubagent.model}
                    onChange={(e) =>
                      onUpdateSubagent(selectedSubagent.id, { model: e.target.value })
                    }
                    className="m3-input w-full rounded-2xl px-3 py-2 font-mono text-xs"
                    style={{
                      backgroundColor: 'var(--surface-container-high)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="graph-sub-desc"
                  className="mb-1 block text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Description
                </label>
                <input
                  id="graph-sub-desc"
                  type="text"
                  value={selectedSubagent.description}
                  onChange={(e) =>
                    onUpdateSubagent(selectedSubagent.id, { description: e.target.value })
                  }
                  className="m3-input w-full rounded-2xl px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="graph-sub-inst"
                  className="mb-1 block text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  System Instructions
                </label>
                <textarea
                  id="graph-sub-inst"
                  rows={4}
                  value={selectedSubagent.instructions}
                  onChange={(e) =>
                    onUpdateSubagent(selectedSubagent.id, { instructions: e.target.value })
                  }
                  className="m3-input m3-scroll w-full resize-y rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={selectedSubagent.isSubagent}
                  onChange={(e) =>
                    onUpdateSubagent(selectedSubagent.id, { isSubagent: e.target.checked })
                  }
                  className="h-4 w-4 rounded"
                  style={{ accentColor: 'var(--primary)' }}
                />
                <span className="font-mono" style={{ color: 'var(--text-primary)' }}>
                  subagent: true
                </span>
              </label>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onRemoveSubagent(selectedSubagent.id);
                    setSelectedNodeId(null);
                  }}
                  className="m3-focus inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Subagent</span>
                </button>
              </div>
            </div>
          )}

          {/* Skill Inspector */}
          {selectedSkill && (
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="graph-skill-name"
                  className="mb-1 block text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Skill Name
                </label>
                <input
                  id="graph-skill-name"
                  type="text"
                  value={selectedSkill.name}
                  onChange={(e) =>
                    onUpdateSkill(selectedSkill.id, { name: e.target.value })
                  }
                  className="m3-input w-full rounded-2xl px-3.5 py-2.5 font-mono text-xs"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="graph-skill-trigger"
                  className="mb-1 block text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  When to Apply
                </label>
                <input
                  id="graph-skill-trigger"
                  type="text"
                  value={selectedSkill.triggerWhen}
                  onChange={(e) =>
                    onUpdateSkill(selectedSkill.id, { triggerWhen: e.target.value })
                  }
                  className="m3-input w-full rounded-2xl px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="graph-skill-inst"
                  className="mb-1 block text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Instructions
                </label>
                <textarea
                  id="graph-skill-inst"
                  rows={4}
                  value={selectedSkill.instructions}
                  onChange={(e) =>
                    onUpdateSkill(selectedSkill.id, { instructions: e.target.value })
                  }
                  className="m3-input m3-scroll w-full resize-y rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              {/* Linked Owners */}
              <div>
                <div
                  className="mb-1.5 text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Linked Agents
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ownerOptions.map((owner) => {
                    const currentOwners =
                      config.skillLinks?.[selectedSkill.id] ?? ['orchestrator'];
                    const isLinked = currentOwners.includes(owner.id);
                    return (
                      <button
                        key={owner.id}
                        type="button"
                        onClick={() =>
                          isLinked
                            ? onDisconnectNode(owner.id, 'skill', selectedSkill.id)
                            : onConnectNode(owner.id, 'skill', selectedSkill.id)
                        }
                        className="m3-focus rounded-full px-3 py-1 text-[11px] font-semibold transition-colors duration-200"
                        style={
                          isLinked
                            ? {
                                backgroundColor: 'var(--primary)',
                                color: 'var(--on-primary)',
                              }
                            : {
                                backgroundColor: 'var(--surface-container-high)',
                                color: 'var(--text-secondary)',
                              }
                        }
                      >
                        {owner.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onRemoveSkill(selectedSkill.id);
                    setSelectedNodeId(null);
                  }}
                  className="m3-focus inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Skill</span>
                </button>
              </div>
            </div>
          )}

          {/* MCP Inspector */}
          {selectedMcpId && (
            <div className="space-y-3.5">
              <div>
                <h3
                  className="text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {selectedMcpPreset?.name ?? selectedMcpId}
                </h3>
                {selectedMcpPreset && (
                  <p
                    className="mt-1 text-xs leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {selectedMcpPreset.description}
                  </p>
                )}
              </div>

              {selectedMcpPreset && (
                <div
                  className="rounded-2xl p-3"
                  style={{ backgroundColor: 'var(--surface-container-high)' }}
                >
                  <div
                    className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Command ({OS_LABELS[config.os]})
                  </div>
                  <pre
                    className="m3-scroll overflow-x-auto pb-1 font-mono text-[11px] leading-relaxed"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <code>
                      {JSON.stringify(selectedMcpPreset.getConfig(config.os), null, 2)}
                    </code>
                  </pre>
                </div>
              )}

              {/* Linked Owners */}
              <div>
                <div
                  className="mb-1.5 text-[11px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Linked Agents
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ownerOptions.map((owner) => {
                    const currentOwners =
                      config.mcpLinks?.[selectedMcpId] ?? ['orchestrator'];
                    const isLinked = currentOwners.includes(owner.id);
                    return (
                      <button
                        key={owner.id}
                        type="button"
                        onClick={() =>
                          isLinked
                            ? onDisconnectNode(owner.id, 'mcp', selectedMcpId)
                            : onConnectNode(owner.id, 'mcp', selectedMcpId)
                        }
                        className="m3-focus rounded-full px-3 py-1 text-[11px] font-semibold transition-colors duration-200"
                        style={
                          isLinked
                            ? {
                                backgroundColor: 'var(--primary)',
                                color: 'var(--on-primary)',
                              }
                            : {
                                backgroundColor: 'var(--surface-container-high)',
                                color: 'var(--text-secondary)',
                              }
                        }
                      >
                        {owner.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onToggleMcp(selectedMcpId);
                    setSelectedNodeId(null);
                  }}
                  className="m3-focus inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200"
                  style={{
                    backgroundColor: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove MCP Server</span>
                </button>
              </div>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}

export default function NodeGraphView(props: NodeGraphViewProps) {
  return (
    <ReactFlowProvider>
      <GraphCanvasInner {...props} />
    </ReactFlowProvider>
  );
}

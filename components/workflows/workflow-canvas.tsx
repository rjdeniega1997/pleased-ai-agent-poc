'use client'

import { Background, Controls, ReactFlow, type Edge, type NodeTypes } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { WorkflowStepNode } from '@/components/workflows/workflow-step-node'
import type { StepNode } from '@/lib/types'

const NODE_TYPES: NodeTypes = { step: WorkflowStepNode }

export function WorkflowCanvas({ nodes, edges }: { nodes: StepNode[]; edges: Edge[] }) {
  return (
    <div className="h-[28rem] overflow-hidden rounded-xl border border-border bg-muted/40">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        fitView
        nodesDraggable={false}
        nodesConnectable={false}
        proOptions={{ hideAttribution: true }}
        aria-label="Workflow steps"
      >
        <Background gap={20} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}

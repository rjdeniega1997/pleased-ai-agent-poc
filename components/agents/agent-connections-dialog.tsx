'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { SKILLS } from '@/lib/data/skills'
import type { Agent, Workflow } from '@/lib/types'

type Connections = Pick<Agent, 'skillIds' | 'workflowIds'>

type AgentConnectionsDialogProps = {
  agent: Agent
  workflows: Workflow[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (connections: Connections) => void
}

function toggleId(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
}

export function AgentConnectionsDialog({
  agent,
  workflows,
  open,
  onOpenChange,
  onSave,
}: AgentConnectionsDialogProps) {
  const [skillIds, setSkillIds] = useState(agent.skillIds)
  const [workflowIds, setWorkflowIds] = useState(agent.workflowIds)

  function handleSave() {
    onSave({ skillIds, workflowIds })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Connections for {agent.name}</DialogTitle>
          <DialogDescription>
            Choose the skills and workflows this agent uses when it answers an inquiry.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 sm:grid-cols-2">
          <fieldset className="flex min-w-0 flex-col gap-1">
            <legend className="mb-2 text-sm font-semibold">Skills</legend>
            <div className="flex max-h-80 flex-col gap-0.5 overflow-y-auto pr-1">
              {SKILLS.map((skill) => (
                <ConnectionOption
                  key={skill.id}
                  checked={skillIds.includes(skill.id)}
                  onCheckedChange={() => setSkillIds((current) => toggleId(current, skill.id))}
                  label={skill.name}
                  hint={skill.industry}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="flex min-w-0 flex-col gap-1">
            <legend className="mb-2 text-sm font-semibold">Workflows</legend>
            {workflows.length === 0 ? (
              <p className="text-sm text-muted-foreground">No workflows yet. Create one from the Workflows page.</p>
            ) : (
              <div className="flex max-h-80 flex-col gap-0.5 overflow-y-auto pr-1">
                {workflows.map((workflow) => (
                  <ConnectionOption
                    key={workflow.id}
                    checked={workflowIds.includes(workflow.id)}
                    onCheckedChange={() => setWorkflowIds((current) => toggleId(current, workflow.id))}
                    label={workflow.name}
                    hint={`${workflow.status} · v${workflow.version}`}
                  />
                ))}
              </div>
            )}
          </fieldset>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={handleSave}>Save connections</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

type ConnectionOptionProps = {
  checked: boolean
  onCheckedChange: () => void
  label: string
  hint: string
}

function ConnectionOption({ checked, onCheckedChange, label, hint }: ConnectionOptionProps) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted">
      <Checkbox checked={checked} onCheckedChange={onCheckedChange} className="mt-0.5" />
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </span>
    </label>
  )
}

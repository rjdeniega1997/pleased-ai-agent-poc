'use client'

import { useCallback } from 'react'
import useSWR from 'swr'
import { createSeedState } from '@/lib/data/seed'
import type { WorkspaceState } from '@/lib/types'

const CACHE_KEY = 'product-pleased-ai-workspace'
const INITIAL_STATE = createSeedState()

export function useWorkspace() {
  const { data, mutate } = useSWR<WorkspaceState>(CACHE_KEY, () => INITIAL_STATE, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
  })

  const update = useCallback(
    (recipe: (current: WorkspaceState) => WorkspaceState) => {
      void mutate((current) => recipe(current ?? INITIAL_STATE), { revalidate: false })
    },
    [mutate],
  )

  return { state: data ?? INITIAL_STATE, update }
}

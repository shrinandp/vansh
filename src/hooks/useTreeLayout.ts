import { useMemo } from 'react'
import { membersToTreeData } from '@/lib/tree/layout'
import type { MemberRow, RelationshipRow } from '@/types/database'
import type { MemberNode, RelationEdge } from '@/types/tree'

export function useTreeLayout(
  members:       MemberRow[],
  relationships: RelationshipRow[],
  selectedId:    string | null = null,
  direction:     'TB' | 'LR'  = 'TB'
): { nodes: MemberNode[]; edges: RelationEdge[] } {
  return useMemo(
    () => membersToTreeData(members, relationships, selectedId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [members.length, relationships.length, selectedId, direction,
     // deep-compare changes by serialising IDs only (cheap)
     members.map(m => m.id + m.updated_at).join(','),
     relationships.map(r => r.id).join(','),
    ]
  )
}

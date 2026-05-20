import dagre from 'dagre'
import type { MemberNode, RelationEdge } from '@/types/tree'

const NODE_WIDTH  = 180
const NODE_HEIGHT = 80

type Direction = 'TB' | 'LR'

export function computeTreeLayout(
  nodes: MemberNode[],
  edges: RelationEdge[],
  direction: Direction = 'TB'
): { nodes: MemberNode[]; edges: RelationEdge[] } {
  const g = new dagre.graphlib.Graph()

  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({
    rankdir:  direction,
    nodesep:  60,
    ranksep:  80,
    marginx:  40,
    marginy:  40,
  })

  nodes.forEach((node) => {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT })
  })

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target)
  })

  dagre.layout(g)

  const layoutedNodes = nodes.map((node) => {
    const n = g.node(node.id)
    return {
      ...node,
      position: {
        x: n.x - NODE_WIDTH  / 2,
        y: n.y - NODE_HEIGHT / 2,
      },
    }
  })

  return { nodes: layoutedNodes, edges }
}

export function membersToTreeData(
  members:       import('@/types/database').MemberRow[],
  relationships: import('@/types/database').RelationshipRow[],
  selectedId:    string | null = null
): { nodes: MemberNode[]; edges: RelationEdge[] } {
  const nodes: MemberNode[] = members.map((member, i) => ({
    id:       member.id,
    type:     'memberNode',
    position: { x: 0, y: 0 },  // overwritten by dagre
    data: {
      member,
      isSelected: member.id === selectedId,
      isRoot:     i === 0,
    },
  }))

  const edges: RelationEdge[] = relationships.map((rel) => ({
    id:     rel.id,
    source: rel.member_a_id,
    target: rel.member_b_id,
    type:   'relationEdge',
    data:   { type: rel.type, notes: rel.notes },
  }))

  return computeTreeLayout(nodes, edges)
}

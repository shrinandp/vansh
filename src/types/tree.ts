import type { Node, Edge } from 'reactflow'
import type { MemberRow, RelationshipType } from './database'

// React Flow node data payload
export interface MemberNodeData {
  member:     MemberRow
  isSelected: boolean
  isRoot:     boolean
}

// React Flow edge data payload
export interface RelationEdgeData {
  type:  RelationshipType
  notes: string | null
}

export type MemberNode = Node<MemberNodeData>
export type RelationEdge = Edge<RelationEdgeData>

export interface TreeState {
  nodes:       MemberNode[]
  edges:       RelationEdge[]
  selectedId:  string | null
}

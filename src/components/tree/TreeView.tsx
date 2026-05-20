'use client'

import { useCallback, useState, useEffect } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  BackgroundVariant,
} from 'reactflow'
import 'reactflow/dist/style.css'

import { membersToTreeData } from '@/lib/tree/layout'
import MemberNode from './MemberNode'
import RelationEdge from './RelationEdge'
import MemberDetailModal from '../members/MemberDetailModal'
import TreeToolbar from './TreeToolbar'
import type { FamilyRow, MemberRow, RelationshipRow, FamilyRole } from '@/types/database'
import type { MemberNodeData } from '@/types/tree'

const nodeTypes = { memberNode: MemberNode }
const edgeTypes = { relationEdge: RelationEdge }

interface Props {
  family:        FamilyRow
  members:       MemberRow[]
  relationships: RelationshipRow[]
  userRole:      FamilyRole
  currentUserId: string
}

export default function TreeView({ family, members, relationships, userRole }: Props) {
  const [selectedMember, setSelectedMember] = useState<MemberRow | null>(null)
  const [search, setSearch] = useState('')

  const { nodes: initialNodes, edges: initialEdges } = membersToTreeData(members, relationships)

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  // Re-layout when members/relationships change
  useEffect(() => {
    const { nodes: n, edges: e } = membersToTreeData(
      members,
      relationships,
      selectedMember?.id ?? null
    )
    setNodes(n)
    setEdges(e)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [members, relationships, selectedMember?.id])

  const onConnect = useCallback(
    (params: Connection) => setEdges(eds => addEdge(params, eds)),
    [setEdges]
  )

  function onNodeClick(_: React.MouseEvent, node: { data: MemberNodeData }) {
    setSelectedMember(node.data.member)
  }

  // Filter nodes by search
  const filteredNodes = search
    ? nodes.map(n => ({
        ...n,
        style: {
          opacity: (
            n.data.member.first_name.toLowerCase().includes(search.toLowerCase()) ||
            n.data.member.last_name?.toLowerCase().includes(search.toLowerCase())
          ) ? 1 : 0.25,
        },
      }))
    : nodes

  const canEdit = userRole === 'owner' || userRole === 'admin' || userRole === 'member'

  return (
    <div className="relative h-screen w-full">
      <TreeToolbar
        family={family}
        search={search}
        onSearch={setSearch}
        canEdit={canEdit}
        memberCount={members.length}
      />

      <ReactFlow
        nodes={filteredNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        <Controls />
        <MiniMap
          nodeStrokeWidth={3}
          zoomable
          pannable
        />
      </ReactFlow>

      {selectedMember && (
        <MemberDetailModal
          member={selectedMember}
          relationships={relationships}
          allMembers={members}
          canEdit={canEdit}
          familyId={family.id}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </div>
  )
}

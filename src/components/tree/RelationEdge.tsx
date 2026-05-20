'use client'

import { memo } from 'react'
import { BaseEdge, EdgeLabelRenderer, getStraightPath, type EdgeProps } from 'reactflow'
import { RELATIONSHIP_COLORS } from '@/lib/utils'
import type { RelationEdgeData } from '@/types/tree'

function RelationEdge({
  id,
  sourceX, sourceY,
  targetX, targetY,
  data,
}: EdgeProps<RelationEdgeData>) {
  const [edgePath, labelX, labelY] = getStraightPath({
    sourceX, sourceY,
    targetX, targetY,
  })

  const color = RELATIONSHIP_COLORS[data?.type ?? 'parent'] ?? '#6366f1'

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke:      color,
          strokeWidth: 1.5,
          opacity:     0.7,
        }}
        markerEnd={`url(#${id}-arrow)`}
      />
      <defs>
        <marker
          id={`${id}-arrow`}
          markerWidth="8"
          markerHeight="8"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L0,6 L6,3 z" fill={color} opacity={0.7} />
        </marker>
      </defs>
      {data?.type && (
        <EdgeLabelRenderer>
          <div
            style={{
              transform:  `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              background: color + '20',
              border:     `1px solid ${color}40`,
              color,
            }}
            className="absolute text-[9px] font-medium px-1.5 py-0.5 rounded-full pointer-events-none capitalize nodrag nopan"
          >
            {data.type}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

export default memo(RelationEdge)

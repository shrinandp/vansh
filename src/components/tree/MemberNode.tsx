'use client'

import { memo } from 'react'
import { Handle, Position } from 'reactflow'
import { getInitials, getAge, formatDate } from '@/lib/utils'
import type { MemberNodeData } from '@/types/tree'

interface Props {
  data:     MemberNodeData
  selected: boolean
}

function MemberNode({ data, selected }: Props) {
  const { member, isRoot } = data
  const initials = getInitials(member.first_name, member.last_name)
  const age      = getAge(member.birth_date, member.death_date ?? undefined)
  const isDeceased = !member.is_alive

  return (
    <>
      <Handle type="target" position={Position.Top}    style={{ opacity: 0 }} />

      <div
        className={`
          relative w-[180px] rounded-2xl border bg-card shadow-sm transition-all
          ${selected
            ? 'border-primary shadow-lg shadow-primary/20 ring-2 ring-primary/30'
            : 'border-border hover:border-primary/40 hover:shadow-md'}
          ${isDeceased ? 'opacity-70' : ''}
          ${isRoot ? 'border-primary/60' : ''}
          cursor-pointer
        `}
      >
        {isRoot && (
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-medium">
            Root
          </div>
        )}

        <div className="p-3">
          <div className="flex items-center gap-2.5 mb-2">
            {/* Avatar */}
            <div className={`
              w-10 h-10 rounded-xl flex items-center justify-center text-sm font-semibold flex-shrink-0
              ${member.gender === 'male'   ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' :
                member.gender === 'female' ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300' :
                                             'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'}
            `}>
              {member.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={member.photo_url}
                  alt={member.first_name}
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                initials
              )}
            </div>

            <div className="min-w-0">
              <div className="font-semibold text-xs truncate">
                {member.first_name} {member.last_name}
              </div>
              {age !== null && (
                <div className="text-[10px] text-muted-foreground">
                  {isDeceased ? `† ${formatDate(member.death_date)}` : `${age} yrs`}
                </div>
              )}
            </div>
          </div>

          {member.birth_date && (
            <div className="text-[10px] text-muted-foreground truncate">
              b. {formatDate(member.birth_date)}
            </div>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </>
  )
}

export default memo(MemberNode)

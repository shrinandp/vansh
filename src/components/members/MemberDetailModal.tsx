'use client'

import { useState } from 'react'
import { X, Edit2, Cake, MapPin, Heart, Link2 } from 'lucide-react'
import { formatDate, getAge, getMemberDisplayName, RELATIONSHIP_LABELS, RELATIONSHIP_COLORS } from '@/lib/utils'
import type { MemberRow, RelationshipRow, FamilyRole } from '@/types/database'
import MemberForm from './MemberForm'

interface Props {
  member:        MemberRow
  relationships: RelationshipRow[]
  allMembers:    MemberRow[]
  canEdit:       boolean
  familyId:      string
  onClose:       () => void
}

export default function MemberDetailModal({
  member,
  relationships,
  allMembers,
  canEdit,
  familyId,
  onClose,
}: Props) {
  const [editing, setEditing] = useState(false)
  const age = getAge(member.birth_date, member.death_date ?? undefined)

  // Find related members
  const relatedEdges = relationships.filter(
    r => r.member_a_id === member.id || r.member_b_id === member.id
  )

  const relatedMembers = relatedEdges.map(rel => {
    const otherId = rel.member_a_id === member.id ? rel.member_b_id : rel.member_a_id
    const other   = allMembers.find(m => m.id === otherId)
    return other ? { member: other, type: rel.type } : null
  }).filter(Boolean) as { member: MemberRow; type: string }[]

  if (editing) {
    return (
      <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <MemberForm
          familyId={familyId}
          existing={member}
          onClose={() => setEditing(false)}
          onSaved={() => setEditing(false)}
        />
      </div>
    )
  }

  return (
    <div className="absolute inset-0 z-20 flex items-end sm:items-center justify-center sm:justify-end pointer-events-none">
      <div
        className="pointer-events-auto w-full sm:w-80 sm:m-4 bg-card border border-border rounded-2xl shadow-xl overflow-hidden"
        style={{ maxHeight: '80vh' }}
      >
        {/* Header */}
        <div className={`
          p-5 relative
          ${member.gender === 'male'   ? 'bg-blue-50 dark:bg-blue-950/30' :
            member.gender === 'female' ? 'bg-pink-50 dark:bg-pink-950/30' :
                                          'bg-purple-50 dark:bg-purple-950/30'}
        `}>
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-7 h-7 rounded-full bg-background/60 flex items-center justify-center hover:bg-background transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-start gap-3">
            <div className={`
              w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold flex-shrink-0
              ${member.gender === 'male'   ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' :
                member.gender === 'female' ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-300' :
                                              'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300'}
            `}>
              {member.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={member.photo_url}
                  alt={member.first_name}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                `${member.first_name[0]}${member.last_name?.[0] ?? ''}`
              )}
            </div>

            <div>
              <h2 className="font-bold text-base leading-tight">
                {getMemberDisplayName(member.first_name, member.last_name)}
              </h2>
              {member.nickname && (
                <p className="text-xs text-muted-foreground italic">"{member.nickname}"</p>
              )}
              <div className="flex items-center gap-1.5 mt-1">
                {age !== null && (
                  <span className="text-xs bg-background/60 px-1.5 py-0.5 rounded-md">
                    {member.is_alive ? `${age} years old` : `† ${age} yrs`}
                  </span>
                )}
                <span className="text-xs bg-background/60 px-1.5 py-0.5 rounded-md capitalize">
                  {member.gender}
                </span>
              </div>
            </div>
          </div>

          {canEdit && (
            <button
              onClick={() => setEditing(true)}
              className="absolute bottom-3 right-3 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Edit2 className="h-3 w-3" />
              Edit
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-4" style={{ maxHeight: '50vh' }}>
          {/* Dates */}
          <div className="space-y-2">
            {member.birth_date && (
              <div className="flex items-center gap-2 text-sm">
                <Cake className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                <span className="text-muted-foreground">Born</span>
                <span className="font-medium ml-auto">{formatDate(member.birth_date)}</span>
              </div>
            )}
            {!member.is_alive && member.death_date && (
              <div className="flex items-center gap-2 text-sm">
                <Heart className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                <span className="text-muted-foreground">Passed</span>
                <span className="font-medium ml-auto">{formatDate(member.death_date)}</span>
              </div>
            )}
            {member.birth_place && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                <span className="text-muted-foreground truncate">{member.birth_place}</span>
              </div>
            )}
          </div>

          {/* Bio */}
          {member.bio && (
            <div>
              <p className="text-xs text-muted-foreground leading-relaxed">{member.bio}</p>
            </div>
          )}

          {/* Relationships */}
          {relatedMembers.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">Connections</span>
              </div>
              <div className="space-y-1.5">
                {relatedMembers.map(({ member: rel, type }) => (
                  <div key={rel.id} className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                      style={{
                        background: RELATIONSHIP_COLORS[type] + '20',
                        color:      RELATIONSHIP_COLORS[type],
                      }}
                    >
                      {RELATIONSHIP_LABELS[type]}
                    </span>
                    <span className="text-xs">
                      {rel.first_name} {rel.last_name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

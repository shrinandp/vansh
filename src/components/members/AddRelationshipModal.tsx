'use client'

import { useState } from 'react'
import { X, Loader2, Link2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { RELATIONSHIP_LABELS, RELATIONSHIP_COLORS } from '@/lib/utils'
import type { MemberRow, RelationshipType } from '@/types/database'

interface Props {
  familyId:     string
  members:      MemberRow[]
  sourceMember?: MemberRow | null
  onClose:      () => void
  onSaved:      () => void
}

export default function AddRelationshipModal({
  familyId,
  members,
  sourceMember,
  onClose,
  onSaved,
}: Props) {
  const supabase = createClient()

  const [memberAId, setMemberAId] = useState(sourceMember?.id ?? '')
  const [memberBId, setMemberBId] = useState('')
  const [relType,   setRelType]   = useState<RelationshipType>('parent')
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState<string | null>(null)

  async function handleSave() {
    if (!memberAId || !memberBId || memberAId === memberBId) {
      setError('Select two different members')
      return
    }

    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase.from('relationships').insert({
      family_id:   familyId,
      member_a_id: memberAId,
      member_b_id: memberBId,
      type:        relType,
      created_by:  user.id,
    })

    setLoading(false)

    if (error) {
      if (error.code === '23505') {
        setError('This relationship already exists')
      } else {
        setError(error.message)
      }
      return
    }

    onSaved()
    onClose()
  }

  const selectCls = 'w-full bg-background border border-input rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring'

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-card border border-border rounded-2xl shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-primary" />
            <h2 className="font-semibold">Add relationship</h2>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-full hover:bg-accent flex items-center justify-center transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5">Person A</label>
            <select
              value={memberAId}
              onChange={e => setMemberAId(e.target.value)}
              className={selectCls}
            >
              <option value="">Select person…</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>
                  {m.first_name} {m.last_name}
                </option>
              ))}
            </select>
          </div>

          {/* Relationship type */}
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-2">Relationship</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(RELATIONSHIP_LABELS) as RelationshipType[]).map(type => (
                <button
                  key={type}
                  onClick={() => setRelType(type)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all"
                  style={relType === type ? {
                    background:   RELATIONSHIP_COLORS[type] + '15',
                    borderColor:  RELATIONSHIP_COLORS[type] + '60',
                    color:        RELATIONSHIP_COLORS[type],
                    fontWeight:   500,
                  } : {}}
                >
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: RELATIONSHIP_COLORS[type] }}
                  />
                  {RELATIONSHIP_LABELS[type]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5">Person B</label>
            <select
              value={memberBId}
              onChange={e => setMemberBId(e.target.value)}
              className={selectCls}
            >
              <option value="">Select person…</option>
              {members
                .filter(m => m.id !== memberAId)
                .map(m => (
                  <option key={m.id} value={m.id}>
                    {m.first_name} {m.last_name}
                  </option>
                ))}
            </select>
          </div>

          <p className="text-xs text-muted-foreground">
            This means: <strong>{members.find(m => m.id === memberAId)?.first_name ?? 'Person A'}</strong> is{' '}
            <span style={{ color: RELATIONSHIP_COLORS[relType] }}>{relType}</span> of{' '}
            <strong>{members.find(m => m.id === memberBId)?.first_name ?? 'Person B'}</strong>.
          </p>

          <div className="flex gap-3 pt-1">
            <button
              onClick={onClose}
              className="flex-1 border border-border rounded-xl py-2.5 text-sm hover:bg-accent transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading || !memberAId || !memberBId}
              className="flex-1 bg-primary text-primary-foreground rounded-xl py-2.5 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Add relationship
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

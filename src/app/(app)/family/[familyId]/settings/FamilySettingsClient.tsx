'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Mail, Trash2, Crown, Shield, User, Eye } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { FamilyRow, InviteRow, FamilyRole } from '@/types/database'

interface FamilyMemberEntry {
  id:   string
  role: FamilyRole
  user: { id: string; full_name: string | null; email: string; avatar_url: string | null }
}

interface Props {
  family:        FamilyRow
  members:       FamilyMemberEntry[]
  invites:       InviteRow[]
  currentUserId: string
  userRole:      FamilyRole
}

const ROLE_ICONS: Record<FamilyRole, typeof Crown> = {
  owner:  Crown,
  admin:  Shield,
  member: User,
  viewer: Eye,
}

export default function FamilySettingsClient({
  family,
  members,
  invites,
  currentUserId,
  userRole,
}: Props) {
  const router   = useRouter()
  const supabase = createClient()

  const [name,        setName]        = useState(family.name)
  const [description, setDescription] = useState(family.description ?? '')
  const [saving,      setSaving]      = useState(false)

  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole,  setInviteRole]  = useState<FamilyRole>('member')
  const [inviting,    setInviting]    = useState(false)
  const [inviteMsg,   setInviteMsg]   = useState<string | null>(null)

  async function saveFamily() {
    setSaving(true)
    await supabase
      .from('families')
      .update({ name, description: description || null })
      .eq('id', family.id)
    setSaving(false)
    router.refresh()
  }

  async function sendInvite() {
    setInviting(true)
    setInviteMsg(null)
    const res = await fetch('/api/invites', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ family_id: family.id, email: inviteEmail, role: inviteRole }),
    })
    if (res.ok) {
      setInviteMsg(`Invite sent to ${inviteEmail}`)
      setInviteEmail('')
      router.refresh()
    } else {
      const { error } = await res.json()
      setInviteMsg(error ?? 'Failed to send invite')
    }
    setInviting(false)
  }

  const inputCls = 'w-full bg-background border border-input rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring'

  return (
    <div className="p-8 max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Family settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{family.name}</p>
      </div>

      {/* Basic info */}
      <section className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-semibold">General</h2>

        <div>
          <label className="text-xs font-medium text-muted-foreground block mb-1">Family name</label>
          <input value={name} onChange={e => setName(e.target.value)} className={inputCls} />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground block mb-1">Description</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            className={inputCls + ' resize-none'}
            placeholder="A short note about your family…"
          />
        </div>

        <button
          onClick={saveFamily}
          disabled={saving}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save changes
        </button>
      </section>

      {/* Members */}
      <section className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-semibold mb-4">Members ({members.length})</h2>
        <div className="space-y-2">
          {members.map(m => {
            const RoleIcon = ROLE_ICONS[m.role]
            const isMe = m.user.id === currentUserId
            return (
              <div key={m.id} className="flex items-center gap-3 py-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary flex-shrink-0">
                  {m.user.full_name?.[0] ?? m.user.email[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {m.user.full_name ?? m.user.email}
                    {isMe && <span className="ml-2 text-xs text-muted-foreground">(you)</span>}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">{m.user.email}</div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <RoleIcon className="h-3.5 w-3.5" />
                  <span className="capitalize">{m.role}</span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Invite */}
      <section className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-semibold">Invite someone</h2>

        {inviteMsg && (
          <div className="text-xs bg-primary/10 text-primary border border-primary/20 rounded-lg px-3 py-2">
            {inviteMsg}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="email"
            value={inviteEmail}
            onChange={e => setInviteEmail(e.target.value)}
            placeholder="colleague@example.com"
            className={inputCls + ' flex-1'}
          />
          <select
            value={inviteRole}
            onChange={e => setInviteRole(e.target.value as FamilyRole)}
            className="border border-input rounded-xl px-3 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </select>
          <button
            onClick={sendInvite}
            disabled={inviting || !inviteEmail}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60"
          >
            {inviting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Invite
          </button>
        </div>

        {/* Pending invites */}
        {invites.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Pending invites</p>
            <div className="space-y-2">
              {invites.map(inv => (
                <div key={inv.id} className="flex items-center justify-between py-1.5">
                  <div>
                    <span className="text-sm">{inv.email}</span>
                    <span className="ml-2 text-xs text-muted-foreground capitalize">· {inv.role}</span>
                  </div>
                  <button
                    onClick={async () => {
                      await supabase
                        .from('invites')
                        .update({ status: 'revoked' })
                        .eq('id', inv.id)
                      router.refresh()
                    }}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Danger zone */}
      {userRole === 'owner' && (
        <section className="border border-destructive/30 rounded-2xl p-5">
          <h2 className="font-semibold text-destructive mb-2">Danger zone</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Deleting this family will permanently remove all members, relationships, and media.
          </p>
          <button
            onClick={async () => {
              if (!confirm('Delete this family? This cannot be undone.')) return
              await supabase.from('families').delete().eq('id', family.id)
              router.push('/dashboard')
            }}
            className="flex items-center gap-2 bg-destructive text-destructive-foreground px-4 py-2 rounded-xl text-sm font-medium hover:bg-destructive/90 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            Delete family
          </button>
        </section>
      )}
    </div>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TreePine, Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function NewFamilyPage() {
  const router   = useRouter()
  const supabase = createClient()

  const [name,        setName]        = useState('')
  const [description, setDescription] = useState('')
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState<string | null>(null)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    // Create family
    const { data: family, error: familyErr } = await supabase
      .from('families')
      .insert({ name, description: description || null, created_by: user.id })
      .select()
      .single()

    if (familyErr || !family) {
      setError(familyErr?.message ?? 'Failed to create family')
      setLoading(false)
      return
    }

    // Add creator as owner
    await supabase.from('family_members').insert({
      family_id: family.id,
      user_id:   user.id,
      role:      'owner',
    })

    router.push(`/family/${family.id}/tree`)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to dashboard
        </Link>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <TreePine className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Create a family</h1>
              <p className="text-xs text-muted-foreground">Start building your tree</p>
            </div>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            {error && (
              <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                Family name *
              </label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="w-full bg-background border border-input rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="e.g. The Sharma Family"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                Description
              </label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                className="w-full bg-background border border-input rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                placeholder="Where did your family originate? Any notable history?"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="w-full bg-primary text-primary-foreground rounded-xl py-2.5 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create family tree
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

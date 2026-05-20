'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { TreePine, Loader2, CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function InvitePage() {
  const params   = useParams()
  const router   = useRouter()
  const supabase = createClient()
  const token    = params.token as string

  const [status,  setStatus]  = useState<'loading' | 'preview' | 'joining' | 'done' | 'error'>('loading')
  const [invite,  setInvite]  = useState<{ family: { name: string }; role: string } | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadInvite() {
      const res = await fetch(`/api/invites/${token}`)
      if (!res.ok) {
        const { error } = await res.json()
        setMessage(error ?? 'Invalid invite link')
        setStatus('error')
        return
      }
      const { data } = await res.json()
      setInvite(data)
      setStatus('preview')
    }
    loadInvite()
  }, [token])

  async function acceptInvite() {
    setStatus('joining')

    // Must be logged in
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push(`/login?next=/invite/${token}`)
      return
    }

    const res = await fetch(`/api/invites/${token}`, { method: 'POST' })
    if (!res.ok) {
      const { error } = await res.json()
      setMessage(error)
      setStatus('error')
      return
    }

    const { family_id } = await res.json()
    setStatus('done')
    setTimeout(() => router.push(`/family/${family_id}/tree`), 1500)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-5">
          <TreePine className="h-7 w-7 text-primary" />
        </div>

        {status === 'loading' && (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Checking your invite…</p>
          </div>
        )}

        {status === 'preview' && invite && (
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
            <h1 className="text-xl font-bold mb-1">You&apos;re invited!</h1>
            <p className="text-muted-foreground text-sm mb-5">
              Join <strong>{invite.family.name}</strong> as a{' '}
              <span className="capitalize font-medium text-primary">{invite.role}</span>
            </p>
            <button
              onClick={acceptInvite}
              className="w-full bg-primary text-primary-foreground rounded-xl py-2.5 text-sm font-medium hover:bg-primary/90 transition-colors mb-3"
            >
              Accept invite
            </button>
            <Link href="/dashboard" className="text-xs text-muted-foreground hover:text-foreground">
              Decline
            </Link>
          </div>
        )}

        {status === 'joining' && (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Joining family…</p>
          </div>
        )}

        {status === 'done' && (
          <div className="flex flex-col items-center gap-3">
            <CheckCircle className="h-10 w-10 text-green-500" />
            <p className="font-semibold">Welcome to the family!</p>
            <p className="text-sm text-muted-foreground">Redirecting you to the tree…</p>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center gap-3">
            <XCircle className="h-10 w-10 text-destructive" />
            <p className="font-semibold">Invite error</p>
            <p className="text-sm text-muted-foreground">{message}</p>
            <Link
              href="/dashboard"
              className="text-sm text-primary hover:underline"
            >
              Go to dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

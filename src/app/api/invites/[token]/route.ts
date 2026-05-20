import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

type Params = { params: Promise<{ token: string }> }

// GET /api/invites/[token] — validate invite
export async function GET(_req: NextRequest, { params }: Params) {
  const { token } = await params
  const supabase  = await createClient()

  const { data: invite, error } = await supabase
    .from('invites')
    .select('*, family:families(id, name)')
    .eq('token', token)
    .single()

  if (error || !invite) {
    return NextResponse.json({ error: 'Invalid invite' }, { status: 404 })
  }
  if (invite.status !== 'pending') {
    return NextResponse.json({ error: `Invite is ${invite.status}` }, { status: 410 })
  }
  if (new Date(invite.expires_at) < new Date()) {
    await supabase.from('invites').update({ status: 'expired' }).eq('id', invite.id)
    return NextResponse.json({ error: 'Invite has expired' }, { status: 410 })
  }

  return NextResponse.json({ data: invite })
}

// POST /api/invites/[token] — accept invite
export async function POST(_req: NextRequest, { params }: Params) {
  const { token } = await params
  const supabase  = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: invite, error } = await supabase
    .from('invites')
    .select('*')
    .eq('token', token)
    .single()

  if (error || !invite) {
    return NextResponse.json({ error: 'Invalid invite' }, { status: 404 })
  }
  if (invite.status !== 'pending') {
    return NextResponse.json({ error: `Invite is ${invite.status}` }, { status: 410 })
  }
  if (new Date(invite.expires_at) < new Date()) {
    await supabase.from('invites').update({ status: 'expired' }).eq('id', invite.id)
    return NextResponse.json({ error: 'Invite has expired' }, { status: 410 })
  }

  // Add user to family
  const { error: memberError } = await supabase
    .from('family_members')
    .upsert({
      family_id: invite.family_id,
      user_id:   user.id,
      role:      invite.role,
    }, { onConflict: 'family_id,user_id' })

  if (memberError) return NextResponse.json({ error: memberError.message }, { status: 500 })

  // Mark invite accepted
  await supabase
    .from('invites')
    .update({ status: 'accepted', accepted_at: new Date().toISOString() })
    .eq('id', invite.id)

  return NextResponse.json({ family_id: invite.family_id })
}

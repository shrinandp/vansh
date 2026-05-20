import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { inviteSchema } from '@/lib/validations'
import { z } from 'zod'

// POST /api/invites — send invite
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const fullSchema = inviteSchema.extend({ family_id: z.string().uuid() })
  const parsed     = fullSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  // Check role permission
  const { data: membership } = await supabase
    .from('family_members')
    .select('role')
    .eq('family_id', parsed.data.family_id)
    .eq('user_id', user.id)
    .single()

  if (!membership || !['owner', 'admin'].includes(membership.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Check if already a member
  const { data: existingUser } = await supabase
    .from('users')
    .select('id')
    .eq('email', parsed.data.email)
    .single()

  if (existingUser) {
    const { data: alreadyMember } = await supabase
      .from('family_members')
      .select('id')
      .eq('family_id', parsed.data.family_id)
      .eq('user_id', existingUser.id)
      .single()

    if (alreadyMember) {
      return NextResponse.json({ error: 'User is already a family member' }, { status: 409 })
    }
  }

  // Revoke any previous pending invite for same email + family
  await supabase
    .from('invites')
    .update({ status: 'revoked' })
    .eq('family_id', parsed.data.family_id)
    .eq('email', parsed.data.email)
    .eq('status', 'pending')

  const { data: invite, error } = await supabase
    .from('invites')
    .insert({
      family_id:  parsed.data.family_id,
      invited_by: user.id,
      email:      parsed.data.email,
      role:       parsed.data.role,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // In production: send email with invite link containing invite.token
  // e.g. https://vansh.app/invite/[token]
  // For now, return the token so the frontend can show the link
  return NextResponse.json({
    data: invite,
    invite_url: `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invite.token}`,
  }, { status: 201 })
}

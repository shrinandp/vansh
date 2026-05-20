import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { familySchema } from '@/lib/validations'

// GET /api/families — list families for current user
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('family_members')
    .select('role, family:families(*)')
    .eq('user_id', user.id)
    .order('joined_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ data })
}

// POST /api/families — create a new family
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body   = await req.json()
  const parsed = familySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const { data: family, error: familyErr } = await supabase
    .from('families')
    .insert({ ...parsed.data, created_by: user.id })
    .select()
    .single()

  if (familyErr) return NextResponse.json({ error: familyErr.message }, { status: 500 })

  // Creator becomes owner
  await supabase.from('family_members').insert({
    family_id: family.id,
    user_id:   user.id,
    role:      'owner',
  })

  return NextResponse.json({ data: family }, { status: 201 })
}

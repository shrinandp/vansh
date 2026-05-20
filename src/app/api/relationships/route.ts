import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { relationshipSchema } from '@/lib/validations'
import { z } from 'zod'

// GET /api/relationships?family_id=xxx
export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const familyId = new URL(req.url).searchParams.get('family_id')
  if (!familyId) return NextResponse.json({ error: 'family_id required' }, { status: 400 })

  const { data, error } = await supabase
    .from('relationships')
    .select('*')
    .eq('family_id', familyId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}

// POST /api/relationships
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()

  const fullSchema = relationshipSchema.extend({ family_id: z.string().uuid() })
  const parsed     = fullSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  // Validate both members belong to the same family
  const { data: members } = await supabase
    .from('members')
    .select('id')
    .eq('family_id', parsed.data.family_id)
    .in('id', [parsed.data.member_a_id, parsed.data.member_b_id])

  if (!members || members.length < 2) {
    return NextResponse.json(
      { error: 'Both members must belong to the same family' },
      { status: 422 }
    )
  }

  const { data, error } = await supabase
    .from('relationships')
    .insert({ ...parsed.data, created_by: user.id })
    .select()
    .single()

  if (error) {
    // Unique constraint = already exists
    if (error.code === '23505') {
      return NextResponse.json({ error: 'This relationship already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ data }, { status: 201 })
}

// DELETE /api/relationships?id=xxx
export async function DELETE(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const { error } = await supabase.from('relationships').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}

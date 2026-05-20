import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { memberSchema } from '@/lib/validations'
import { z } from 'zod'

const querySchema = z.object({
  family_id: z.string().uuid(),
  q:         z.string().optional(),
})

// GET /api/members?family_id=xxx&q=search
export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const parsed = querySchema.safeParse({
    family_id: searchParams.get('family_id'),
    q:         searchParams.get('q') ?? undefined,
  })
  if (!parsed.success) {
    return NextResponse.json({ error: 'family_id is required' }, { status: 400 })
  }

  let query = supabase
    .from('members')
    .select('*')
    .eq('family_id', parsed.data.family_id)
    .order('first_name')

  if (parsed.data.q) {
    query = query.textSearch('search_vector', parsed.data.q, {
      type:   'websearch',
      config: 'english',
    })
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ data })
}

// POST /api/members
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()

  const fullSchema = memberSchema.extend({ family_id: z.string().uuid() })
  const parsed     = fullSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const { data, error } = await supabase
    .from('members')
    .insert({
      ...parsed.data,
      created_by:  user.id,
      last_name:   parsed.data.last_name   || null,
      nickname:    parsed.data.nickname    || null,
      birth_date:  parsed.data.birth_date  || null,
      death_date:  parsed.data.death_date  || null,
      birth_place: parsed.data.birth_place || null,
      bio:         parsed.data.bio         || null,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data }, { status: 201 })
}

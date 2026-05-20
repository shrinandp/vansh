import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const schema = z.object({
  family_id:  z.string().uuid(),
  member_id:  z.string().uuid().optional(),
  file_name:  z.string(),
  media_type: z.enum(['photo', 'document']).default('photo'),
})

// POST /api/media/upload — get a signed upload URL
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body   = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const { family_id, member_id, file_name } = parsed.data
  const ext  = file_name.split('.').pop()?.toLowerCase() ?? 'jpg'
  const path = `${family_id}/${member_id ?? 'family'}/${Date.now()}.${ext}`

  // Create signed upload URL (client uploads directly — server stays stateless)
  const { data, error } = await supabase.storage
    .from('member-photos')
    .createSignedUploadUrl(path)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Get the public URL for after upload
  const { data: { publicUrl } } = supabase.storage
    .from('member-photos')
    .getPublicUrl(path)

  return NextResponse.json({
    signed_url: data.signedUrl,
    path,
    public_url: publicUrl,
    token:      data.token,
  })
}

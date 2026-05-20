import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import FamilySettingsClient from './FamilySettingsClient'

interface Props {
  params: Promise<{ familyId: string }>
}

export const metadata = { title: 'Settings' }

export default async function FamilySettingsPage({ params }: Props) {
  const { familyId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membership } = await supabase
    .from('family_members')
    .select('role')
    .eq('family_id', familyId)
    .eq('user_id', user.id)
    .single()

  if (!membership) notFound()
  if (!['owner', 'admin'].includes(membership.role)) {
    redirect(`/family/${familyId}/tree`)
  }

  const [{ data: family }, { data: members }, { data: invites }] = await Promise.all([
    supabase.from('families').select('*').eq('id', familyId).single(),
    supabase
      .from('family_members')
      .select('*, user:users(id, full_name, email, avatar_url)')
      .eq('family_id', familyId),
    supabase
      .from('invites')
      .select('*')
      .eq('family_id', familyId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false }),
  ])

  if (!family) notFound()

  return (
    <FamilySettingsClient
      family={family}
      members={members ?? []}
      invites={invites ?? []}
      currentUserId={user.id}
      userRole={membership.role}
    />
  )
}

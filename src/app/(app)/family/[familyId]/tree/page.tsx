import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import TreeView from '@/components/tree/TreeView'

interface Props {
  params: Promise<{ familyId: string }>
}

export async function generateMetadata({ params }: Props) {
  const { familyId } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('families').select('name').eq('id', familyId).single()
  return { title: data?.name ?? 'Family Tree' }
}

export default async function TreePage({ params }: Props) {
  const { familyId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Verify access
  const { data: membership } = await supabase
    .from('family_members')
    .select('role')
    .eq('family_id', familyId)
    .eq('user_id', user.id)
    .single()

  if (!membership) notFound()

  // Fetch family
  const { data: family } = await supabase
    .from('families')
    .select('*')
    .eq('id', familyId)
    .single()

  if (!family) notFound()

  // Fetch members + relationships
  const { data: members } = await supabase
    .from('members')
    .select('*')
    .eq('family_id', familyId)
    .order('created_at', { ascending: true })

  const { data: relationships } = await supabase
    .from('relationships')
    .select('*')
    .eq('family_id', familyId)

  return (
    <TreeView
      family={family}
      members={members ?? []}
      relationships={relationships ?? []}
      userRole={membership.role}
      currentUserId={user.id}
    />
  )
}

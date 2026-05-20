import useSWR, { mutate } from 'swr'
import { createClient } from '@/lib/supabase/client'
import type { RelationshipRow, RelationshipInsert } from '@/types/database'

const supabase = createClient()

async function fetchRelationships(familyId: string): Promise<RelationshipRow[]> {
  const { data, error } = await supabase
    .from('relationships')
    .select('*')
    .eq('family_id', familyId)

  if (error) throw error
  return data
}

export function useRelationships(familyId: string) {
  const key = familyId ? `relationships:${familyId}` : null

  const { data, error, isLoading } = useSWR<RelationshipRow[]>(
    key,
    () => fetchRelationships(familyId),
    { revalidateOnFocus: false }
  )

  async function addRelationship(values: Omit<RelationshipInsert, 'family_id'>) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const payload: RelationshipInsert = {
      ...values,
      family_id:  familyId,
      created_by: user.id,
    }

    const { data: newRel, error } = await supabase
      .from('relationships')
      .insert(payload)
      .select()
      .single()

    if (error) {
      if (error.code === '23505') throw new Error('This relationship already exists')
      throw error
    }

    await mutate(key)
    return newRel
  }

  async function deleteRelationship(id: string) {
    await mutate(key, (data ?? []).filter(r => r.id !== id), false)

    const { error } = await supabase.from('relationships').delete().eq('id', id)
    if (error) { await mutate(key); throw error }
    await mutate(key)
  }

  // Get all relationships for a specific member
  function getMemberRelationships(memberId: string) {
    return (data ?? []).filter(
      r => r.member_a_id === memberId || r.member_b_id === memberId
    )
  }

  return {
    relationships:         data ?? [],
    isLoading,
    error,
    addRelationship,
    deleteRelationship,
    getMemberRelationships,
    refresh:               () => mutate(key),
  }
}

import useSWR, { mutate } from 'swr'
import { createClient } from '@/lib/supabase/client'
import type { FamilyRow, FamilyUpdate } from '@/types/database'

const supabase = createClient()

export function useFamily(familyId: string) {
  const key = familyId ? `family:${familyId}` : null

  const { data, error, isLoading } = useSWR<FamilyRow>(
    key,
    async () => {
      const { data, error } = await supabase
        .from('families')
        .select('*')
        .eq('id', familyId)
        .single()
      if (error) throw error
      return data
    },
    { revalidateOnFocus: false }
  )

  async function updateFamily(values: FamilyUpdate) {
    await mutate(key, { ...data, ...values }, false)

    const { data: updated, error } = await supabase
      .from('families')
      .update(values)
      .eq('id', familyId)
      .select()
      .single()

    if (error) { await mutate(key); throw error }
    await mutate(key)
    return updated
  }

  return {
    family: data,
    isLoading,
    error,
    updateFamily,
    refresh: () => mutate(key),
  }
}

export function useFamilies(userId: string) {
  const key = userId ? `families:${userId}` : null

  const { data, error, isLoading } = useSWR(
    key,
    async () => {
      const { data, error } = await supabase
        .from('family_members')
        .select('role, family:families(*)')
        .eq('user_id', userId)
        .order('joined_at', { ascending: false })

      if (error) throw error
      return (data ?? [])
        .filter(m => m.family)
        .map(m => ({ ...(m.family as FamilyRow), role: m.role }))
    },
    { revalidateOnFocus: false }
  )

  return {
    families: data ?? [],
    isLoading,
    error,
    refresh: () => mutate(key),
  }
}

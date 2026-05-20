import useSWR, { mutate } from 'swr'
import { createClient } from '@/lib/supabase/client'
import type { MemberRow, MemberInsert, MemberUpdate } from '@/types/database'

const supabase = createClient()

async function fetchMembers(familyId: string): Promise<MemberRow[]> {
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .eq('family_id', familyId)
    .order('first_name')

  if (error) throw error
  return data
}

export function useMembers(familyId: string) {
  const key = familyId ? `members:${familyId}` : null

  const { data, error, isLoading } = useSWR<MemberRow[]>(
    key,
    () => fetchMembers(familyId),
    { revalidateOnFocus: false }
  )

  async function addMember(values: Omit<MemberInsert, 'family_id'>) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const payload: MemberInsert = {
      ...values,
      family_id:  familyId,
      created_by: user.id,
    }

    // Optimistic update
    const tempId = `temp-${Date.now()}`
    const optimistic: MemberRow = {
      id:             tempId,
      created_at:     new Date().toISOString(),
      updated_at:     new Date().toISOString(),
      linked_user_id: null,
      ...payload,
    } as MemberRow

    await mutate(key, [...(data ?? []), optimistic], false)

    const { data: newMember, error } = await supabase
      .from('members')
      .insert(payload)
      .select()
      .single()

    if (error) {
      await mutate(key)     // revert on error
      throw error
    }

    await mutate(key)
    return newMember
  }

  async function updateMember(id: string, values: MemberUpdate) {
    // Optimistic
    await mutate(
      key,
      (data ?? []).map(m => m.id === id ? { ...m, ...values } : m),
      false
    )

    const { data: updated, error } = await supabase
      .from('members')
      .update(values)
      .eq('id', id)
      .select()
      .single()

    if (error) { await mutate(key); throw error }
    await mutate(key)
    return updated
  }

  async function deleteMember(id: string) {
    await mutate(key, (data ?? []).filter(m => m.id !== id), false)

    const { error } = await supabase.from('members').delete().eq('id', id)
    if (error) { await mutate(key); throw error }
    await mutate(key)
  }

  async function searchMembers(query: string): Promise<MemberRow[]> {
    if (!query.trim()) return data ?? []

    const { data: results, error } = await supabase
      .from('members')
      .select('*')
      .eq('family_id', familyId)
      .textSearch('search_vector', query, { type: 'websearch', config: 'english' })

    if (error) throw error
    return results
  }

  return {
    members:       data ?? [],
    isLoading,
    error,
    addMember,
    updateMember,
    deleteMember,
    searchMembers,
    refresh:       () => mutate(key),
  }
}

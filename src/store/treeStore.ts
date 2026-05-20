import { create } from 'zustand'
import type { MemberRow } from '@/types/database'

interface TreeStore {
  // Selected member
  selectedMember:    MemberRow | null
  setSelectedMember: (m: MemberRow | null) => void

  // Tree direction
  direction:    'TB' | 'LR'
  setDirection: (d: 'TB' | 'LR') => void

  // Search query
  searchQuery:    string
  setSearchQuery: (q: string) => void

  // Add member modal
  isAddMemberOpen:    boolean
  openAddMember:      () => void
  closeAddMember:     () => void

  // Add relationship modal
  isAddRelationOpen:    boolean
  relationSourceMember: MemberRow | null
  openAddRelation:      (source?: MemberRow) => void
  closeAddRelation:     () => void
}

export const useTreeStore = create<TreeStore>((set) => ({
  selectedMember:    null,
  setSelectedMember: (m) => set({ selectedMember: m }),

  direction:    'TB',
  setDirection: (d) => set({ direction: d }),

  searchQuery:    '',
  setSearchQuery: (q) => set({ searchQuery: q }),

  isAddMemberOpen: false,
  openAddMember:   () => set({ isAddMemberOpen: true }),
  closeAddMember:  () => set({ isAddMemberOpen: false }),

  isAddRelationOpen:    false,
  relationSourceMember: null,
  openAddRelation:      (source) => set({ isAddRelationOpen: true, relationSourceMember: source ?? null }),
  closeAddRelation:     () => set({ isAddRelationOpen: false, relationSourceMember: null }),
}))

'use client'

import Link from 'next/link'
import { Search, UserPlus, Settings, TreePine } from 'lucide-react'
import type { FamilyRow } from '@/types/database'

interface Props {
  family:      FamilyRow
  search:      string
  onSearch:    (v: string) => void
  canEdit:     boolean
  memberCount: number
}

export default function TreeToolbar({ family, search, onSearch, canEdit, memberCount }: Props) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
      {/* Family name pill */}
      <div className="flex items-center gap-2 bg-card/90 backdrop-blur border border-border rounded-xl px-3 py-2 shadow-sm">
        <TreePine className="h-4 w-4 text-primary" />
        <span className="text-sm font-semibold">{family.name}</span>
        <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">
          {memberCount} {memberCount === 1 ? 'person' : 'people'}
        </span>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <input
          value={search}
          onChange={e => onSearch(e.target.value)}
          placeholder="Search members…"
          className="bg-card/90 backdrop-blur border border-border rounded-xl pl-8 pr-3 py-2 text-sm w-48 focus:outline-none focus:ring-2 focus:ring-ring shadow-sm"
        />
      </div>

      {/* Actions */}
      {canEdit && (
        <Link
          href={`?addMember=1`}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-2 rounded-xl text-xs font-medium hover:bg-primary/90 transition-colors shadow-sm"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Add person
        </Link>
      )}

      <Link
        href={`settings`}
        className="flex items-center justify-center w-9 h-9 bg-card/90 backdrop-blur border border-border rounded-xl hover:bg-accent transition-colors shadow-sm"
      >
        <Settings className="h-4 w-4 text-muted-foreground" />
      </Link>
    </div>
  )
}

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, differenceInYears } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return '—'
  return format(new Date(date), 'MMM d, yyyy')
}

export function getAge(birthDate: string | null, deathDate?: string | null): number | null {
  if (!birthDate) return null
  const end = deathDate ? new Date(deathDate) : new Date()
  return differenceInYears(end, new Date(birthDate))
}

export function getMemberDisplayName(
  firstName: string,
  lastName: string | null,
  nickname?: string | null
): string {
  const full = [firstName, lastName].filter(Boolean).join(' ')
  return nickname ? `${full} "${nickname}"` : full
}

export function getInitials(firstName: string, lastName: string | null): string {
  return [firstName[0], lastName?.[0]].filter(Boolean).join('').toUpperCase()
}

export function buildStorageUrl(path: string | null): string | null {
  if (!path) return null
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${path}`
}

// Relationship label helpers
export const RELATIONSHIP_LABELS: Record<string, string> = {
  parent:  'Parent',
  child:   'Child',
  sibling: 'Sibling',
  spouse:  'Spouse',
}

export const RELATIONSHIP_COLORS: Record<string, string> = {
  parent:  '#6366f1',  // indigo
  child:   '#06b6d4',  // cyan
  sibling: '#10b981',  // emerald
  spouse:  '#f43f5e',  // rose
}

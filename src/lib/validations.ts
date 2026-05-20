import { z } from 'zod'

export const memberSchema = z.object({
  first_name:  z.string().min(1, 'First name is required').max(100),
  last_name:   z.string().max(100).nullable().optional(),
  nickname:    z.string().max(100).nullable().optional(),
  gender:      z.enum(['male', 'female', 'other', 'unknown']).default('unknown'),
  birth_date:  z.string().nullable().optional(),
  death_date:  z.string().nullable().optional(),
  birth_place: z.string().max(200).nullable().optional(),
  bio:         z.string().max(2000).nullable().optional(),
  is_alive:    z.boolean().default(true),
})

export type MemberFormValues = z.infer<typeof memberSchema>

export const relationshipSchema = z.object({
  member_a_id: z.string().uuid(),
  member_b_id: z.string().uuid(),
  type:        z.enum(['parent', 'child', 'sibling', 'spouse']),
  notes:       z.string().max(500).nullable().optional(),
})

export type RelationshipFormValues = z.infer<typeof relationshipSchema>

export const familySchema = z.object({
  name:        z.string().min(1, 'Family name is required').max(200),
  description: z.string().max(1000).nullable().optional(),
})

export type FamilyFormValues = z.infer<typeof familySchema>

export const inviteSchema = z.object({
  email: z.string().email('Valid email required'),
  role:  z.enum(['admin', 'member', 'viewer']).default('member'),
})

export type InviteFormValues = z.infer<typeof inviteSchema>

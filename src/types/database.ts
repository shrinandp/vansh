// ============================================================
//  VANSH — Database Types
//  Auto-generate fresh types with: npm run db:types
//  This file is the hand-written version matching schema.sql
// ============================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type RelationshipType = 'parent' | 'child' | 'sibling' | 'spouse'
export type InviteStatus     = 'pending' | 'accepted' | 'expired' | 'revoked'
export type FamilyRole       = 'owner' | 'admin' | 'member' | 'viewer'
export type MediaType        = 'photo' | 'document'
export type GenderType       = 'male' | 'female' | 'other' | 'unknown'

// ---- Row types (what comes back from the DB) ----

export interface UserRow {
  id:         string
  email:      string
  full_name:  string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface FamilyRow {
  id:          string
  name:        string
  description: string | null
  cover_url:   string | null
  created_by:  string
  created_at:  string
  updated_at:  string
}

export interface FamilyMemberRow {
  id:        string
  family_id: string
  user_id:   string
  role:      FamilyRole
  joined_at: string
}

export interface MemberRow {
  id:             string
  family_id:      string
  first_name:     string
  last_name:      string | null
  nickname:       string | null
  gender:         GenderType
  birth_date:     string | null
  death_date:     string | null
  birth_place:    string | null
  bio:            string | null
  photo_url:      string | null
  linked_user_id: string | null
  is_alive:       boolean
  created_by:     string | null
  created_at:     string
  updated_at:     string
}

export interface RelationshipRow {
  id:          string
  family_id:   string
  member_a_id: string
  member_b_id: string
  type:        RelationshipType
  notes:       string | null
  created_by:  string | null
  created_at:  string
}

export interface MediaRow {
  id:           string
  family_id:    string
  member_id:    string | null
  uploaded_by:  string | null
  storage_path: string
  public_url:   string | null
  media_type:   MediaType
  caption:      string | null
  taken_at:     string | null
  created_at:   string
}

export interface InviteRow {
  id:          string
  family_id:   string
  invited_by:  string
  email:       string
  token:       string
  role:        FamilyRole
  status:      InviteStatus
  expires_at:  string
  accepted_at: string | null
  created_at:  string
}

// ---- Insert types ----

export type UserInsert = Omit<UserRow, 'created_at' | 'updated_at'>

export type FamilyInsert = Omit<FamilyRow, 'id' | 'created_at' | 'updated_at'>

export type MemberInsert = Omit<MemberRow, 'id' | 'created_at' | 'updated_at'>

export type RelationshipInsert = Omit<RelationshipRow, 'id' | 'created_at'>

export type MediaInsert = Omit<MediaRow, 'id' | 'created_at'>

export type InviteInsert = Omit<InviteRow, 'id' | 'token' | 'created_at' | 'accepted_at' | 'status'>

// ---- Update types ----

export type MemberUpdate = Partial<Omit<MemberInsert, 'family_id' | 'created_by'>>

export type FamilyUpdate = Partial<Omit<FamilyInsert, 'created_by'>>

// ---- Joined / enriched types used in the app ----

export interface MemberWithRelations extends MemberRow {
  relationships?: RelationshipRow[]
  media?: MediaRow[]
}

export interface FamilyWithRole extends FamilyRow {
  role: FamilyRole
  member_count?: number
}

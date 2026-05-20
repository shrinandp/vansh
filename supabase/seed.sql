-- ============================================================
--  VANSH — Seed data (development only)
--  Run AFTER schema.sql
-- ============================================================

-- NOTE: In Supabase, users must be created via auth.users first.
-- These inserts assume you've signed up two test users whose UUIDs
-- you paste in below. Replace the UUIDs with real ones.

-- Example seed (replace UUIDs with real Supabase auth user IDs):
/*
insert into public.families (id, name, description, created_by) values
  ('fam-uuid-001', 'The Sharma Family', 'Our family tree starting from Rajasthan', 'user-uuid-001');

insert into public.family_members (family_id, user_id, role) values
  ('fam-uuid-001', 'user-uuid-001', 'owner'),
  ('fam-uuid-001', 'user-uuid-002', 'member');

insert into public.members (id, family_id, first_name, last_name, gender, birth_date, bio, created_by) values
  ('mem-001', 'fam-uuid-001', 'Rajan',  'Sharma', 'male',   '1945-03-12', 'Patriarch of the Sharma family', 'user-uuid-001'),
  ('mem-002', 'fam-uuid-001', 'Sunita', 'Sharma', 'female', '1950-07-22', 'Matriarch of the Sharma family', 'user-uuid-001'),
  ('mem-003', 'fam-uuid-001', 'Amit',   'Sharma', 'male',   '1972-11-05', 'Eldest son', 'user-uuid-001'),
  ('mem-004', 'fam-uuid-001', 'Priya',  'Sharma', 'female', '1975-02-14', 'Eldest daughter', 'user-uuid-001');

insert into public.relationships (family_id, member_a_id, member_b_id, type) values
  ('fam-uuid-001', 'mem-001', 'mem-002', 'spouse'),
  ('fam-uuid-001', 'mem-001', 'mem-003', 'parent'),
  ('fam-uuid-001', 'mem-001', 'mem-004', 'parent'),
  ('fam-uuid-001', 'mem-002', 'mem-003', 'parent'),
  ('fam-uuid-001', 'mem-002', 'mem-004', 'parent'),
  ('fam-uuid-001', 'mem-003', 'mem-004', 'sibling');
*/

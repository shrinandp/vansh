import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatDate, getAge, getInitials } from '@/lib/utils'
import { UserPlus, Search } from 'lucide-react'

interface Props {
  params: Promise<{ familyId: string }>
}

export const metadata = { title: 'Members' }

export default async function MembersPage({ params }: Props) {
  const { familyId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membership } = await supabase
    .from('family_members')
    .select('role')
    .eq('family_id', familyId)
    .eq('user_id', user.id)
    .single()

  if (!membership) notFound()

  const { data: members } = await supabase
    .from('members')
    .select('*')
    .eq('family_id', familyId)
    .order('first_name')

  const canEdit = ['owner', 'admin', 'member'].includes(membership.role)

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Members</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {members?.length ?? 0} people in this tree
          </p>
        </div>
        {canEdit && (
          <Link
            href={`/family/${familyId}/tree?addMember=1`}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <UserPlus className="h-4 w-4" />
            Add person
          </Link>
        )}
      </div>

      {/* Search (client-side handled by URL in a real app) */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          placeholder="Search members…"
          className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(members ?? []).map(member => {
          const initials = getInitials(member.first_name, member.last_name)
          const age      = getAge(member.birth_date, member.death_date ?? undefined)

          return (
            <Link
              key={member.id}
              href={`/family/${familyId}/tree`}
              className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all group"
            >
              {/* Avatar */}
              <div className={`
                w-11 h-11 rounded-xl flex items-center justify-center text-sm font-semibold flex-shrink-0
                ${member.gender === 'male'   ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' :
                  member.gender === 'female' ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300' :
                                               'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'}
              `}>
                {member.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={member.photo_url}
                    alt={member.first_name}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : initials}
              </div>

              <div className="min-w-0">
                <div className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                  {member.first_name} {member.last_name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {member.birth_date ? formatDate(member.birth_date) : '—'}
                  {age !== null && ` · ${age} yrs`}
                </div>
              </div>

              {!member.is_alive && (
                <span className="ml-auto text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md flex-shrink-0">
                  Deceased
                </span>
              )}
            </Link>
          )
        })}
      </div>

      {(members ?? []).length === 0 && (
        <div className="text-center py-16 border-2 border-dashed border-border rounded-2xl">
          <p className="text-muted-foreground text-sm">No members yet. Add the first person.</p>
        </div>
      )}
    </div>
  )
}

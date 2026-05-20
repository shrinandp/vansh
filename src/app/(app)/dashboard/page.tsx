import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Plus, TreePine, Users } from 'lucide-react'
import type { FamilyWithRole } from '@/types/database'

export const metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Get families the user belongs to, with their role
  const { data: memberships } = await supabase
    .from('family_members')
    .select(`
      role,
      family:families (
        id, name, description, cover_url, created_at
      )
    `)
    .eq('user_id', user.id)
    .order('joined_at', { ascending: false })

  const families: FamilyWithRole[] = (memberships ?? [])
    .filter(m => m.family)
    .map(m => ({ ...(m.family as never), role: m.role }))

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your families</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {families.length} {families.length === 1 ? 'family' : 'families'}
          </p>
        </div>
        <Link
          href="/family/new"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New family
        </Link>
      </div>

      {families.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-border rounded-2xl">
          <TreePine className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
          <h2 className="font-semibold text-lg mb-1">No families yet</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Create your first family tree or accept an invite
          </p>
          <Link
            href="/family/new"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Create family
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {families.map((family) => (
            <Link
              key={family.id}
              href={`/family/${family.id}/tree`}
              className="group block p-5 rounded-2xl border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <TreePine className="h-5 w-5 text-primary" />
              </div>
              <h2 className="font-semibold text-sm mb-0.5 group-hover:text-primary transition-colors">
                {family.name}
              </h2>
              {family.description && (
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                  {family.description}
                </p>
              )}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Users className="h-3.5 w-3.5" />
                <span className="capitalize">{family.role}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

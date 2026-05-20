'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  TreePine, LayoutDashboard, Users, Settings,
  LogOut, Moon, Sun, ChevronLeft, ChevronRight, Menu
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

interface Props {
  userId: string
}

export default function AppSidebar({ userId }: Props) {
  const pathname  = usePathname()
  const router    = useRouter()
  const { theme, setTheme } = useTheme()
  const supabase  = createClient()

  const [collapsed,  setCollapsed]  = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [families,   setFamilies]   = useState<{ id: string; name: string }[]>([])

  useEffect(() => {
    supabase
      .from('family_members')
      .select('family:families(id, name)')
      .eq('user_id', userId)
      .then(({ data }) => {
        setFamilies(
          (data ?? [])
            .map(m => m.family as { id: string; name: string })
            .filter(Boolean)
        )
      })
  }, [userId]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const navItems = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  ]

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={cn(
        'flex items-center gap-2.5 px-4 py-5 border-b border-border',
        collapsed && 'justify-center px-2'
      )}>
        <TreePine className="h-6 w-6 text-primary flex-shrink-0" />
        {!collapsed && (
          <span className="text-lg font-bold tracking-tight">Vansh</span>
        )}
      </div>

      {/* Main nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors',
              collapsed && 'justify-center px-2',
              pathname === href
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent'
            )}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {!collapsed && label}
          </Link>
        ))}

        {/* Family trees */}
        {families.length > 0 && (
          <div className="pt-3">
            {!collapsed && (
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-3 mb-2">
                My Trees
              </p>
            )}
            {families.map(f => (
              <Link
                key={f.id}
                href={`/family/${f.id}/tree`}
                className={cn(
                  'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors',
                  collapsed && 'justify-center px-2',
                  pathname.includes(f.id)
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                )}
              >
                <div className="w-4 h-4 rounded-sm bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <TreePine className="h-2.5 w-2.5 text-primary" />
                </div>
                {!collapsed && (
                  <span className="truncate">{f.name}</span>
                )}
              </Link>
            ))}
          </div>
        )}

        {/* Family settings if inside a family */}
        {pathname.includes('/family/') && !collapsed && (
          <div className="pt-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-3 mb-2">
              Family
            </p>
            {[
              { href: 'tree',     icon: TreePine, label: 'Tree'    },
              { href: 'members',  icon: Users,    label: 'Members' },
              { href: 'settings', icon: Settings, label: 'Settings'},
            ].map(({ href, icon: Icon, label }) => {
              const familyId = pathname.split('/')[2]
              const fullHref = `/family/${familyId}/${href}`
              return (
                <Link
                  key={href}
                  href={fullHref}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors',
                    pathname === fullHref
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  )}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  {label}
                </Link>
              )
            })}
          </div>
        )}
      </nav>

      {/* Bottom actions */}
      <div className="p-3 border-t border-border space-y-1">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className={cn(
            'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors',
            collapsed && 'justify-center px-2'
          )}
        >
          {theme === 'dark'
            ? <Sun  className="h-4 w-4 flex-shrink-0" />
            : <Moon className="h-4 w-4 flex-shrink-0" />
          }
          {!collapsed && (theme === 'dark' ? 'Light mode' : 'Dark mode')}
        </button>

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          className={cn(
            'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors',
            collapsed && 'justify-center px-2'
          )}
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          {!collapsed && 'Sign out'}
        </button>

        {/* Collapse toggle (desktop) */}
        <button
          onClick={() => setCollapsed(c => !c)}
          className={cn(
            'w-full hidden md:flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors',
            collapsed && 'justify-center px-2'
          )}
        >
          {collapsed
            ? <ChevronRight className="h-4 w-4" />
            : <><ChevronLeft className="h-4 w-4" /><span>Collapse</span></>
          }
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(o => !o)}
        className="md:hidden fixed top-4 left-4 z-50 w-9 h-9 bg-card border border-border rounded-xl flex items-center justify-center shadow-sm"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside className={cn(
        'md:hidden fixed top-0 left-0 z-40 h-full bg-card border-r border-border transition-transform duration-200',
        mobileOpen ? 'translate-x-0' : '-translate-x-full',
        'w-64'
      )}>
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className={cn(
        'hidden md:flex flex-col h-full bg-card border-r border-border transition-all duration-200 flex-shrink-0',
        collapsed ? 'w-16' : 'w-56'
      )}>
        {sidebarContent}
      </aside>
    </>
  )
}

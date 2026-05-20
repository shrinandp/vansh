import Link from 'next/link'
import { TreePine, Users, Share2, ImageIcon } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-purple-50/30 dark:to-purple-950/20">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-border/50">
        <div className="flex items-center gap-2">
          <TreePine className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold tracking-tight">Vansh</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-8 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 text-xs font-medium bg-primary/10 text-primary px-3 py-1.5 rounded-full mb-6">
          <TreePine className="h-3.5 w-3.5" />
          Your family story, beautifully mapped
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
          Build your family tree<br />together
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
          Vansh helps families map their roots, share memories, and keep connections across generations — all in one beautiful interactive tree.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium text-sm hover:bg-primary/90 transition-all hover:scale-105 shadow-lg shadow-primary/25"
          >
            Start your tree — it&apos;s free
          </Link>
          <Link
            href="/login"
            className="text-sm text-muted-foreground hover:text-foreground px-4 py-3 transition-colors"
          >
            I have an account
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-8 py-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: TreePine,   title: 'Visual tree',     desc: 'Interactive, zoomable family tree with smart auto-layout.' },
          { icon: Users,      title: 'Invite family',   desc: 'Invite members via email — each with their own role.' },
          { icon: Share2,     title: 'Relationships',   desc: 'Define parent, child, sibling, and spouse connections.' },
          { icon: ImageIcon,  title: 'Photos',          desc: 'Upload profile photos and family media to each member.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="p-5 rounded-2xl border border-border/60 bg-card hover:border-primary/30 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-semibold text-sm mb-1">{title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>
    </main>
  )
}

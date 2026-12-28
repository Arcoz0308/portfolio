import { displayName } from './content'
import { discordHref } from './navigation'

export function SiteHeader() {
  return (
    <header className="site-shell">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-b border-line py-3 sm:py-3.5">
        <a href="/" data-route className="py-2 text-xl font-semibold tracking-tight wrap-anywhere hover:text-accent">{displayName}</a>
        <nav aria-label="Navigation principale" className="flex flex-wrap items-center gap-x-5 gap-y-0.5 text-sm sm:gap-x-7">
          <a href="/#projets" data-route className="text-link">Projets</a>
          <a href="/#contributions" data-route className="text-link">Contributions</a>
          <a href="/#contact" data-route className="text-link">Contact</a>
          <a href={discordHref()} data-route className="text-link">Mode Discord</a>
        </nav>
      </div>
    </header>
  )
}

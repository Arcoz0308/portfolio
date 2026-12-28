import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { Portfolio } from './Portfolio'
import { ProjectPage } from './ProjectPage'
import { ProjectSheet } from './ProjectSheet'
import { displayName, projects } from './content'
import { pageTitle, readChannel, readProjectId } from './navigation'

const DiscordPortfolio = lazy(() => import('./DiscordPortfolio'))

type Page = { url: URL; navigationId: number }
// `background` is the list that stays under a project opened from it.
type Location = Page & { background?: Page }

function visit(current: Location, url: URL): Location {
  const next = { url, navigationId: current.navigationId + 1 }
  const { background } = current
  if (background?.url.href === url.href) return background
  if (!readProjectId(url) || !window.history.state?.fromPortfolio) return next
  if (background) return { ...next, background }
  return readProjectId(current.url) || readChannel(current.url) ? next : { ...next, background: current }
}

export function App({ initialUrl }: { initialUrl: URL }) {
  const [location, setLocation] = useState<Location>(() => ({ url: initialUrl, navigationId: 0 }))
  const closing = useRef(false)
  const projectId = readProjectId(location.url)
  const project = projects.find((item) => item.id === projectId)
  const channel = readChannel(location.url)
  const portfolio = location.background ?? location

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!event.metaKey && !event.ctrlKey && (!event.altKey || event.key === 'Tab')
        && ['Tab', 'Enter', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
        document.documentElement.dataset.keyboardNavigation = 'true'
      }
    }

    function handlePointerDown() {
      delete document.documentElement.dataset.keyboardNavigation
    }

    document.addEventListener('keydown', handleKeyDown, true)
    document.addEventListener('pointerdown', handlePointerDown, true)
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true)
      document.removeEventListener('pointerdown', handlePointerDown, true)
      delete document.documentElement.dataset.keyboardNavigation
    }
  }, [])

  useEffect(() => {
    // Opening a project turns this off: turn it back on so that a reload still restores the scroll position.
    function handBack() {
      window.history.scrollRestoration = 'auto'
    }

    window.addEventListener('beforeunload', handBack)
    return () => window.removeEventListener('beforeunload', handBack)
  }, [])

  useEffect(() => {
    // After a reload, a project is a full page: nothing is left under it.
    if (window.history.state?.fromPortfolio) window.history.replaceState(null, '')

    function syncLocation() {
      closing.current = false
      const url = new URL(window.location.href)
      setLocation((current) => current.url.href === url.href ? current : visit(current, url))
    }

    window.addEventListener('popstate', syncLocation)
    window.addEventListener('hashchange', syncLocation)
    return () => {
      window.removeEventListener('popstate', syncLocation)
      window.removeEventListener('hashchange', syncLocation)
    }
  }, [])

  useEffect(() => {
    document.title = channel ? `#${channel} · ${displayName}` : pageTitle(projectId, project)
  }, [channel, projectId, project])

  function handleLink(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    if (!(event.target instanceof Element)) return

    const link = event.target.closest<HTMLAnchorElement>('a[href]')
    if (!link) return
    const url = new URL(link.href)
    const isLocalDiscordLink = url.origin === window.location.origin && url.pathname === '/' && readChannel(url)
    if (!link.hasAttribute('data-route') && !isLocalDiscordLink) return

    event.preventDefault()
    if (url.href !== window.location.href) {
      const fromPortfolio = !channel && !projectId && !!readProjectId(url)
      // The list stays in place under the project. Otherwise, closing it would make the browser
      // jump to the `#projets` of the restored URL.
      if (fromPortfolio) window.history.scrollRestoration = 'manual'
      window.history.pushState(fromPortfolio ? { fromPortfolio } : null, '', url)
    }
    setLocation((current) => visit(current, url))
  }

  function closeProject() {
    if (closing.current) return
    closing.current = true
    window.history.back()
  }

  return (
    <div onClick={handleLink}>
      <a
        href="#contenu"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault()
          const content = document.getElementById('contenu')
          content?.focus({ preventScroll: true })
          content?.scrollIntoView({ block: 'start' })
        }}
      >
        Aller au contenu
      </a>
      {channel ? (
        <Suspense fallback={(
          <main id="contenu" tabIndex={-1} className="grid min-h-dvh place-content-center gap-4 bg-discord-base px-6 text-center text-white">
            <p role="status">Chargement du mode Discord…</p>
            <a className="font-medium text-discord-accent hover:underline" href="/" data-route>Retour au portfolio</a>
          </main>
        )}>
          <DiscordPortfolio key={channel} channelId={channel} navigationId={location.navigationId} />
        </Suspense>
      ) : projectId && !location.background ? (
        <ProjectPage key={projectId} project={project} navigationId={location.navigationId} />
      ) : (
        <>
          <Portfolio url={portfolio.url} navigationId={portfolio.navigationId} />
          <ProjectSheet project={project} onClose={closeProject} />
        </>
      )}
    </div>
  )
}

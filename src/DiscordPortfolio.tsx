import { ChannelView, DiscordUI } from '@arcscord/discord-ui'
import type { ChannelViewModel, MessageAuthor, MessageView } from '@arcscord/discord-ui'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { contactPlaceholder, contributions, displayName, profile, projects } from './content'
import { getProjectDetails } from './projectMarkdown'
import { discordProjectDetails } from './discordProjectDetails'
import { Icon } from './Icons'
import { channelIds, discordHref } from './navigation'
import type { ChannelId } from './navigation'
import { contributionStatsText, contributionStatsTitle, useContributionStats } from './contributionStats'
import '@arcscord/discord-ui/styles.css'
import './discord.css'

const projectImageUrls = projects.flatMap((project) => getProjectDetails(project.detailsFile)?.sections.flatMap((parts) =>
  parts.flatMap((part) => part.kind === 'image' && part.url.startsWith('https://') ? [part.url] : []),
) ?? [])

const accent = '#a78bfa'
const author: MessageAuthor = {
  id: 'arcoz',
  displayName,
  avatarUrl: profile.avatarUrl,
  avatarFallback: { background: '#c4b5fd', color: '#201b2c' },
}
const demoTimestamp = '2026-11-15T09:00:00Z'
const discordTokens = {
  background: '#262631',
  text: '#f4f2fa',
  strong: '#f4f2fa',
  muted: '#c3becf',
  accent,
  link: '#c4b5fd',
  containerSurface: '#32313e',
  containerOutline: '#494656',
  linkButtonBackground: '#3d3454',
  linkButtonText: '#f4f2fa',
}
const labels = {
  messages: 'Messages',
  emptyChannel: 'Aucun message pour le moment.',
  invalidTimestamp: 'Date indisponible',
  edited: '(modifié)',
  spoiler: 'Texte masqué',
  showSpoiler: 'Afficher le texte masqué',
  hideSpoiler: 'Masquer le texte',
}

function markdownLink({ label, href }: { label: string; href: string }) {
  return `[${label}](${href})`
}

const channels: Record<ChannelId, ChannelViewModel> = {
  bienvenue: {
    id: 'bienvenue',
    name: 'bienvenue',
    messages: [{
      id: 'accueil',
      author,
      timestamp: demoTimestamp,
      body: { kind: 'text', content: `Bienvenue sur mon portfolio !\n\n${profile.tagline}\n${profile.bio}` },
      components: [{
        id: 'navigation',
        kind: 'action-row',
        buttons: [{
          id: 'vers-projets',
          kind: 'link-button',
          label: 'Voir les projets',
          url: new URL(discordHref('projets'), window.location.href).href,
        }],
      }],
    }],
  },
  projets: {
    id: 'projets',
    name: 'projets',
    messages: projects.map((project): MessageView => ({
      id: project.id,
      author: { id: project.id, displayName: project.name, avatarUrl: project.iconUrl },
      timestamp: demoTimestamp,
      body: {
        kind: 'components-v2',
        components: [{
          id: `projet-${project.id}`,
          kind: 'container',
          accentColor: accent,
          components: [
            {
              id: 'description',
              kind: 'text-display',
              content: [project.description, project.history, project.contribution].filter(Boolean).join('\n\n'),
            },
            { id: 'stack', kind: 'text-display', content: `-# ${project.stack.join(' · ')}` },
            {
              id: 'liens',
              kind: 'action-row',
              buttons: [...(getProjectDetails(project.detailsFile) ? [{
                id: 'project-details',
                kind: 'button' as const,
                label: 'Détails',
                ariaLabel: `Détails – ${project.name}`,
                style: 'primary' as const,
              }] : []), ...project.links.map(({ label, href }) => ({
                id: href,
                kind: 'link-button',
                label,
                ariaLabel: `${label} – ${project.name}`,
                url: href,
              } as const))],
            },
          ],
        }],
      },
    })),
  },
  contributions: {
    id: 'contributions',
    name: 'contributions',
    messages: contributions.map((contribution): MessageView => ({
      id: contribution.id,
      author,
      timestamp: demoTimestamp,
      body: {
        kind: 'markdown',
        content: [
          `### ${contribution.name} · ${contribution.period}`,
          contribution.description,
          `-# ${contribution.stack.join(' · ')}`,
          contribution.links.map(markdownLink).join(' · '),
        ].join('\n\n'),
      },
    })),
  },
  contact: {
    id: 'contact',
    name: 'contact',
    messages: [{
      id: 'coordonnees',
      author,
      timestamp: demoTimestamp,
      body: {
        kind: 'markdown',
        content: [profile.email, ...profile.profiles.map(markdownLink)].filter(Boolean).join('\n') || contactPlaceholder,
      },
      components: profile.email ? [{
        id: 'contact-actions',
        kind: 'action-row',
        buttons: [{ id: 'email', kind: 'button', label: 'Écrire un e-mail', style: 'secondary' }],
      }] : undefined,
    }],
  },
}

function ChannelNavigation({ channelId }: { channelId: ChannelId }) {
  const [expanded, setExpanded] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  function handleNavigationKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
    if (event.key === 'Escape' && expanded) {
      event.preventDefault()
      setExpanded(false)
      toggle.current?.focus()
      return
    }

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('nav a'))
    const index = links.indexOf(event.target as HTMLAnchorElement)
    if (index === -1) return

    event.preventDefault()
    let nextIndex = index
    if (event.key === 'ArrowDown') nextIndex = (index + 1) % links.length
    if (event.key === 'ArrowUp') nextIndex = (index - 1 + links.length) % links.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = links.length - 1
    links[nextIndex]?.focus()
  }

  return (
    <div onKeyDown={handleNavigationKey} className="min-w-0 border-b border-discord-line bg-discord-rail md:border-r md:border-b-0 md:px-3 md:pt-6">
      <button
        ref={toggle}
        type="button"
        aria-controls="salons"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="flex min-h-11 w-full items-center justify-between gap-3 px-5 text-left text-sm font-semibold text-discord-muted hover:text-discord-text focus-visible:outline-offset-[-4px] md:hidden"
      >
        Salons <Icon name="chevron" className={expanded ? 'rotate-180' : undefined} />
      </button>
      <nav id="salons" aria-label="Salons textuels" className={`px-3 pb-3 md:block md:px-0 ${expanded ? 'block' : 'hidden'}`}>
        <p aria-hidden="true" className="mb-3 hidden px-2.5 text-xs font-semibold text-discord-muted md:block">Salons textuels</p>
        <ul className="space-y-1" role="list">
          {channelIds.map((id) => (
            <li key={id}>
              <a
                href={discordHref(id)}
                data-route
                aria-current={channelId === id ? 'page' : undefined}
                onClick={() => setExpanded(false)}
                className="flex min-h-10 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium text-discord-muted motion-safe:transition-colors hover:bg-discord-line hover:text-discord-text aria-[current=page]:bg-[#38304f] aria-[current=page]:text-discord-accent"
              >
                <Icon name="hash" className="size-4.5" /> {id}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

export default function DiscordPortfolio({ channelId, navigationId }: { channelId: ChannelId; navigationId: number }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [openProjects, setOpenProjects] = useState<ReadonlySet<string>>(() => new Set())
  const pendingInteraction = useRef<{ message: HTMLElement; history: HTMLElement; scrollTop: number; opening: boolean } | null>(null)

  useLayoutEffect(() => {
    const pending = pendingInteraction.current
    if (!pending) return
    pendingInteraction.current = null
    const { message, history, scrollTop, opening } = pending
    history.scrollTop = scrollTop
    const label = opening ? 'Retour' : 'Détails'
    const button = Array.from(message.querySelectorAll('button')).find((item) => item.textContent === label)
    button?.focus({ preventScroll: true })
    if (!opening && message.getBoundingClientRect().bottom < history.getBoundingClientRect().top) {
      message.scrollIntoView({ block: 'start' })
    }
  }, [openProjects])
  const contributionStats = useContributionStats()
  const channel = channelId === 'contributions' ? {
    ...channels.contributions,
    messages: channels.contributions.messages.map((message, index): MessageView => ({
      ...message,
      body: {
        kind: 'markdown',
        content: `${message.body?.kind === 'markdown' ? message.body.content : ''}\n\n${contributionStatsText(contributionStats[message.id])}\n-# ${contributionStatsTitle(contributionStats[message.id], contributions[index].repositories)}`,
      },
    })),
  } : channelId === 'projets' ? {
    ...channels.projets,
    messages: channels.projets.messages.map((message): MessageView => {
      const project = projects.find((item) => item.id === message.id)
      const details = getProjectDetails(project?.detailsFile)
      return openProjects.has(message.id) && details && project ? {
        id: message.id,
        author: message.author,
        timestamp: message.timestamp,
        edited: true,
        body: { kind: 'components-v2', components: discordProjectDetails(details, project, accent) },
      } : message
    }),
  } : channels[channelId]

  useEffect(() => {
    window.scrollTo({ top: 0 })
    if (navigationId > 0) heading.current?.focus({ preventScroll: true })
  }, [channelId, navigationId])

  return (
    <div ref={root} className="portfolio-discord flex h-dvh min-h-[26rem] flex-col bg-discord-base text-discord-text">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-discord-line px-5 py-2.5 md:px-7">
        <span className="py-1.5 text-xl font-semibold tracking-tight">Portfolio</span>
        <a href="/" data-route className="inline-flex min-h-10 items-center gap-2 rounded-sm text-sm font-medium text-discord-accent hover:underline hover:underline-offset-4">
          <Icon name="left" /> Retour au portfolio
        </a>
      </header>

      <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[13.5rem_minmax(0,1fr)] md:grid-rows-1">
        <ChannelNavigation key={channelId} channelId={channelId} />
        <main id="contenu" tabIndex={-1} className="min-h-0 min-w-0 focus-visible:outline-offset-[-4px]">
          <DiscordUI theme="dark" tokens={discordTokens} locale="fr-FR" timeZone="Europe/Zurich" labels={labels} allowRemoteMedia={false} remoteMediaAllowlist={projectImageUrls} className="h-full">
            <ChannelView
              channel={channel}
              composer={false}
              height="100%"
              autoScroll={false}
              showDateSeparators={false}
              onButtonClick={(id, context) => {
                if ((id === 'project-details' || id === 'project-back') && context.messageId) {
                  const projectId = context.messageId
                  const index = projects.findIndex((project) => project.id === projectId)
                  if (channelId !== 'projets' || index < 0) return
                  const message = root.current?.querySelectorAll<HTMLElement>('.dui-message-list-item')[index]
                  const history = message?.closest<HTMLElement>('.dui-channel-history')
                  const opening = id === 'project-details'
                  if (message && history) pendingInteraction.current = { message, history, scrollTop: history.scrollTop, opening }
                  setOpenProjects((current) => {
                    const next = new Set(current)
                    if (opening) next.add(projectId)
                    else next.delete(projectId)
                    return next
                  })
                }
                if (id === 'email' && profile.email) window.location.href = `mailto:${profile.email}`
              }}
              header={(
                <div className="flex shrink-0 items-center border-b border-discord-line px-5 py-3.5 md:px-7">
                  <h1 ref={heading} tabIndex={-1} className="flex w-fit items-center gap-2.5 rounded-sm text-lg font-semibold tracking-tight">
                    <Icon name="hash" className="size-5 text-discord-muted" /> {channelId}
                  </h1>
                </div>
              )}
            />
          </DiscordUI>
        </main>
      </div>
    </div>
  )
}

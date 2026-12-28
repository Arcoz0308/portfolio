import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import Markdown from 'react-markdown'
import type { Project } from './content'
import { Icon, linkIcon } from './Icons'
import { discordHref } from './navigation'
import { getProjectDetails, safeMarkdownUrl } from './projectMarkdown'
import { SiteHeader } from './SiteHeader'

function BackLink() {
  return (
    <a href="/#projets" data-route className="text-link min-h-11 text-sm">
      <Icon name="left" /> Tous les projets
    </a>
  )
}

export function ProjectArticle({ project, heading }: { project: Project; heading: RefObject<HTMLHeadingElement | null> }) {
  const details = getProjectDetails(project.detailsFile)

  return (
    <article className="project-article relative max-w-3xl">
      <div className="flex items-center gap-4 sm:gap-5">
        <img
          src={project.iconUrl}
          alt=""
          width="80"
          height="80"
          data-shared="icon"
          className="size-16 shrink-0 rounded-2xl border border-line object-cover sm:size-20"
        />
        <h1 id="project-title" ref={heading} tabIndex={-1} className="min-w-0 text-[1.6rem] leading-tight font-bold tracking-[-0.035em] wrap-anywhere sm:text-5xl">
          <span data-shared="title" className="inline-block">{project.name}</span>
        </h1>
      </div>
      <div className="project-article-body">
        <div className="mt-6 flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-lilac px-2 py-1 text-xs font-semibold text-accent">{project.category}</span>
          <ul aria-label="Technologies" className="flex flex-wrap gap-1.5" role="list">
            {project.stack.map((technology) => (
              <li key={technology} className="rounded-md border border-line bg-white px-2 py-1 text-xs font-medium text-muted">{technology}</li>
            ))}
          </ul>
        </div>
        {(project.links.length > 0 || project.id === 'discord-ui') && (
          <div className="mt-5 flex flex-wrap gap-2.5">
            {project.links.map((link) => (
              <a key={link.href} href={link.href} className="project-button">
                <Icon name={linkIcon(link)} className="size-4.5" /> {link.label}
              </a>
            ))}
            {project.id === 'discord-ui' && (
              <a href={discordHref('projets')} data-route className="project-button">
                Voir en action <Icon name="right" />
              </a>
            )}
          </div>
        )}
        <div className="project-markdown mt-8 border-t border-line pt-8">
          {details ? (
            <Markdown
              skipHtml
              urlTransform={(url, key) => safeMarkdownUrl(url, key === 'src') || ''}
              components={{ img: ({ src, alt, title }) => src ? <img src={src} alt={alt || ''} title={title} loading="lazy" /> : <span>{alt}</span> }}
            >
              {details.markdown}
            </Markdown>
          ) : <p>{project.description}</p>}
        </div>
      </div>
    </article>
  )
}

export function ProjectPage({ project, navigationId }: { project?: Project; navigationId: number }) {
  const heading = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    if (navigationId === 0) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [navigationId])

  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main id="contenu" tabIndex={-1} className="site-shell pt-6 pb-16 focus-visible:outline-offset-[-4px] sm:pt-8">
        <BackLink />
        {project ? (
          <div className="mt-6">
            <ProjectArticle project={project} heading={heading} />
          </div>
        ) : (
          <div className="mt-6">
            <h1 ref={heading} tabIndex={-1} className="w-fit text-3xl font-bold tracking-tight sm:text-5xl">Projet introuvable</h1>
            <p className="mt-3 text-muted">Ce projet n’existe pas ou son adresse a changé. Retrouve les autres depuis la liste.</p>
          </div>
        )}
      </main>
    </div>
  )
}

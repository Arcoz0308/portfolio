import type { Project } from './content'
import { Icon, linkIcon } from './Icons'
import { projectHref } from './navigation'

export function projectCardId(projectId: string) {
  return `projet-${projectId}`
}

export function ProjectCard({ project, id }: { project: Project; id?: string }) {
  return (
    <article className="project-card relative flex h-full flex-col rounded-xl border border-line bg-white p-5 sm:p-6 lg:min-h-48">
      <div className="flex items-center gap-3.5">
        <img src={project.iconUrl} alt="" width="48" height="48" className="size-12 shrink-0 rounded-xl border border-line object-cover" data-shared="icon" />
        <span className="rounded-md bg-lilac px-2 py-1 text-xs leading-tight font-semibold text-accent">{project.category}</span>
      </div>
      <h3 className="mt-3.5 text-xl leading-tight font-bold tracking-[-0.035em] wrap-anywhere sm:text-[1.35rem]">
        <a id={id} href={projectHref(project.id)} data-route className="project-card-link">
          <span data-shared="title" className="inline-block">{project.name}</span>
        </a>
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{project.description}</p>
      {project.history && <p className="mt-2 text-xs leading-relaxed font-medium text-muted">{project.history}</p>}
      {project.contribution && <p className="mt-2 text-sm leading-relaxed text-muted">{project.contribution}</p>}
      <ul aria-label={`Technologies – ${project.name}`} className="mt-4 mb-2 flex flex-wrap gap-1.5" role="list">
        {project.stack.map((technology) => (
          <li key={technology} className="rounded-md bg-paper px-2 py-1 text-xs font-medium text-muted">{technology}</li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between gap-4 pt-2 text-sm">
        <span aria-hidden="true" className="inline-flex min-h-11 items-center gap-1.5 font-medium text-accent">
          Détails <Icon name="right" className="project-card-arrow size-3.5" />
        </span>
        <div className="relative z-10 -mr-3 flex">
          {project.links.map((link) => (
            <a key={link.href} href={link.href} title={link.label} aria-label={`${link.label} – ${project.name}`} className="grid size-11 place-content-center rounded-lg text-muted motion-safe:transition-colors hover:bg-lilac hover:text-accent focus-visible:outline-offset-[-2px]">
              <Icon name={linkIcon(link)} className="size-5" />
            </a>
          ))}
        </div>
      </div>
    </article>
  )
}

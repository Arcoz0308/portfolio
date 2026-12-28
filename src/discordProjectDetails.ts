import type { ContainerChild, MessageComponent } from '@arcscord/discord-ui'
import type { Project } from './content'
import type { ProjectDetails } from './projectMarkdown'

export function discordProjectDetails(details: ProjectDetails, project: Project, accentColor: string): MessageComponent[] {
  return [
    {
      id: `${project.id}-retour`,
      kind: 'action-row',
      buttons: [{ id: 'project-back', kind: 'button', label: 'Retour', ariaLabel: `Retour au résumé – ${project.name}`, style: 'secondary' }],
    },
    ...details.sections.map((parts, sectionIndex): MessageComponent => ({
      id: `${project.id}-section-${sectionIndex}`,
      kind: 'container',
      accentColor,
      components: parts.map((part, partIndex): ContainerChild => {
        const id = `${project.id}-${sectionIndex}-${partIndex}`
        return part.kind === 'image'
          ? { id, kind: 'media-gallery', items: [{ id, url: part.url, alt: part.alt }] }
          : { id, kind: 'text-display', content: part.content }
      }),
    })),
    {
      id: `${project.id}-technologies`,
      kind: 'container',
      accentColor,
      components: [
        { id: `${project.id}-stack`, kind: 'text-display', content: `-# ${project.stack.join(' · ')}` },
        ...(project.links.length > 0 ? [{
          id: `${project.id}-liens`,
          kind: 'action-row' as const,
          buttons: project.links.map(({ label, href }) => ({
            id: href,
            kind: 'link-button' as const,
            label,
            ariaLabel: `${label} – ${project.name}`,
            url: href,
          })),
        }] : []),
      ],
    },
  ]
}

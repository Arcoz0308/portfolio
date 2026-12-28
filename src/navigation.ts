import { displayName } from './content'
import type { Project } from './content'

export const channelIds = ['bienvenue', 'projets', 'contributions', 'contact'] as const
export type ChannelId = (typeof channelIds)[number]

export function discordHref(channel: ChannelId = 'bienvenue') {
  return `/?mode=discord&salon=${channel}`
}

export function readChannel(url: URL): ChannelId | undefined {
  if (readProjectId(url) || url.searchParams.get('mode') !== 'discord') return undefined

  return channelIds.find((id) => id === url.searchParams.get('salon')) ?? 'bienvenue'
}

export function projectHref(id: string) {
  return `/projets/${id}`
}

export function readProjectId(url: URL): string | undefined {
  return url.pathname.match(/^\/projets\/([^/]+)\/?$/)?.[1]
}

export function pageTitle(projectId?: string, project?: Project) {
  if (!projectId) return `${displayName} · Projets Discord`
  return `${project?.name ?? 'Projet introuvable'} · ${displayName}`
}

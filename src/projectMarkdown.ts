import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkStringify from 'remark-stringify'
import type { Definition, Nodes, Root, RootContent } from 'mdast'

const processor = unified().use(remarkParse).use(remarkStringify)

export type MarkdownPart = { kind: 'text'; content: string } | { kind: 'image'; url: string; alt: string }
export type ProjectDetails = { markdown: string; sections: MarkdownPart[][] }

// Only used to resolve relative URLs, also when pages are pre-rendered in Node.
const baseUrl = 'https://portfolio.invalid'

export function safeMarkdownUrl(value: string, image = false): string | undefined {
  try {
    const url = new URL(value, baseUrl)
    if (image) {
      if (/^https:\/\//i.test(value) && url.protocol === 'https:') return url.href
      return value.startsWith('/') && url.origin === baseUrl ? value : undefined
    }
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? value : undefined
  } catch {
    return undefined
  }
}

function definitionKey(value: string) {
  return value.trim().replace(/\s+/g, ' ').toUpperCase()
}

function collectDefinitions(node: Nodes, definitions: Map<string, Definition>) {
  if (node.type === 'definition' && !definitions.has(definitionKey(node.identifier))) {
    definitions.set(definitionKey(node.identifier), node)
  }
  if ('children' in node) node.children.forEach((child) => collectDefinitions(child, definitions))
}

function sanitize(node: Nodes, definitions: Map<string, Definition>): Nodes[] {
  if (node.type === 'html' || node.type === 'definition') return []
  if (node.type === 'imageReference' || node.type === 'linkReference') {
    const definition = definitions.get(definitionKey(node.identifier))
    if (!definition) return node.type === 'imageReference' ? [{ type: 'text', value: node.alt || '' }] : node.children
    return sanitize(node.type === 'imageReference'
      ? { type: 'image', url: definition.url, title: definition.title, alt: node.alt }
      : { type: 'link', url: definition.url, title: definition.title, children: node.children }, definitions)
  }
  if (node.type === 'image') {
    const url = safeMarkdownUrl(node.url, true)
    return url ? [{ ...node, url }] : [{ type: 'text', value: node.alt || '' }]
  }
  if (node.type === 'link' && !safeMarkdownUrl(node.url)) return node.children.flatMap((child) => sanitize(child, definitions))
  if ('children' in node) {
    return [{ ...node, children: node.children.flatMap((child) => sanitize(child, definitions)) } as Nodes]
  }
  return [node]
}

// Split the tree around images while preserving surrounding Markdown structure.
function splitImages(node: Nodes): Nodes[] {
  if (!('children' in node)) return [node]
  const result: Nodes[] = []
  let children: Nodes[] = []
  function flush() {
    if (children.length) result.push({ ...node, children } as Nodes)
    children = []
  }
  for (const child of node.children) {
    for (const part of splitImages(child)) {
      if (part.type === 'image') {
        flush()
        result.push(part)
      } else children.push(part)
    }
  }
  flush()
  return result
}

function stringify(children: RootContent[]) {
  return processor.stringify({ type: 'root', children }).trim()
}

export function parseProjectMarkdown(source: string): ProjectDetails {
  const root = processor.parse(source) as Root
  const definitions = new Map<string, Definition>()
  collectDefinitions(root, definitions)
  const clean = sanitize(root, definitions)[0] as Root
  const sections: MarkdownPart[][] = []
  let parts: MarkdownPart[] = []
  let text: RootContent[] = []
  function flushText() {
    const content = stringify(text)
    if (content) parts.push({ kind: 'text', content })
    text = []
  }
  function flushSection() {
    flushText()
    if (parts.length) sections.push(parts)
    parts = []
  }
  for (const node of clean.children) {
    if (node.type === 'heading' && node.depth === 2) flushSection()
    for (const part of splitImages(node)) {
      if (part.type === 'image') {
        flushText()
        parts.push({ kind: 'image', url: part.url, alt: part.alt || '' })
      } else text.push(part as RootContent)
    }
  }
  flushSection()
  return { markdown: stringify(clean.children), sections }
}

const sources = import.meta.glob<string>('./projects/*.md', { query: '?raw', import: 'default', eager: true })
const details = new Map(Object.entries(sources).map(([path, source]) => [path, parseProjectMarkdown(source)]))

export function getProjectDetails(path?: string) {
  return path ? details.get(path) : undefined
}

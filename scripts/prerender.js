import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
}

function replaceOnce(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`dist/index.html ne contient pas ${pattern}`)
  return html.replace(pattern, () => replacement)
}

const template = await readFile('dist/index.html', 'utf8')
const server = await createServer({
  // Keeps the cache of a running dev server untouched.
  cacheDir: 'node_modules/.vite-prerender',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
})

try {
  const { renderProjectPages } = await server.ssrLoadModule('/src/prerender.tsx')
  for (const page of renderProjectPages()) {
    let html = replaceOnce(template, /<title>.*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    html = replaceOnce(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${escapeHtml(page.description)}" />`)
    html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${page.html}</div>`)
    await mkdir(`dist${page.path}`, { recursive: true })
    await writeFile(`dist${page.path}/index.html`, html)
    console.log(`dist${page.path}/index.html`)
  }
} finally {
  await server.close()
}

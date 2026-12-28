import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { projects } from './content'
import { pageTitle, projectHref } from './navigation'

export function renderProjectPages() {
  return projects.map((project) => ({
    path: projectHref(project.id),
    title: pageTitle(project.id, project),
    description: project.description,
    html: renderToString(
      <StrictMode>
        <App initialUrl={new URL(projectHref(project.id), 'https://portfolio.invalid')} />
      </StrictMode>,
    ),
  }))
}

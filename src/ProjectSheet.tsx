import { useLayoutEffect, useRef, useState } from 'react'
import type { Project } from './content'
import { Icon } from './Icons'
import { ProjectCard, projectCardId } from './ProjectCard'
import { ProjectArticle } from './ProjectPage'

// Position inside the sheet, ignoring any transform in progress.
function layoutPosition(element: HTMLElement, sheet: HTMLElement) {
  let left = 0
  let top = -sheet.scrollTop
  for (let current: HTMLElement | null = element; current && current !== sheet; current = current.offsetParent as HTMLElement | null) {
    left += current.offsetLeft
    top += current.offsetTop
  }
  return { left, top }
}

// Closed, the sheet looks exactly like the card it comes from: same place, same crop,
// with its icon and title over those of the card.
function matchCard(sheet: HTMLElement, card: HTMLElement) {
  const cardRect = card.getBoundingClientRect()
  sheet.style.setProperty('--sheet-from', `translate(${cardRect.left - sheet.offsetLeft}px, ${cardRect.top - sheet.offsetTop}px)`)
  sheet.style.setProperty('--sheet-crop', `inset(0 ${Math.max(0, sheet.offsetWidth - cardRect.width)}px ${Math.max(0, sheet.offsetHeight - cardRect.height)}px 0 round 0.75rem)`)

  const copy = sheet.querySelector<HTMLElement>('.project-sheet-card')
  if (copy) {
    copy.style.top = `${sheet.scrollTop}px`
    copy.style.width = `${cardRect.width}px`
    copy.style.height = `${cardRect.height}px`
  }

  for (const name of ['icon', 'title']) {
    const source = card.querySelector(`[data-shared="${name}"]`)?.getBoundingClientRect()
    const target = sheet.querySelector<HTMLElement>(`.project-article [data-shared="${name}"]`)
    if (!source || !target) continue
    const position = layoutPosition(target, sheet)
    const scale = source.width / target.offsetWidth
    const x = source.left - cardRect.left - position.left
    const y = source.top - cardRect.top + (source.height - target.offsetHeight * scale) / 2 - position.top
    target.style.setProperty('--shared-from', `translate(${x}px, ${y}px) scale(${scale})`)
  }
}

export function ProjectSheet({ project, onClose }: { project?: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const pressedBackdrop = useRef(false)
  // Keep the last project rendered while the sheet slides away.
  const [shown, setShown] = useState(project)
  if (project && project !== shown) setShown(project)

  useLayoutEffect(() => {
    const element = dialog.current
    if (!project || !element) return
    const card = document.getElementById(projectCardId(project.id))?.closest<HTMLElement>('.project-card')
    const { overflow, paddingRight } = document.body.style
    document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`
    document.body.style.overflow = 'hidden'
    // While the sheet is still closing, it reopens from where it is instead.
    if (getComputedStyle(element).visibility === 'hidden') {
      element.dataset.instant = ''
      element.scrollTop = 0
      if (card) matchCard(element, card)
      void element.offsetWidth
      delete element.dataset.instant
    }
    if (card) card.dataset.opened = ''
    element.showModal()
    element.scrollTop = 0
    heading.current?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
      if (card) {
        matchCard(element, card)
        delete card.dataset.opened
      }
      element.close()
    }
  }, [project])

  return (
    <>
      <dialog
        ref={dialog}
        aria-labelledby="project-title"
        className="project-sheet"
        onCancel={(event) => {
          event.preventDefault()
          onClose()
        }}
        onClose={() => {
          if (dialog.current?.open) return
          // Browsers may force-close a dialog on a repeated Escape.
          if (project) onClose()
          // Any earlier, React or the `#projets` in the restored URL would take the focus back.
          else if (shown) document.getElementById(projectCardId(shown.id))?.focus({ preventScroll: true })
        }}
        onPointerDown={(event) => { pressedBackdrop.current = event.target === event.currentTarget }}
        onClick={(event) => {
          if (pressedBackdrop.current && event.target === event.currentTarget) onClose()
        }}
      >
        {shown && (
          <div className="relative min-h-full px-5 pb-16 sm:px-10">
            <div inert aria-hidden="true" className="project-sheet-card">
              <ProjectCard project={shown} />
            </div>
            <div className="project-sheet-close sticky top-3 z-10 -mx-2 flex h-0 justify-end sm:-mx-6">
              <button type="button" onClick={onClose} aria-label={`Fermer – ${shown.name}`} title="Fermer" className="grid size-11 place-content-center rounded-full bg-paper text-muted motion-safe:transition-colors hover:bg-lilac hover:text-accent focus-visible:outline-offset-[-2px]">
                <Icon name="close" className="size-5" />
              </button>
            </div>
            <div className="pt-14 sm:pt-10">
              <ProjectArticle project={shown} heading={heading} />
            </div>
          </div>
        )}
      </dialog>
      <div aria-hidden="true" className="project-sheet-backdrop" />
    </>
  )
}

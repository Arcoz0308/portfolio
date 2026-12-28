import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource/sansation/latin-400.css'
import '@fontsource/sansation/latin-400-italic.css'
import '@fontsource/sansation/latin-700.css'
import { App } from './App'
import './styles.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App initialUrl={new URL(window.location.href)} />
  </StrictMode>
)

// Project pages are pre-rendered at build time.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import PlugApp from './app/(frontend)/PlugApp'
import './app/(frontend)/styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PlugApp />
  </StrictMode>,
)

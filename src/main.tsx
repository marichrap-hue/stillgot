import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/fixel-display/400.css'
import '@fontsource/kibernetyk-mono/400.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

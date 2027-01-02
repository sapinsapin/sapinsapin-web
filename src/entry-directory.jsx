import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Directory from './Directory'
import './index.css'
import './directory.css'

createRoot(document.getElementById('root')).render(
  <StrictMode><Directory /></StrictMode>,
)

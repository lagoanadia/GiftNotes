import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AskHost } from './components/Ask'
import './styles.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /><AskHost /></StrictMode>)

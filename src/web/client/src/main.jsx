import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { LogProvider } from './context/LogContext'
import { CampaignProvider } from './context/CampaignContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LogProvider>
      <CampaignProvider>
        <App />
      </CampaignProvider>
    </LogProvider>
  </StrictMode>,
)

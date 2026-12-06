import { createRoot } from 'react-dom/client'
import Portfolio from './Portfolio.jsx'
import { createMonitoring } from './monitoring.js'
import './portfolio.css'

const monitoring = createMonitoring(import.meta.env, window.location)
function reportRenderError(error, errorInfo) {
  monitoring.recordError(error)
  console.error(error, errorInfo.componentStack)
}
const rootOptions = import.meta.env.PROD
  ? {
      onUncaughtError: reportRenderError,
      onCaughtError: reportRenderError,
    }
  : undefined

createRoot(document.getElementById('root'), rootOptions).render(
  <Portfolio monitoring={monitoring} />,
)

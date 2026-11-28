import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { LanguageProvider } from './i18n/LanguageProvider'
import { ThemeProvider } from './theme/ThemeProvider'
import App from './App'
import './index.css'

// The dashboard is a separate lazily loaded bundle, so visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'))
const isAdmin = /^\/admin(\/|$)/.test(window.location.pathname)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
      <LanguageProvider>
        {isAdmin ? (
          <Suspense fallback={null}>
            <AdminApp />
          </Suspense>
        ) : (
          <App />
        )}
      </LanguageProvider>
      </ThemeProvider>
    </MotionConfig>
  </StrictMode>,
)

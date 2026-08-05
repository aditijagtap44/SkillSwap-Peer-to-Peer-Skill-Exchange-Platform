// React StrictMode enables additional development warnings and checks
import { StrictMode } from 'react'
// createRoot is the React 18 API for rendering the app into the DOM
import { createRoot } from 'react-dom/client'
// BrowserRouter provides client-side routing using the History API
import { BrowserRouter } from 'react-router-dom'
// AuthProvider wraps the app to provide authentication context to all components
import { AuthProvider } from './context/AuthContext'
// Global CSS file — imports Tailwind CSS utility classes
import './index.css'
// App is the root component that contains all routes and layout
import App from './App.jsx'

/**
 * Application Entry Point — renders the React app into the DOM.
 * The component tree is wrapped with:
 *  - StrictMode: enables extra development checks and warnings
 *  - BrowserRouter: provides client-side routing for all pages
 *  - AuthProvider: makes authentication state available app-wide
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)

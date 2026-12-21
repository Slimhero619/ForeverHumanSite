import { Component, type ErrorInfo, type ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import HomePage from './pages/HomePage'
import ThoughtsPage from './pages/ThoughtsPage'
import CreatorsPage from './pages/CreatorsPage'
import CreatorApplicationPage from './pages/CreatorApplicationPage'

interface ErrorBoundaryState {
  hasError: boolean
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled app error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bg text-primary flex flex-col items-center justify-center px-6 text-center">
          <h1 className="font-display text-4xl tracking-wide uppercase mb-3">
            Something went wrong
          </h1>
          <p className="text-secondary max-w-md mb-6">
            An unexpected error occurred while rendering this page. Please refresh or return home.
          </p>
          <a
            href="/"
            className="inline-flex items-center px-6 py-3 bg-accent text-bg font-semibold text-sm rounded-sm hover:bg-accent-hover transition-colors"
          >
            Back to Home
          </a>
        </div>
      )
    }
    return this.props.children
  }
}

function NotFoundPage() {
  return (
    <section className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-32 text-center">
      <p className="text-accent text-xs font-semibold tracking-widest uppercase mb-3">404</p>
      <h1 className="font-display text-4xl md:text-5xl tracking-wide uppercase text-primary mb-4">
        Page Not Found
      </h1>
      <p className="text-secondary max-w-md mb-8">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center px-6 py-3 bg-accent text-bg font-semibold text-sm rounded-sm hover:bg-accent-hover transition-colors"
      >
        Back to Home
      </Link>
    </section>
  )
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppErrorBoundary>
        <BrowserRouter>
          <div className="min-h-screen bg-bg">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-accent focus:text-bg focus:font-semibold focus:rounded-sm"
            >
              Skip to main content
            </a>
            <Navbar />
            <main id="main-content">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/thoughts" element={<ThoughtsPage />} />
                <Route path="/creators" element={<CreatorsPage />} />
                <Route path="/creators/apply" element={<CreatorApplicationPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AppErrorBoundary>
    </MotionConfig>
  )
}

export default App

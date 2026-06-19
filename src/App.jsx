import React, { Suspense, useEffect, useState, useCallback } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import ErrorBoundary from './components/ErrorBoundary'
import LoadingFallback from './components/LoadingFallback'
import WelcomeModal from './components/WelcomeModal'
import { getUserProfile, isProfileComplete } from './utils/userProfile'
import { registerOnboardingTrigger, unregisterOnboardingTrigger } from './utils/onboarding'
import RequireAuth from './components/RequireAuth'

// Always-loaded (small, needed on every page)
import ParticleBurst from './components/ParticleBurst'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Lazy-loaded route components
const HeroSection = React.lazy(() => import('./components/HeroSection'))
const HowItWorks = React.lazy(() => import('./components/HowItWorks'))
const LiveRadarMap = React.lazy(() => import('./components/LiveRadarMap'))
const FoodScanner = React.lazy(() => import('./components/FoodScanner'))
const SmartMatcher = React.lazy(() => import('./components/SmartMatcher'))
const ImpactDashboard = React.lazy(() => import('./components/ImpactDashboard'))
const CommunityFeed = React.lazy(() => import('./components/CommunityFeed'))
const Leaderboard = React.lazy(() => import('./components/Leaderboard'))
const ResponsibleAI = React.lazy(() => import('./components/ResponsibleAI'))
const About = React.lazy(() => import('./pages/About'))
const AiEthics = React.lazy(() => import('./pages/AiEthics'))
const Volunteer = React.lazy(() => import('./pages/Volunteer'))
const Settings = React.lazy(() => import('./pages/Settings'))
const ActivePickup = React.lazy(() => import('./pages/ActivePickup'))
const ActiveDelivery = React.lazy(() => import('./pages/ActiveDelivery'))
const NotFound = React.lazy(() => import('./pages/NotFound'))

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

/* ── Page Transition Wrapper ── */
const pageVariants = {
  initial: { opacity: 0, y: 20, scale: 0.99 },
  in: { opacity: 1, y: 0, scale: 1 },
  out: { opacity: 0, y: -12, scale: 0.99 },
}
const pageTransition = { type: 'spring', stiffness: 260, damping: 28, mass: 0.85 }

function PageWrapper({ children }) {
  return (
    <motion.div initial="initial" animate="in" exit="out" variants={pageVariants} transition={pageTransition} style={{ position: 'relative', zIndex: 1 }}>
      {children}
    </motion.div>
  )
}

/* ── Animated Routes ── */
function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><HeroSection /><HowItWorks /><ResponsibleAI /></PageWrapper></Suspense>} />
        <Route path="/map" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><RequireAuth><LiveRadarMap /></RequireAuth></PageWrapper></Suspense>} />
        <Route path="/scanner" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><RequireAuth><FoodScanner /></RequireAuth></PageWrapper></Suspense>} />
        <Route path="/match" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><RequireAuth><SmartMatcher /></RequireAuth></PageWrapper></Suspense>} />
        <Route path="/impact" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><RequireAuth><ImpactDashboard /></RequireAuth></PageWrapper></Suspense>} />
        <Route path="/community" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><RequireAuth><CommunityFeed /></RequireAuth></PageWrapper></Suspense>} />
        <Route path="/leaderboard" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><Leaderboard /></PageWrapper></Suspense>} />
        <Route path="/about" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><About /></PageWrapper></Suspense>} />
        <Route path="/ai-ethics" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><AiEthics /></PageWrapper></Suspense>} />
        <Route path="/settings" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><RequireAuth><Settings /></RequireAuth></PageWrapper></Suspense>} />
        <Route path="/volunteer" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><RequireAuth><Volunteer /></RequireAuth></PageWrapper></Suspense>} />
        <Route path="*" element={<Suspense fallback={<LoadingFallback />}><PageWrapper><NotFound /></PageWrapper></Suspense>} />
      </Routes>
    </AnimatePresence>
  )
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <AnimatedRoutes />
      <Routes>
        <Route path="/active-pickup" element={<Suspense fallback={<LoadingFallback />}><ActivePickup /></Suspense>} />
        <Route path="/active-delivery" element={<Suspense fallback={<LoadingFallback />}><ActiveDelivery /></Suspense>} />
      </Routes>
      <Footer />
    </>
  )
}

/* ── Inner App (inside Router) ── */
function AppInner() {
  const [, setUserProfile] = useState(() => getUserProfile());
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [pendingRoute, setPendingRoute] = useState(null);
  const navigate = useNavigate();

  // Register the global trigger
  useEffect(() => {
    registerOnboardingTrigger((route) => {
      setPendingRoute(route);
      setOnboardingOpen(true);
    });
    return () => unregisterOnboardingTrigger();
  }, []);

  const handleOnboardingComplete = useCallback((profile, route) => {
    setUserProfile(profile);
    setOnboardingOpen(false);
    if (route) navigate(route);
  }, [navigate]);

  return (
    <>
      <ParticleBurst />
      <WelcomeModal open={onboardingOpen} onComplete={handleOnboardingComplete} pendingRoute={pendingRoute} />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-md)',
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            fontSize: '14px',
            fontWeight: 500,
            borderRadius: '12px',
            padding: '12px 20px',
          },
          success: { iconTheme: { primary: 'var(--primary)', secondary: '#ffffff' } },
          error: { iconTheme: { primary: 'var(--danger)', secondary: '#ffffff' } },
        }}
      />
      <AppRoutes />
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <Router>
          <ScrollToTop />
          <AppInner />
        </Router>
    </ErrorBoundary>
  )
}

export default App

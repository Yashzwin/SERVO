import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import HowItWorks from './components/HowItWorks'
import LiveRadarMap from './components/LiveRadarMap'
import FoodScanner from './components/FoodScanner'
import SmartMatcher from './components/SmartMatcher'
import ImpactDashboard from './components/ImpactDashboard'
import CommunityFeed from './components/CommunityFeed'
import Leaderboard from './components/Leaderboard'
import ResponsibleAI from './components/ResponsibleAI'
import Footer from './components/Footer'

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#111814',
            color: '#f0fdf4',
            border: '1px solid #166534',
          },
        }}
      />
      <Navbar />
      <HeroSection />
      <HowItWorks />
      <LiveRadarMap />
      <FoodScanner />
      <SmartMatcher />
      <ImpactDashboard />
      <CommunityFeed />
      <Leaderboard />
      <ResponsibleAI />
      <Footer />
    </>
  )
}

export default App

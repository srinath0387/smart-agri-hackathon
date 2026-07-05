import { useState } from 'react'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import Chat from './components/Chat'
import CropRecommendation from './components/CropRecommendation'
import DiseaseDetection from './components/DiseaseDetection'
import WeatherAlerts from './components/WeatherAlerts'
import SatelliteAnalytics from './components/SatelliteAnalytics'
import { LanguageProvider } from './LanguageContext'

function App() {
  const [currentScreen, setCurrentScreen] = useState('login')
  const [user, setUser] = useState(null)

  const renderScreen = () => {
    switch(currentScreen) {
      case 'login':
        return <Login onLogin={(userData) => { setUser(userData); setCurrentScreen('dashboard') }} />
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentScreen} onLogout={() => { setUser(null); setCurrentScreen('login'); }} user={user} />
      case 'chat':
        return <Chat onBack={() => setCurrentScreen('dashboard')} />
      case 'crops':
        return <CropRecommendation onBack={() => setCurrentScreen('dashboard')} />
      case 'disease':
        return <DiseaseDetection onBack={() => setCurrentScreen('dashboard')} />
      case 'weather':
        return <WeatherAlerts onBack={() => setCurrentScreen('dashboard')} user={user} />
      case 'satellite':
        return <SatelliteAnalytics onBack={() => setCurrentScreen('dashboard')} />
      default:
        return <Login onLogin={() => setCurrentScreen('dashboard')} />
    }
  }

  return (
    <LanguageProvider>
      <div className="container">
        {renderScreen()}
      </div>
    </LanguageProvider>
  )
}

export default App

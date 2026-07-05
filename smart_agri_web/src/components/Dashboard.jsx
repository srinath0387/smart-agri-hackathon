import { MessageSquare, Camera, CloudSun, Sprout, Globe, LogOut, Map, MapPin } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

const translations = {
  English: {
    welcome: "Welcome, Farmer!",
    subtitle: "What would you like to do today?",
    chatTitle: "Smart Advisory Chat",
    chatDesc: "Ask questions in your language",
    cropTitle: "Crop Recommendation",
    cropDesc: "Get AI suggestions for planting",
    diseaseTitle: "Disease Detection",
    diseaseDesc: "Snap a photo for a diagnosis",
    weatherTitle: "Weather & Alerts",
    weatherDesc: "Real-time farm forecasts"
  },
  Hindi: {
    welcome: "स्वागत है, किसान भाई!",
    subtitle: "आज आप क्या करना चाहेंगे?",
    chatTitle: "स्मार्ट सलाहकार चैट",
    chatDesc: "अपनी भाषा में प्रश्न पूछें",
    cropTitle: "फसल सिफारिश",
    cropDesc: "बुवाई के लिए AI सुझाव प्राप्त करें",
    diseaseTitle: "रोग का पता लगाना",
    diseaseDesc: "निदान के लिए एक फोटो लें",
    weatherTitle: "मौसम और अलर्ट",
    weatherDesc: "खेत का रीयल-टाइम पूर्वानुमान"
  },
  Telugu: {
    welcome: "స్వాగతం, రైతన్న!",
    subtitle: "ఈరోజు మీరు ఏమి చేయాలనుకుంటున్నారు?",
    chatTitle: "స్మార్ట్ సలహా చాట్",
    chatDesc: "మీ భాషలో ప్రశ్నలు అడగండి",
    cropTitle: "పంట సిఫార్సు",
    cropDesc: "నాటడానికి AI సూచనలు పొందండి",
    diseaseTitle: "వ్యాధి గుర్తింపు",
    diseaseDesc: "రోగ నిర్ధారణ కోసం ఫోటో తీయండి",
    weatherTitle: "వాతావరణం & హెచ్చరికలు",
    weatherDesc: "రియల్-టైమ్ వాతావరణ సూచన"
  }
};

export default function Dashboard({ onNavigate, onLogout, user }) {
  const { language, setLanguage } = useLanguage();
  const t = translations[language] || translations.English;

  return (
    <div className="animate-fade-in" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="app-bar">
        <h1 className="app-bar-title">Home</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'var(--color-surface-hover)', padding: '0.25rem 0.5rem', borderRadius: '1rem' }}>
            <Globe size={16} color="var(--color-text-muted)" />
            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value)}
              style={{ background: 'none', border: 'none', outline: 'none', fontSize: '0.875rem', color: 'var(--color-text-main)', cursor: 'pointer' }}
            >
              <option value="English">English</option>
              <option value="Hindi">हिंदी (Hindi)</option>
              <option value="Telugu">తెలుగు (Telugu)</option>
            </select>
          </div>
          <button 
            onClick={onLogout}
            title="Log Out"
            style={{ background: 'transparent', border: 'none', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: '0.5rem' }}
          >
            <LogOut size={22} />
          </button>
        </div>
      </header>
      
      <div className="screen-padding" style={{ flex: 1, overflowY: 'auto' }}>
        {/* Profile Section */}
        <div className="glass-panel" style={{ 
          padding: '2.5rem 1.25rem 1.25rem 1.25rem', 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          textAlign: 'center',
          gap: '0.5rem', 
          marginBottom: '1.5rem', 
          animationDelay: '0.1s',
          backgroundImage: 'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.7) 40%, rgba(255,255,255,1) 80%), url(/farmer-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'top center',
          border: '1px solid var(--color-border)'
        }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary-dark)', position: 'relative', zIndex: 1, marginTop: '1rem' }}>
            {language === 'Hindi' 
              ? `नमस्ते, ${user?.name || 'किसान भाई'}!` 
              : language === 'Telugu' 
                ? `నమస్కారం, ${user?.name || 'రైతన్న'}!` 
                : `Welcome, ${user?.name || 'Farmer'}!`}
          </h2>
          {user?.location && (
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={16} color="var(--color-secondary)" /> {user.location}
            </p>
          )}
        </div>

        <div className="card" onClick={() => onNavigate('chat')}>
          <div className="card-icon-wrapper" style={{ color: '#3B82F6', backgroundColor: '#EFF6FF' }}>
            <MessageSquare />
          </div>
          <div className="card-content">
            <h3>{t.chatTitle}</h3>
            <p>{t.chatDesc}</p>
          </div>
        </div>

        <div className="card" onClick={() => onNavigate('crops')}>
          <div className="card-icon-wrapper" style={{ color: '#10B981', backgroundColor: '#ECFDF5' }}>
            <Sprout />
          </div>
          <div className="card-content">
            <h3>{t.cropTitle}</h3>
            <p>{t.cropDesc}</p>
          </div>
        </div>

        <div className="card" onClick={() => onNavigate('disease')}>
          <div className="card-icon-wrapper" style={{ color: '#F59E0B', backgroundColor: '#FFFBEB' }}>
            <Camera />
          </div>
          <div className="card-content">
            <h3>{t.diseaseTitle}</h3>
            <p>{t.diseaseDesc}</p>
          </div>
        </div>

        <div className="card" onClick={() => onNavigate('weather')}>
          <div className="card-icon-wrapper" style={{ color: '#6366F1', backgroundColor: '#EEF2FF' }}>
            <CloudSun />
          </div>
          <div className="card-content">
            <h3>{t.weatherTitle}</h3>
            <p>{t.weatherDesc}</p>
          </div>
        </div>

        <div className="card" onClick={() => onNavigate('satellite')}>
          <div className="card-icon-wrapper" style={{ color: '#8B5CF6', backgroundColor: '#F3E8FF' }}>
            <Map />
          </div>
          <div className="card-content">
            <h3>{t.satelliteTitle || 'Satellite & Soil'}</h3>
            <p>{t.satelliteDesc || 'Analyze NDVI & Soil Moisture'}</p>
          </div>
        </div>

      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { ArrowLeft, Map, Droplet, Activity, FlaskConical, Target, Thermometer, Leaf, Sprout } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useLanguage } from '../LanguageContext';
import { t as translations } from '../translations';
import { playTTS, stopTTS } from '../utils/tts';

export default function SatelliteAnalytics({ onBack }) {
  const { language } = useLanguage();
  const t = translations[language] || translations.English;
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [location, setLocation] = useState(null);

  // Mock Soil Data for Hackathon Demo
  const soilData = {
    moisture: 42, // %
    ph: 6.2,
    nitrogen: 35, // mg/kg
    phosphorus: 20, // mg/kg
    potassium: 150 // mg/kg
  };

  useEffect(() => {
    const fetchRealtimeLocation = async () => {
      try {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        setLocation({
          lat: data.latitude,
          lon: data.longitude,
          city: data.city
        });
      } catch (e) {
        console.error("Location fetch failed", e);
        setLocation({ lat: 17.3850, lon: 78.4867, city: 'Hyderabad' }); // Fallback
      }
    };

    fetchRealtimeLocation();
    return () => stopTTS();
  }, []);

  const analyzeSoil = async () => {
    setLoading(true);
    try {
      const messageStr = `I have satellite and soil sensor data for my farm: Soil Moisture: ${soilData.moisture}%, pH: ${soilData.ph}, Nitrogen: ${soilData.nitrogen} mg/kg, Potassium: ${soilData.potassium} mg/kg. Is this healthy? What fertilizers or watering actions should I take immediately?`;

      const response = await fetch('https://213bd0b3ddb843.lhr.life/smart-agri-system/us-central1/api/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: messageStr,
          language: language
        })
      });

      const data = await response.json();
      if (response.ok) {
        setAnalysis(data.reply);
        playTTS(data.reply, language);
      } else {
        setAnalysis(data.error || "Failed to analyze soil data.");
      }
    } catch (e) {
      console.error(e);
      setAnalysis("Error connecting to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="app-bar">
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <ArrowLeft />
        </button>
        <h1 className="app-bar-title" style={{ flex: 1, textAlign: 'center', marginRight: '24px' }}>
          {t.satelliteTitle || 'Satellite & Soil'}
        </h1>
      </header>

      <div className="screen-padding" style={{ flex: 1, overflowY: 'auto' }}>
        
        {/* Satellite Map Mock */}
        <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '1.5rem', position: 'relative', height: '220px', border: '1px solid var(--color-border)' }}>
          <img 
            src="https://images.unsplash.com/photo-1586771107445-d3ca888129ff?q=80&w=2944&auto=format&fit=crop" 
            alt="Satellite View" 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(0,0,0,0.6)', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: 8, height: 8, background: '#10B981', borderRadius: '50%', animation: 'pulse 2s infinite' }}></div>
            {location 
              ? (language === 'Hindi' ? `${location.city.toUpperCase()} स्कैन कर रहा है` : language === 'Telugu' ? `${location.city.toUpperCase()} స్కాన్ చేస్తోంది` : `SCANNING ${location.city.toUpperCase()}`)
              : (language === 'Hindi' ? 'स्थान स्कैन कर रहा है' : language === 'Telugu' ? 'స్థానాన్ని స్కాన్ చేస్తోంది' : 'SCANNING LOCATION')}
          </div>
          <div style={{ position: 'absolute', bottom: 12, right: 12, background: 'rgba(255,255,255,0.9)', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, color: '#374151' }}>
            {location 
              ? (language === 'Hindi' ? `निर्देशांक: ${location.lat}° N, ${location.lon}° E` : language === 'Telugu' ? `కోఆర్డినేట్‌లు: ${location.lat}° N, ${location.lon}° E` : `Coordinates: ${location.lat}° N, ${location.lon}° E`)
              : (language === 'Hindi' ? 'जीपीएस खोज रहा है...' : language === 'Telugu' ? 'GPS కనుగొంటోంది...' : 'Locating GPS...')}
          </div>
        </div>

        {/* Soil Metrics */}
        <h3 style={{ marginBottom: '1rem' }}>
          {language === 'Hindi' ? 'मिट्टी के मेट्रिक्स (गहराई: 15 सेमी)' : language === 'Telugu' ? 'నేల కొలమానాలు (లోతు: 15 సెం.మీ)' : 'Soil Metrics (Depth: 15cm)'}
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ background: '#EFF6FF', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#2563EB', marginBottom: '0.5rem' }}>
              <Droplet size={18} />
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                {language === 'Hindi' ? 'नमी' : language === 'Telugu' ? 'తేమ' : 'Moisture'}
              </span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1E3A8A' }}>{soilData.moisture}%</div>
            <div style={{ fontSize: '0.75rem', color: '#60A5FA', marginTop: '4px' }}>
              {language === 'Hindi' ? 'इष्टतम: 40-60%' : language === 'Telugu' ? 'అత్యుత్తమం: 40-60%' : 'Optimal: 40-60%'}
            </div>
          </div>

          <div style={{ background: '#FDF2F8', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#DB2777', marginBottom: '0.5rem' }}>
              <Thermometer size={18} />
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                {language === 'Hindi' ? 'पीएच स्तर' : language === 'Telugu' ? 'pH స్థాయి' : 'pH Level'}
              </span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#831843' }}>{soilData.ph}</div>
            <div style={{ fontSize: '0.75rem', color: '#F472B6', marginTop: '4px' }}>
              {language === 'Hindi' ? 'इष्टतम: 6.0-7.0' : language === 'Telugu' ? 'అత్యుత్తమం: 6.0-7.0' : 'Optimal: 6.0-7.0'}
            </div>
          </div>

          <div style={{ background: '#F0FDF4', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#16A34A', marginBottom: '0.5rem' }}>
              <Leaf size={18} />
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                {language === 'Hindi' ? 'नाइट्रोजन (N)' : language === 'Telugu' ? 'నత్రజని (N)' : 'Nitrogen (N)'}
              </span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#14532D' }}>{soilData.nitrogen}</div>
            <div style={{ fontSize: '0.75rem', color: '#4ADE80', marginTop: '4px' }}>
              {language === 'Hindi' ? 'इष्टतम: 40-50' : language === 'Telugu' ? 'అత్యుత్తమం: 40-50' : 'Optimal: 40-50'}
            </div>
          </div>

          <div style={{ background: '#FFFBEB', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#D97706', marginBottom: '0.5rem' }}>
              <Activity size={18} />
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                {language === 'Hindi' ? 'पोटेशियम (K)' : language === 'Telugu' ? 'పొటాషియం (K)' : 'Potassium (K)'}
              </span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#78350F' }}>{soilData.potassium}</div>
            <div style={{ fontSize: '0.75rem', color: '#FBBF24', marginTop: '4px' }}>
              {language === 'Hindi' ? 'इष्टतम: 150-200' : language === 'Telugu' ? 'అత్యుత్తమం: 150-200' : 'Optimal: 150-200'}
            </div>
          </div>
        </div>

        <button 
          className="btn btn-primary" 
          onClick={analyzeSoil}
          disabled={loading || !location}
          style={{ width: '100%', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
        >
          {loading ? (
            <div className="spinner" style={{ width: '20px', height: '20px', borderTopColor: 'white' }}></div>
          ) : (
            <>
              <Sprout size={20} />
              {language === 'Hindi' ? 'विश्लेषण उत्पन्न करें' : language === 'Telugu' ? 'విశ్లేషణను సృష్టించండి' : 'Generate Analysis'}
            </>
          )}
        </button>

        {analysis && (
          <div className="animate-slide-up" style={{ padding: '1.25rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <h3 style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Map size={18} color="var(--color-primary)" />
              {language === 'Hindi' ? 'विश्लेषण रिपोर्ट' : language === 'Telugu' ? 'విశ్లేషణ నివేదిక' : 'Analysis Report'}
            </h3>
            <div className="markdown-content" style={{ lineHeight: '1.6', color: 'var(--color-text-main)' }}>
              <ReactMarkdown>{analysis}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

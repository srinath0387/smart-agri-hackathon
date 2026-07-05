import { useState, useEffect } from 'react';
import { ArrowLeft, Sprout } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import ReactMarkdown from 'react-markdown';
import { t } from '../translations';
import { playTTS, stopTTS } from '../utils/tts';

export default function CropRecommendation({ onBack }) {
  const { language } = useLanguage();
  const text = t[language] || t.English;
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState('');
  
  // Form State
  const [soilType, setSoilType] = useState('Loamy');
  const [waterDepth, setWaterDepth] = useState('45ft');
  const [weather, setWeather] = useState('Sunny, 30°C');

  useEffect(() => {
    return () => stopTTS();
  }, []);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('https://213bd0b3ddb843.lhr.life/smart-agri-system/us-central1/api/crops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          soilType: soilType,
          waterDepth: waterDepth,
          weather: weather,
          language: language
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setRecommendations(data.recommendations || []);
        playTTS((data.recommendations || []).join(' '), language);
      } else {
        setError(data.error || "Failed to get recommendations.");
      }
    } catch (e) {
      setError(`Error: ${e.message}`);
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
        <h1 className="app-bar-title" style={{ flex: 1, textAlign: 'center', marginRight: '24px' }}>{text.cropTitle}</h1>
      </header>
      
      <div className="screen-padding" style={{ flex: 1, overflowY: 'auto' }}>
        
        <div style={{ background: 'var(--color-surface-hover)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid var(--color-border)' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sprout size={20} color="var(--color-primary)" /> {text.farmProfile}
          </h3>
          <div style={{ display: 'grid', gap: '0.75rem', fontSize: '0.875rem' }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">{text.soilType}</label>
              <select className="input-field" value={soilType} onChange={(e) => setSoilType(e.target.value)}>
                <option value="Loamy">{text.loamy}</option>
                <option value="Clay">{text.clay}</option>
                <option value="Sandy">{text.sandy}</option>
                <option value="Black">{text.black}</option>
              </select>
            </div>
            
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">{text.waterDepth}</label>
              <input type="text" className="input-field" value={waterDepth} onChange={(e) => setWaterDepth(e.target.value)} placeholder="e.g. 45ft" />
            </div>

            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">{text.weather}</label>
              <input type="text" className="input-field" value={weather} onChange={(e) => setWeather(e.target.value)} placeholder="e.g. Sunny, 30°C" />
            </div>
          </div>
        </div>

        <button 
          className="btn btn-primary" 
          onClick={fetchRecommendations}
          disabled={loading}
          style={{ marginBottom: '2rem' }}
        >
          {loading ? <div className="spinner"></div> : text.getRecommendations}
        </button>

        {error && (
          <div style={{ color: 'red', padding: '1rem', background: '#FEF2F2', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="animate-slide-up">
            <h3 style={{ marginBottom: '1rem' }}>{text.topSuggestions}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recommendations.map((rec, idx) => (
                <div key={idx} style={{ padding: '1rem', background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-primary-light)', boxShadow: 'var(--shadow-sm)', borderLeft: '4px solid var(--color-primary)' }}>
                  <div className="markdown-body">
                    <ReactMarkdown>
                      {rec || ''}
                    </ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

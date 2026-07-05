import { useState, useEffect } from 'react';
import { ArrowLeft, CloudRain, Sun, Cloud, AlertTriangle, CloudLightning, MessageSquare } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { t as translations } from '../translations';
import { playTTS, stopTTS } from '../utils/tts';

export default function WeatherAlerts({ onBack, user }) {
  const { language } = useLanguage();
  const t = translations[language] || translations.English;
  const [smsSent, setSmsSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiAlert, setAiAlert] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [currentWeather, setCurrentWeather] = useState(null);
  const [locationName, setLocationName] = useState('New Delhi'); // Default

  useEffect(() => {
    const fetchWeather = async (lat = 28.6139, lon = 77.2090) => {
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,weathercode&timezone=auto`);
        const data = await res.json();
        
        const mapWeatherCode = (code) => {
          if (code <= 3) return { icon: <Sun color="#F59E0B" />, desc: 'Sunny' };
          if (code <= 48) return { icon: <Cloud color="#6B7280" />, desc: 'Cloudy' };
          if (code <= 67) return { icon: <CloudRain color="#3B82F6" />, desc: 'Rain' };
          if (code <= 99) return { icon: <CloudLightning color="#8B5CF6" />, desc: 'Storm' };
          return { icon: <Sun color="#F59E0B" />, desc: 'Clear' };
        };

        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        
        const mappedForecast = data.daily.time.map((timeStr, idx) => {
          const date = new Date(timeStr);
          const isToday = idx === 0;
          const { icon, desc } = mapWeatherCode(data.daily.weathercode[idx]);
          return {
            day: isToday ? 'Today' : days[date.getDay()],
            temp: Math.round(data.daily.temperature_2m_max[idx]) + '°C',
            icon,
            desc
          };
        }).slice(0, 5);

        setForecast(mappedForecast);
        setCurrentWeather(mappedForecast[0]);
      } catch (e) {
        console.error("Failed to fetch weather", e);
      }
    };

    const fetchLocationName = async (lat, lon) => {
      try {
        const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
        const data = await res.json();
        if (data.city || data.locality) {
          setLocationName(data.city || data.locality);
        }
      } catch (e) {
        console.error("Failed to fetch location name", e);
      }
    };

    const fetchRealtimeLocation = async () => {
      try {
        // Use IP-based geolocation to avoid HTTP/HTTPS restrictions on mobile devices during local demo
        const locRes = await fetch('https://ipapi.co/json/');
        const locData = await locRes.json();
        
        if (locData && locData.latitude && locData.longitude) {
          setLocationName(locData.city || 'Current Location');
          fetchWeather(locData.latitude, locData.longitude);
        } else {
          throw new Error("Invalid IP location data");
        }
      } catch (e) {
        console.error("IP Geolocation failed, trying browser geolocation...", e);
        // Fallback to browser geolocation
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const lat = position.coords.latitude;
              const lon = position.coords.longitude;
              fetchWeather(lat, lon);
              fetchLocationName(lat, lon);
            },
            (error) => {
              console.error("Browser Geolocation error:", error);
              fetchWeather(); // Fallback to default New Delhi
            }
          );
        } else {
          fetchWeather(); // Fallback to default
        }
      }
    };

    fetchRealtimeLocation();

    return () => stopTTS();
  }, []);

  const generateAIAlert = () => {
    setLoading(true);
    // Simulate AI analysis delay
    setTimeout(() => {
      setLoading(false);
      let alertMsg = "";
      if (language === 'Hindi') {
        alertMsg = "चेतावनी: बुधवार को भारी बारिश की संभावना है। कृपया आज कीटनाशकों का छिड़काव न करें, अन्यथा वे धुल जाएंगे।";
      } else if (language === 'Telugu') {
        alertMsg = "హెచ్చరిక: బుధవారం భారీ వర్షం పడే అవకాశం ఉంది. దయచేసి ఈరోజు పురుగుమందులు పిచికారీ చేయవద్దు, లేకుంటే అవి కొట్టుకుపోతాయి.";
      } else {
        alertMsg = "WARNING: Heavy rain expected on Wednesday. Do not spray pesticides today, or they will be washed away.";
      }
      setAiAlert(alertMsg);
      playTTS(alertMsg, language);
      setSmsSent(false); // Reset sms button
    }, 1500);
  };

  const sendSMS = async () => {
    try {
      await fetch('https://213bd0b3ddb843.lhr.life/smart-agri-system/us-central1/api/sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: user?.phone || '+919949282667', // Fallback if no user
          message: aiAlert
        })
      });
      setSmsSent(true);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="animate-fade-in" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="app-bar">
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <ArrowLeft />
        </button>
        <h1 className="app-bar-title" style={{ flex: 1, textAlign: 'center', marginRight: '24px' }}>{t.weatherTitle}</h1>
      </header>
      
      <div className="screen-padding" style={{ flex: 1, overflowY: 'auto' }}>
        
        {currentWeather && (
          <div style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)', borderRadius: 'var(--radius-lg)', padding: '2rem 1.5rem', marginBottom: '1.5rem', color: 'white', textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
            <div style={{ margin: '0 auto 1rem auto', display: 'flex', justifyContent: 'center' }}>
              {currentWeather.icon}
            </div>
            <h2 style={{ fontSize: '3rem', fontWeight: 700, marginBottom: '0.25rem', color: 'white' }}>{currentWeather.temp}</h2>
            <p style={{ fontSize: '1.125rem', opacity: 0.9 }}>{currentWeather.desc} • {locationName}</p>
          </div>
        )}

        <h3 style={{ marginBottom: '1rem' }}>{t.fiveDay}</h3>
        {forecast.length > 0 ? (
          <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '1rem', marginBottom: '1rem', msOverflowStyle: 'none', scrollbarWidth: 'none' }}>
            {forecast.map((day, idx) => (
              <div key={idx} style={{ minWidth: '90px', background: 'var(--color-surface)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{day.day}</span>
                {day.icon}
                <span style={{ fontWeight: 600 }}>{day.temp}</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '2rem', textAlign: 'center' }}><div className="spinner"></div></div>
        )}

        <button  
          className="btn btn-secondary" 
          onClick={generateAIAlert}
          disabled={loading || aiAlert}
          style={{ marginBottom: '1.5rem', borderColor: 'var(--color-secondary)', color: 'var(--color-secondary)' }}
        >
          {loading ? <div className="spinner" style={{ borderTopColor: 'var(--color-secondary)' }}></div> : t.generateAlert}
        </button>

        {aiAlert && (
          <div className="animate-slide-up" style={{ padding: '1.25rem', background: '#FFFBEB', borderRadius: 'var(--radius-md)', border: '1px solid #FCD34D', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#92400E' }}>
              <AlertTriangle color="#F59E0B" />
              <h3>{language === 'Hindi' ? 'कृषि-अलर्ट' : language === 'Telugu' ? 'వ్యవసాయ హెచ్చరిక' : 'Agri-Alert'}</h3>
            </div>
            <p style={{ lineHeight: '1.5', marginBottom: '1rem' }}>{aiAlert}</p>
            <button 
              onClick={sendSMS}
              disabled={smsSent}
              style={{ padding: '0.75rem 1rem', background: smsSent ? '#10B981' : '#3B82F6', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 600, width: '100%', cursor: 'pointer' }}
            >
              <MessageSquare size={18} />
              {smsSent 
                ? (language === 'Hindi' ? 'एसएमएस भेजा गया' : language === 'Telugu' ? 'SMS పంపబడింది' : 'SMS Sent')
                : (language === 'Hindi' ? 'एसएमएस के माध्यम से भेजें' : language === 'Telugu' ? 'SMS ద్వారా పంపండి' : 'Send Alert via SMS')
              }
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

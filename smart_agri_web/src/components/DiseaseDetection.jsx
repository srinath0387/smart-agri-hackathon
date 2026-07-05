import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Camera, UploadCloud, CheckCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useLanguage } from '../LanguageContext';
import { t } from '../translations';
import { playTTS, stopTTS } from '../utils/tts';

export default function DiseaseDetection({ onBack }) {
  const { language } = useLanguage();
  const text = t[language] || t.English;
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => stopTTS();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        // Extract base64 part only
        const base64String = reader.result.replace('data:', '').replace(/^.+,/, '');
        setImageBase64(base64String);
        setDiagnosis('');
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!imageBase64) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('https://213bd0b3ddb843.lhr.life/smart-agri-system/us-central1/api/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageBase64,
          language: language
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setDiagnosis(data.reply);
        playTTS(data.reply, language);
      } else {
        setDiagnosis(data.error || "Failed to analyze image.");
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
        <h1 className="app-bar-title" style={{ flex: 1, textAlign: 'center', marginRight: '24px' }}>{text.diseaseTitle}</h1>
      </header>
      
      <div className="screen-padding" style={{ flex: 1, overflowY: 'auto' }}>
        
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', textAlign: 'center' }}>
          {text.diseaseDesc}
        </p>

        <div 
          onClick={() => fileInputRef.current.click()}
          style={{ 
            background: imagePreview ? 'var(--color-surface)' : 'var(--color-surface-hover)', 
            border: '2px dashed var(--color-primary-light)', 
            borderRadius: 'var(--radius-lg)', 
            height: '240px',
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center',
            marginBottom: '1.5rem',
            cursor: 'pointer',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          {imagePreview ? (
            <img src={imagePreview} alt="Crop Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <>
              <UploadCloud size={48} color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
              <span style={{ fontWeight: 500, color: 'var(--color-text-main)' }}>{text.tapUpload}</span>
              <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>JPEG or PNG</span>
            </>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageChange} 
            accept="image/*" 
            style={{ display: 'none' }} 
          />
        </div>

        <button 
          className="btn btn-primary" 
          onClick={analyzeImage}
          disabled={loading || !imageBase64}
          style={{ marginBottom: '2rem' }}
        >
          {loading ? <div className="spinner"></div> : (
            <>
              <Camera size={18} /> {text.analyzeImage}
            </>
          )}
        </button>

        {error && (
          <div style={{ color: 'red', padding: '1rem', background: '#FEF2F2', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        {diagnosis && (
          <div className="animate-slide-up" style={{ padding: '1.25rem', background: '#ECFDF5', borderRadius: 'var(--radius-md)', border: '1px solid #6EE7B7' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#047857' }}>
              <CheckCircle size={20} /> {text.analysisComplete}
            </h3>
            <div style={{ color: '#064E3B', fontSize: '0.9375rem', lineHeight: '1.6' }}>
              <div className="markdown-body">
                <ReactMarkdown>
                  {diagnosis || ''}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

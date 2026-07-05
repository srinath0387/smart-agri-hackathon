import { useState, useEffect } from 'react';
import { Leaf, MapPin } from 'lucide-react';

export default function Login({ onLogin }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (step === 3) {
      const fetchLocation = async () => {
        setLocating(true);
        try {
          const res = await fetch('https://ipapi.co/json/');
          const data = await res.json();
          if (data.city && data.region) {
            setLocation(`${data.city}, ${data.region}`);
          }
        } catch (e) {
          console.error("Failed to detect location", e);
        } finally {
          setLocating(false);
        }
      };
      fetchLocation();
    }
  }, [step]);

  const handleSendOTP = async () => {
    if (phone.length < 10) return alert('Enter valid phone number');
    setLoading(true);
    try {
      const res = await fetch('https://213bd0b3ddb843.lhr.life/smart-agri-system/us-central1/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();
      if (data.success) {
        setStep(2);
      } else {
        alert(data.error);
      }
    } catch (e) {
      alert('Error sending OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 4) return alert('Enter 4 digit OTP');
    setLoading(true);
    try {
      const res = await fetch('https://213bd0b3ddb843.lhr.life/smart-agri-system/us-central1/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp })
      });
      const data = await res.json();
      if (data.success) {
        if (data.isNewUser) {
          setStep(3);
        } else {
          // Returning User - skip profile setup
          onLogin(data.user);
        }
      } else {
        alert(data.error);
      }
    } catch (e) {
      alert('Error verifying OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async () => {
    if (!name || !location) return alert('Please enter all details');
    setLoading(true);
    try {
      const res = await fetch('https://213bd0b3ddb843.lhr.life/smart-agri-system/us-central1/api/auth/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, name, location })
      });
      const data = await res.json();
      if (data.success) {
        onLogin(data.user);
      } else {
        alert(data.error);
      }
    } catch (e) {
      alert("Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen-padding" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100vh', background: 'var(--color-surface)' }}>
      <div className="glass-panel animate-slide-up" style={{ textAlign: 'center', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md)', overflow: 'hidden', padding: '2.5rem 2rem', backgroundImage: 'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.7) 45%, rgba(255,255,255,1) 75%), url(/farmer-bg.jpg)', backgroundSize: 'cover', backgroundPosition: 'top center' }}>
        <div style={{ background: 'var(--gradient-main)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', boxShadow: '0 4px 10px rgba(16, 185, 129, 0.3)' }}>
          <Leaf size={32} color="white" />
        </div>
        <h1 style={{ color: 'var(--color-primary-dark)', marginBottom: '0.5rem', position: 'relative', zIndex: 1 }}>Smart Agri</h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', position: 'relative', zIndex: 1 }}>Empowering Farmers with AI</p>

          {step === 1 ? (
          <div className="animate-fade-in">
            <div className="input-group">
              <input type="tel" className="input-field" placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <button className="btn btn-primary" style={{ background: 'white', color: 'var(--color-primary)' }} onClick={handleSendOTP} disabled={loading}>
              {loading ? <div className="spinner" style={{ borderTopColor: 'var(--color-primary)' }}></div> : 'Send OTP'}
            </button>
          </div>
        ) : (
          <div className="animate-fade-in">
            <div className="input-group">
              <input type="number" className="input-field" placeholder="Enter OTP" value={otp} onChange={e => setOtp(e.target.value)} />
            </div>
            <button className="btn btn-primary" style={{ background: 'white', color: 'var(--color-primary)' }} onClick={handleVerifyOTP} disabled={loading}>
              {loading ? <div className="spinner" style={{ borderTopColor: 'var(--color-primary)' }}></div> : 'Verify & Login'}
            </button>
          </div>
        )}
        
        {step === 3 && (
          <div className="animate-fade-in">
            <h3 style={{ color: 'white', marginBottom: '1rem' }}>Complete Profile</h3>
            <div className="input-group">
              <input type="text" className="input-field" placeholder="Farmer Name" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="input-group" style={{ marginTop: '1rem', position: 'relative' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Village / Location" 
                value={location} 
                onChange={e => setLocation(e.target.value)} 
                disabled={locating}
              />
              <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center' }}>
                {locating ? <div className="spinner" style={{ width: '16px', height: '16px', borderTopColor: 'var(--color-primary)' }}></div> : <MapPin size={18} />}
              </div>
            </div>
            <button className="btn btn-primary" style={{ background: 'white', color: 'var(--color-primary)', marginTop: '1rem' }} onClick={handleCompleteProfile}>
              Start Farming
            </button>
          </div>
          )}
      </div>
    </div>
  );
}

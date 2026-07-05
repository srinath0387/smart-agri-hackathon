import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, Mic } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import ReactMarkdown from 'react-markdown';
import { t } from '../translations';
import { playTTS, stopTTS } from '../utils/tts';

export default function Chat({ onBack }) {
  const { language } = useLanguage();
  const text = t[language] || t.English;
  const [messages, setMessages] = useState([
    { text: "Namaste! I'm your AI Agronomist. How can I help you today?", isUser: false }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    return () => stopTTS();
  }, []);

  const recognitionRef = useRef(null);

  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Sorry, your browser doesn't support speech recognition.");
      return;
    }

    // Stop any ongoing AI speech before we start listening to the user
    stopTTS();

    const recognition = new SpeechRecognition();
    const langCode = language === 'Hindi' ? 'hi-IN' : language === 'Telugu' ? 'te-IN' : 'en-US';
    recognition.lang = langCode;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => prev + (prev ? ' ' : '') + transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = input.trim();
    
    setMessages(prev => [...prev, { text: userMessage, isUser: true }]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('https://213bd0b3ddb843.lhr.life/smart-agri-system/us-central1/api/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          context: { soilType: 'Loamy', weather: 'Sunny' },
          language: language
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setMessages(prev => [...prev, { text: data.reply, isUser: false }]);
        playTTS(data.reply, language);
      } else {
        setMessages(prev => [...prev, { text: data.error || "Error: Could not get a response.", isUser: false }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { text: `Error: ${e.message}`, isUser: false }]);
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
        <h1 className="app-bar-title" style={{ flex: 1, textAlign: 'center', marginRight: '24px' }}>{text.chatTitle}</h1>
      </header>
      
      <div className="screen-padding" style={{ flex: 1, overflowY: 'auto', background: 'var(--color-surface-hover)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {messages.map((msg, idx) => (
            <div key={idx} style={{ 
              alignSelf: msg.isUser ? 'flex-end' : 'flex-start',
              background: msg.isUser ? 'var(--color-primary)' : 'white',
              color: msg.isUser ? 'white' : 'var(--color-text-main)',
              padding: '0.75rem 1rem',
              borderRadius: '1rem',
              borderBottomRightRadius: msg.isUser ? '0.25rem' : '1rem',
              borderBottomLeftRadius: !msg.isUser ? '0.25rem' : '1rem',
              maxWidth: '85%',
              boxShadow: 'var(--shadow-sm)',
              whiteSpace: 'normal',
              lineHeight: '1.5'
            }}>
              <div className="markdown-body">
                <ReactMarkdown>
                  {msg.text || ''}
                </ReactMarkdown>
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ alignSelf: 'flex-start', background: 'white', padding: '0.75rem 1rem', borderRadius: '1rem', borderBottomLeftRadius: '0.25rem' }}>
               <div className="spinner" style={{ borderTopColor: 'var(--color-primary)', width: '16px', height: '16px', borderWidth: '2px' }}></div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div style={{ padding: '1rem', background: 'white', borderTop: '1px solid var(--color-border)', display: 'flex', gap: '0.5rem' }}>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder={text.chatPlaceholder}
          style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: '2rem', border: '1px solid var(--color-border)', outline: 'none' }}
        />
        <button 
          onClick={toggleListening}
          style={{ width: '44px', height: '44px', borderRadius: '50%', background: isListening ? '#EF4444' : 'var(--color-surface-hover)', border: '1px solid var(--color-border)', color: isListening ? 'white' : 'var(--color-text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
        >
          <Mic size={20} className={isListening ? "pulse-anim" : ""} />
        </button>
        <button 
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--gradient-main)', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: (loading || !input.trim()) ? 0.5 : 1 }}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}

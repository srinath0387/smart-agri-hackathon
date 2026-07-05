export const playTTS = (text, language) => {
  if (!('speechSynthesis' in window)) {
    console.error("Text-to-speech not supported in this browser.");
    return;
  }
  
  if (!text) return;

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  // Strip markdown symbols for cleaner speech
  const cleanText = text.replace(/[*#]/g, '').trim();

  const utterance = new SpeechSynthesisUtterance(cleanText);

  // Map our language state to BCP-47 codes
  let langCode = 'en-IN'; // Default to Indian English
  if (language === 'Hindi') langCode = 'hi-IN';
  if (language === 'Telugu') langCode = 'te-IN';

  utterance.lang = langCode;
  utterance.rate = 0.9; // Slightly slower for better comprehension
  
  // Wait for voices to load (sometimes needed on first load)
  const setVoiceAndSpeak = () => {
    const voices = window.speechSynthesis.getVoices();
    // Try to find a voice that matches our language code
    const matchedVoice = voices.find(v => v.lang.includes(langCode));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
    window.speechSynthesis.speak(utterance);
  };

  if (window.speechSynthesis.getVoices().length > 0) {
    setVoiceAndSpeak();
  } else {
    // If voices aren't loaded yet, wait for the event
    window.speechSynthesis.onvoiceschanged = setVoiceAndSpeak;
  }
};

export const stopTTS = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};

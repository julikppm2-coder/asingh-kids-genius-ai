import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Capacitor } from '@capacitor/core';

export async function speakAppText(text, language = 'hi') {
  const lang = String(language).toLowerCase().startsWith('en')
    || String(language).toLowerCase() === 'english'
    ? 'en-IN'
    : 'hi-IN';

  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.stop();
      await TextToSpeech.speak({
        text: String(text),
        lang,
        rate: 0.9,
        pitch: 1.0,
        volume: 1.0
      });
      return true;
    } catch (error) {
      console.error('Native voice error:', error);
    }
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(String(text));
    voice.lang = lang;
    voice.rate = 0.9;
    window.speechSynthesis.speak(voice);
    return true;
  }

  return false;
}

export async function stopAppSpeech() {
  try {
    if (Capacitor.isNativePlatform()) {
      await TextToSpeech.stop();
    }
    window.speechSynthesis?.cancel();
  } catch (error) {
    console.error(error);
  }
}

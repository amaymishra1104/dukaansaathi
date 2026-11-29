'use client';

// Speech synthesis & recognition helper
export interface SpeechRecognitionResultPayload {
  transcript: string;
  isFinal: boolean;
  confidence?: number;
}

// Global speech synthesis runner
export function speakText(
  text: string,
  language: 'hi-IN' | 'en-IN' | 'hinglish' = 'hi-IN',
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }

  try {
    window.speechSynthesis.cancel(); // Stop any pending speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    // Prefer Indian Hindi voice, then Indian English voice
    const indianVoice = voices.find(
      (v) =>
        v.lang.startsWith('hi') ||
        v.lang === 'hi-IN' ||
        (v.lang.includes('IN') && language !== 'en-IN')
    ) || voices.find((v) => v.lang === 'en-IN');

    if (indianVoice) {
      utterance.voice = indianVoice;
    }

    utterance.lang = language === 'en-IN' ? 'en-IN' : 'hi-IN';

    if (onEnd) {
      utterance.onend = () => onEnd();
      utterance.onerror = () => onEnd();
    }

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('Speech synthesis error:', err);
    if (onEnd) onEnd();
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

// Type definitions for Web Speech API
type WebSpeechRecognition = unknown;

export function getSpeechRecognitionConstructor(): (new () => WebSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => WebSpeechRecognition;
    webkitSpeechRecognition?: new () => WebSpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

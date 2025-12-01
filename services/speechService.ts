

import { Language } from "../types";

export class SpeechService {
  private recognition: any = null;
  private isListening: boolean = false;
  private onResultCallback: ((text: string) => void) | null = null;
  private onErrorCallback: ((error: string) => void) | null = null;

  constructor() {
    try {
      // Check for browser support safely
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 1;

        // Bind events
        this.recognition.onresult = (event: any) => {
          let interimTranscript = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          
          const textToCheck = (finalTranscript + ' ' + interimTranscript).trim();
          if (this.onResultCallback && textToCheck) {
            this.onResultCallback(textToCheck);
          }
        };

        this.recognition.onerror = (event: any) => {
          // Silently handle errors to prevent console spam
          if (this.onErrorCallback) {
             // Only callback for critical permission issues if needed, otherwise stay silent
             if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                 this.onErrorCallback(event.error);
             }
          }
        };

        this.recognition.onend = () => {
          if (this.isListening) {
             try {
               this.recognition.start();
             } catch (e) {
               // Silent fail on restart
             }
          }
        };
      }
    } catch (e) {
      // API completely unavailable or failed to init
      this.recognition = null;
    }
  }

  isSupported(): boolean {
    return !!this.recognition;
  }

  start(language: Language, onResult: (text: string) => void, onError?: (err: string) => void) {
    if (!this.recognition) return;

    const langMap: Record<Language, string> = {
      AZ: 'az-AZ',
      EN: 'en-US',
      RU: 'ru-RU',
      ES: 'es-ES',
      FR: 'fr-FR',
      PT: 'pt-PT',
      AR: 'ar-SA'
    };

    this.recognition.lang = langMap[language];
    this.onResultCallback = onResult;
    this.onErrorCallback = onError || null;
    this.isListening = true;

    try {
      this.recognition.start();
    } catch (e: any) {
      // Handle "already started" or other state errors silently
    }
  }

  stop() {
    if (!this.recognition) return;
    this.isListening = false;
    this.onResultCallback = null;
    try {
      this.recognition.abort(); 
    } catch (e) {
      // ignore
    }
  }

  abort() {
     this.stop();
  }
}

export const speechService = new SpeechService();


export const SOUND_KEYS = {
  CORRECT: 'CORRECT',
  TABOO: 'TABOO',
  PASS: 'PASS',
  TIME_UP: 'TIME_UP',
  CLICK: 'CLICK'
} as const;

export type SoundKey = keyof typeof SOUND_KEYS;

class AudioService {
  // Completely silent service
  playSFX(key: SoundKey) {
    // No action performed
    return;
  }

  toggleMute() {
    return true; // Always muted
  }
}

export const audioService = new AudioService();
export const SOUND_URLS = SOUND_KEYS; 

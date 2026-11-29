(function (root) {
  'use strict';

  const VOICE_PROFILES = {
    en: { locale: 'en-IN', aliases: ['en-US'], names: ['english'], rate: 1, rupee: 'rupees' },
    as: { locale: 'as-IN', names: ['assamese', 'অসমীয়া'], rate: 0.94, rupee: 'টকা' },
    bn: { locale: 'bn-IN', names: ['bengali', 'bangla', 'বাংলা'], rate: 0.94, rupee: 'টাকা' },
    brx: { locale: 'brx-IN', names: ['bodo', 'बड़ो'], rate: 0.94, rupee: 'रुपया' },
    doi: { locale: 'doi-IN', names: ['dogri', 'डोगरी'], rate: 0.94, rupee: 'रुपये' },
    gu: { locale: 'gu-IN', names: ['gujarati', 'ગુજરાતી'], rate: 0.94, rupee: 'રૂપિયા' },
    hi: { locale: 'hi-IN', names: ['hindi', 'हिन्दी', 'हिंदी'], rate: 0.94, rupee: 'रुपये' },
    kn: { locale: 'kn-IN', names: ['kannada', 'ಕನ್ನಡ'], rate: 0.94, rupee: 'ರೂಪಾಯಿ' },
    ks: { locale: 'ks-IN', names: ['kashmiri', 'कॉशुर', 'کٲشُر'], rate: 0.94, rupee: 'روپے' },
    gom: { locale: 'gom-IN', aliases: ['kok-IN'], names: ['konkani', 'कोंकणी'], rate: 0.94, rupee: 'रुपये' },
    mai: { locale: 'mai-IN', names: ['maithili', 'मैथिली'], rate: 0.94, rupee: 'रुपये' },
    ml: { locale: 'ml-IN', names: ['malayalam', 'മലയാളം'], rate: 0.94, rupee: 'രൂപ' },
    mni: { locale: 'mni-IN', names: ['manipuri', 'meitei', 'ꯃꯤꯇꯩ'], rate: 0.94, rupee: 'ꯔꯨꯄꯤ' },
    mr: { locale: 'mr-IN', names: ['marathi', 'मराठी'], rate: 0.94, rupee: 'रुपये' },
    ne: { locale: 'ne-NP', aliases: ['ne-IN'], names: ['nepali', 'नेपाली'], rate: 0.94, rupee: 'रुपैयाँ' },
    or: { locale: 'or-IN', names: ['odia', 'oriya', 'ଓଡ଼ିଆ'], rate: 0.94, rupee: 'ଟଙ୍କା' },
    pa: { locale: 'pa-IN', names: ['punjabi', 'ਪੰਜਾਬੀ'], rate: 0.94, rupee: 'ਰੁਪਏ' },
    sa: { locale: 'sa-IN', names: ['sanskrit', 'संस्कृत'], rate: 0.94, rupee: 'रूप्यकाणि' },
    sat: { locale: 'sat-IN', names: ['santali', 'ᱥᱟᱱᱛᱟᱲᱤ'], rate: 0.94, rupee: 'ᱴᱟᱠᱟ' },
    sd: { locale: 'sd-IN', names: ['sindhi', 'سنڌي'], rate: 0.94, rupee: 'روپيا' },
    ta: { locale: 'ta-IN', names: ['tamil', 'தமிழ்'], rate: 0.94, rupee: 'ரூபாய்' },
    te: { locale: 'te-IN', names: ['telugu', 'తెలుగు'], rate: 0.94, rupee: 'రూపాయలు' },
    ur: { locale: 'ur-IN', names: ['urdu', 'اردو'], rate: 0.94, rupee: 'روپے' }
  };

  const LANGUAGE_ALIASES = { kok: 'gom' };
  const MAX_CHUNK_LENGTH = 220;

  function getProfile(code) {
    const normalizedCode = String(code || 'en').toLowerCase().split('-')[0];
    return VOICE_PROFILES[LANGUAGE_ALIASES[normalizedCode] || normalizedCode] || VOICE_PROFILES.en;
  }

  function normalizedLocale(locale) {
    return String(locale || '').replace(/_/g, '-').toLowerCase();
  }

  function resolveVoice(voices, languageCode, speechCode) {
    const profile = getProfile(languageCode);
    const desiredLocales = [...new Set([profile.locale, ...(profile.aliases || []), speechCode]
      .filter(Boolean)
      .map(normalizedLocale))];
    const primaryCodes = new Set(desiredLocales.map(locale => locale.split('-')[0]));
    const candidates = (Array.isArray(voices) ? voices : [])
      .map((voice, index) => {
        const locale = normalizedLocale(voice.lang);
        const voiceName = String(voice.name || '').toLocaleLowerCase();
        let match = 0;
        if (desiredLocales.includes(locale)) {
          match = locale === normalizedLocale(profile.locale) ? 300 : 280;
        } else if (locale && primaryCodes.has(locale.split('-')[0])) {
          match = 200;
        } else if ((profile.names || []).some(name => voiceName.includes(name.toLocaleLowerCase()))) {
          match = 100;
        }
        if (!match) return null;
        const localPreference = voice.localService === true ? 10 : 0;
        const qualityPreference = /\b(?:natural|premium|enhanced|neural)\b/i.test(voiceName) ? 5 : 0;
        return { voice, index, score: match + localPreference + qualityPreference };
      })
      .filter(Boolean)
      .sort((left, right) => right.score - left.score || left.index - right.index);
    return candidates[0]?.voice || null;
  }

  function prepareTextForSpeech(text, languageCode = 'en') {
    const profile = getProfile(languageCode);
    return String(text || '')
      .replace(/(?:https?:\/\/|www\.)[^\s<>()]+/gi, ' ')
      .replace(/(?:₹\s*|\b(?:INR|Rs\.?)\s*)([\d,]+(?:\.\d+)?)/gi, (_match, amount) => `${amount} ${profile.rupee}`)
      .replace(/[•●▪◦]/g, '. ')
      .replace(/[|*]/g, ' ')
      .replace(/[\/\\]+/g, ', ')
      .replace(/[()[\]{}<>]/g, ' ')
      .replace(/[–—−-]+/g, ', ')
      .replace(/(?:[,;:]\s*){2,}/g, ', ')
      .replace(/[!?]{2,}/g, '!')
      .replace(/\.{2,}/g, '.')
      .replace(/\s+([,;:!?।॥.])/gu, '$1')
      .replace(/([,;:!?।॥.])(?=\S)(?!\d)/gu, '$1 ')
      .replace(/[,;:]\s*([.!?।॥])/gu, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function splitSpeechText(text, maxLength = MAX_CHUNK_LENGTH) {
    const source = String(text || '').trim();
    if (!source) return [];
    const sentences = source.match(/[^.!?।॥]+[.!?।॥]?/gu) || [source];
    const chunks = [];
    for (const sentence of sentences.map(part => part.trim()).filter(Boolean)) {
      let remaining = sentence;
      while (remaining.length > maxLength) {
        let splitAt = remaining.lastIndexOf(' ', maxLength);
        const clauseBreak = Math.max(
          remaining.lastIndexOf(', ', maxLength),
          remaining.lastIndexOf('; ', maxLength),
          remaining.lastIndexOf(': ', maxLength)
        );
        if (clauseBreak > Math.floor(maxLength * 0.55)) splitAt = clauseBreak + 1;
        if (splitAt < 1) splitAt = maxLength;
        chunks.push(remaining.slice(0, splitAt).trim());
        remaining = remaining.slice(splitAt).trim();
      }
      if (remaining) chunks.push(remaining);
    }
    return chunks;
  }

  class SpeechController {
    constructor(callbacks = {}) {
      this.onState = callbacks.onState || function () {};
      this.onTranscript = callbacks.onTranscript || function () {};
      this.onTurn = callbacks.onTurn || function () {};
      this.onError = callbacks.onError || function () {};
      this.onVoiceUnavailable = callbacks.onVoiceUnavailable || function () {};
      this.recognition = null;
      this.running = false;
      this.silenceTimer = null;
      this.noSpeechTimer = null;
      this.transcript = '';
      this.speaking = false;
      this.speechPending = false;
      this.speechGeneration = 0;
      this.speechCode = 'en-IN';
      this.code = 'en';
      this.ttsFallback = false;
      this.synthesis = root.speechSynthesis || null;
      this.voices = [];
      this.voiceTimeoutMs = callbacks.voiceTimeoutMs ?? 1600;
      this.voicePollMs = callbacks.voicePollMs ?? 120;
      this.pendingVoiceWait = null;
      this.speechChunks = [];
      this.speechChunkIndex = 0;
      this.refreshVoices();
      this.listenForVoiceChanges();
    }

    listenForVoiceChanges() {
      if (!this.synthesis) return;
      this.voicesChanged = () => {
        this.refreshVoices();
        if (this.pendingVoiceWait) this.pendingVoiceWait.check();
      };
      if (typeof this.synthesis.addEventListener === 'function') {
        this.synthesis.addEventListener('voiceschanged', this.voicesChanged);
      } else {
        const previousHandler = this.synthesis.onvoiceschanged;
        this.synthesis.onvoiceschanged = event => {
          if (typeof previousHandler === 'function') previousHandler.call(this.synthesis, event);
          this.voicesChanged();
        };
      }
    }

    refreshVoices() {
      if (!this.synthesis || typeof this.synthesis.getVoices !== 'function') return this.voices;
      try {
        const voices = this.synthesis.getVoices();
        if (Array.isArray(voices)) this.voices = voices;
      } catch (error) {
        this.onError('speech-output');
      }
      return this.voices;
    }

    setLanguage(code, speechCode, ttsFallback) {
      if (!code || !speechCode) throw new TypeError('Both language code and speech locale are required');
      if (this.code !== code || this.speechCode !== speechCode) this.cancelSpeech();
      this.code = code;
      this.speechCode = speechCode;
      this.ttsFallback = Boolean(ttsFallback);
    }

    startListening() {
      this.cancelSpeech();
      if (this.running) return;
      const Recognition = root.SpeechRecognition || root.webkitSpeechRecognition;
      if (!Recognition) {
        this.onError('unsupported');
        return;
      }

      this.transcript = '';
      this.running = true;
      try {
        this.recognition = new Recognition();
      } catch (error) {
        this.running = false;
        this.onError('recognition');
        return;
      }
      this.recognition.lang = this.speechCode;
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 1;
      this.recognition.onstart = () => {
        this.onState('listening');
        this.noSpeechTimer = setTimeout(() => {
          if (this.running && !this.transcript) this.handleError('no-speech');
        }, 10000);
      };
      this.recognition.onresult = event => this.handleResults(event);
      this.recognition.onerror = event => this.handleError(event.error || 'recognition');
      this.recognition.onend = () => {
        this.clearTimers();
        if (this.running) {
          this.running = false;
          if (this.transcript) this.submitTurn();
          else this.onState('idle');
        }
      };
      try {
        this.recognition.start();
      } catch (error) {
        this.running = false;
        this.clearTimers();
        this.onError('recognition');
        this.onState('error');
      }
    }

    handleResults(event) {
      const finalParts = [];
      const interimParts = [];
      for (let index = 0; index < event.results.length; index++) {
        const result = event.results[index];
        const value = result[0] && result[0].transcript ? result[0].transcript.trim() : '';
        if (!value) continue;
        (result.isFinal ? finalParts : interimParts).push(value);
      }
      this.transcript = [...finalParts, ...interimParts].join(' ').trim();
      if (!this.transcript) return;
      clearTimeout(this.noSpeechTimer);
      this.onTranscript(this.transcript, {
        final: interimParts.length === 0,
        interim: interimParts.join(' ').trim()
      });
      clearTimeout(this.silenceTimer);
      this.silenceTimer = setTimeout(() => this.finishListening(), 1800);
    }

    finishListening() {
      if (!this.running) return;
      this.running = false;
      this.clearTimers();
      const recognition = this.recognition;
      this.recognition = null;
      if (recognition) {
        recognition.onend = null;
        try {
          recognition.stop();
        } catch (error) {
          this.onError('recognition');
        }
      }
      this.submitTurn();
    }

    stopListening() {
      if (!this.running) return;
      this.finishListening();
    }

    restartListening() {
      if (!this.running) {
        this.startListening();
        return;
      }
      this.running = false;
      this.clearTimers();
      if (this.recognition) {
        this.recognition.onend = null;
        this.recognition.onerror = null;
        try {
          this.recognition.abort();
        } catch (error) {
          this.onError('recognition');
        }
      }
      this.recognition = null;
      this.transcript = '';
      this.startListening();
    }

    submitTurn() {
      const transcript = this.transcript.trim();
      this.transcript = '';
      this.onState('processing');
      if (transcript) this.onTurn(transcript);
      else this.onState('idle');
    }

    handleError(error) {
      const messages = {
        'not-allowed': 'permission',
        'service-not-allowed': 'permission',
        'audio-capture': 'audio-capture',
        'no-speech': 'no-speech',
        network: 'network',
        'language-not-supported': 'language',
        'not-supported': 'unsupported',
        unsupported: 'unsupported'
      };
      this.running = false;
      this.clearTimers();
      if (this.recognition) {
        this.recognition.onend = null;
        try {
          this.recognition.abort();
        } catch (abortError) {
          this.onError('recognition');
        }
      }
      this.recognition = null;
      this.onError(messages[error] || 'recognition');
      this.onState('error');
    }

    clearTimers() {
      clearTimeout(this.silenceTimer);
      clearTimeout(this.noSpeechTimer);
      this.silenceTimer = null;
      this.noSpeechTimer = null;
    }

    waitForVoice(generation, code, speechCode) {
      return new Promise(resolve => {
        let settled = false;
        let interval;
        let timeout;
        const finish = voice => {
          if (settled) return;
          settled = true;
          clearInterval(interval);
          clearTimeout(timeout);
          if (this.pendingVoiceWait?.finish === finish) this.pendingVoiceWait = null;
          resolve(voice);
        };
        const check = () => {
          if (generation !== this.speechGeneration) {
            finish(null);
            return;
          }
          const voice = resolveVoice(this.refreshVoices(), code, speechCode);
          if (voice) finish(voice);
        };
        this.pendingVoiceWait = { check, finish };
        interval = setInterval(check, this.voicePollMs);
        timeout = setTimeout(() => finish(null), this.voiceTimeoutMs);
        check();
      });
    }

    async speak(text, onEnd, options = {}) {
      this.cancelSpeech();
      const generation = this.speechGeneration;
      const code = options.languageCode || this.code;
      const speechCode = options.speechCode || this.speechCode;
      const spokenText = prepareTextForSpeech(text, code);
      this.speechChunks = splitSpeechText(spokenText);
      this.speechChunkIndex = 0;
      if (!this.speechChunks.length) {
        if (typeof onEnd === 'function') onEnd();
        return false;
      }
      if (!this.synthesis || typeof root.SpeechSynthesisUtterance !== 'function') {
        this.onVoiceUnavailable(code);
        this.onState('idle');
        if (typeof onEnd === 'function') onEnd();
        return false;
      }

      this.speechPending = true;
      this.onState('speaking');
      const voice = await this.waitForVoice(generation, code, speechCode);
      if (generation !== this.speechGeneration) return false;
      if (!voice) {
        this.speechPending = false;
        this.speechChunks = [];
        this.onVoiceUnavailable(code);
        this.onState('idle');
        if (typeof onEnd === 'function') onEnd();
        return false;
      }

      this.speakNextChunk(generation, voice, code, speechCode, onEnd);
      return true;
    }

    speakNextChunk(generation, voice, code, speechCode, onEnd) {
      if (generation !== this.speechGeneration) return;
      const chunk = this.speechChunks[this.speechChunkIndex];
      if (!chunk) {
        this.finishSpeech(generation, onEnd);
        return;
      }
      let settled = false;
      try {
        const utterance = new root.SpeechSynthesisUtterance(chunk);
        const profile = getProfile(code);
        utterance.voice = voice;
        utterance.lang = voice.lang || profile.locale || speechCode;
        utterance.rate = profile.rate;
        utterance.pitch = 1;
        utterance.onstart = () => {
          if (generation !== this.speechGeneration || settled) return;
          this.speaking = true;
          this.onState('speaking');
        };
        utterance.onboundary = () => {
          if (generation === this.speechGeneration && !settled) this.speaking = true;
        };
        utterance.onend = () => {
          if (generation !== this.speechGeneration || settled) return;
          settled = true;
          this.speaking = false;
          this.speechChunkIndex++;
          if (this.speechChunkIndex < this.speechChunks.length) {
            this.speakNextChunk(generation, voice, code, speechCode, onEnd);
          } else {
            this.finishSpeech(generation, onEnd);
          }
        };
        utterance.onerror = () => {
          if (generation !== this.speechGeneration || settled) return;
          settled = true;
          this.speaking = false;
          this.speechPending = false;
          this.speechChunks = [];
          this.onError('speech-output');
          this.onState('idle');
          if (typeof onEnd === 'function') onEnd();
        };
        this.synthesis.speak(utterance);
      } catch (error) {
        if (generation !== this.speechGeneration || settled) return;
        settled = true;
        this.speaking = false;
        this.speechPending = false;
        this.speechChunks = [];
        this.onError('speech-output');
        this.onState('idle');
        if (typeof onEnd === 'function') onEnd();
      }
    }

    finishSpeech(generation, onEnd) {
      if (generation !== this.speechGeneration) return;
      this.speaking = false;
      this.speechPending = false;
      this.speechChunks = [];
      this.onState('idle');
      if (typeof onEnd === 'function') onEnd();
    }

    isSpeechActive() {
      return this.speaking || this.speechPending || Boolean(this.synthesis && (this.synthesis.speaking || this.synthesis.pending));
    }

    cancelSpeech() {
      this.speechGeneration++;
      this.speechPending = false;
      this.speaking = false;
      this.speechChunks = [];
      this.speechChunkIndex = 0;
      if (this.pendingVoiceWait) this.pendingVoiceWait.finish(null);
      try {
        if (this.synthesis && typeof this.synthesis.cancel === 'function') this.synthesis.cancel();
      } catch (error) {
        this.onError('speech-output');
      } finally {
        this.onState('idle');
      }
    }
  }

  root.SpeechController = SpeechController;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SpeechController, VOICE_PROFILES, prepareTextForSpeech, resolveVoice, splitSpeechText };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

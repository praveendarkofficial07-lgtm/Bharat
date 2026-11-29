(function () {
  'use strict';

  const elements = {
    answerCard: document.getElementById('answerCard'),
    answerHeading: document.getElementById('answerHeading'),
    answerText: document.getElementById('answerText'),
    datasetCount: document.getElementById('datasetCount'),
    input: document.getElementById('questionInput'),
    inputLabel: document.getElementById('questionLabel'),
    intro: document.getElementById('introText'),
    languageName: document.getElementById('languageName'),
    languageSearch: document.getElementById('languageSearch'),
    languageSelector: document.getElementById('languageSelector'),
    languageModeSwitch: document.getElementById('languageModeSwitch'),
    languageModeLabel: document.getElementById('languageModeLabel'),
    languageModeHint: document.getElementById('languageModeHint'),
    languageSearchLabel: document.getElementById('languageSearchLabel'),
    languageSelectLabel: document.getElementById('languageSelectLabel'),
    quickLanguages: document.getElementById('quickLanguages'),
    micButton: document.getElementById('micButton'),
    micLabel: document.getElementById('micLabel'),
    stopSpeakingButton: document.getElementById('stopSpeakingButton'),
    stopSpeakingLabel: document.getElementById('stopSpeakingLabel'),
    agentOrb: document.getElementById('agentOrb'),
    themeSwitch: document.getElementById('themeSwitch'),
    themeLabel: document.getElementById('themeLabel'),
    themeColorMeta: document.getElementById('themeColorMeta'),
    resultCount: document.getElementById('resultCount'),
    results: document.getElementById('resultsSection'),
    schemesHeading: document.getElementById('schemesHeading'),
    schemeList: document.getElementById('schemeList'),
    sendButton: document.getElementById('sendButton'),
    sourceNote: document.getElementById('sourceNote'),
    status: document.getElementById('statusText'),
    stopButton: document.getElementById('stopButton'),
    retryButton: document.getElementById('retryButton'),
    transcript: document.getElementById('transcriptText'),
    transcriptLabel: document.getElementById('transcriptLabel'),
    transcriptState: document.getElementById('transcriptState'),
    verifyNote: document.getElementById('verifyNote'),
    voiceNotice: document.getElementById('voiceNotice'),
    voiceNoticeText: document.getElementById('voiceNoticeText'),
    voiceFallbackButton: document.getElementById('voiceFallbackButton')
  };

  const state = {
    activeLanguage: 'en',
    languageMode: 'auto',
    initialized: false,
    busy: false,
    hasTranscript: false,
    voiceRetryAvailable: false,
    lastAnswer: ''
  };

  const dialogEngine = new DialogEngine();
  const speech = new SpeechController({
    onState: setStatus,
    onTranscript: (text, metadata = {}) => {
      elements.transcript.textContent = text;
      elements.transcript.dataset.transcriptState = metadata.final ? 'final' : 'interim';
      elements.transcriptState.textContent = localized(metadata.final ? 'finalTranscript' : 'interimTranscript');
      state.hasTranscript = true;
      elements.transcript.classList.remove('empty');
      activateLanguage(text);
    },
    onTurn: handleTurn,
    onError: handleSpeechError,
    onVoiceUnavailable: showVoiceUnavailable
  });

  function localized(key) {
    return getLocalized(state.activeLanguage, key);
  }

  function updateVoiceNotice() {
    const language = LanguageDetector.languages[state.activeLanguage];
    elements.voiceNoticeText.textContent = localized('voiceUnavailable')
      .replace('{language}', language.nativeName);
    elements.voiceFallbackButton.textContent = localized('voiceFallback');
    elements.voiceFallbackButton.hidden = state.activeLanguage === 'en';
  }

  function showVoiceUnavailable() {
    updateVoiceNotice();
    elements.voiceNotice.hidden = false;
  }

  function renderLanguageOptions(filter = elements.languageSearch.value) {
    const query = filter.trim().toLocaleLowerCase();
    const codes = Object.keys(LanguageDetector.languages);
    const matches = codes.filter(code => {
      const meta = LanguageDetector.languages[code];
      return `${meta.name} ${meta.nativeName} ${code} ${meta.speechCode}`.toLocaleLowerCase().includes(query);
    });
    const visibleCodes = matches.includes(state.activeLanguage) || !query
      ? matches
      : [state.activeLanguage, ...matches];
    elements.languageSelector.replaceChildren();
    for (const code of visibleCodes) {
      const meta = LanguageDetector.languages[code];
      const option = document.createElement('option');
      option.value = code;
      option.textContent = `${meta.nativeName} · ${meta.name} (${code})`;
      elements.languageSelector.append(option);
    }
    elements.languageSelector.value = state.activeLanguage;
  }

  function renderQuickLanguages() {
    const quickCodes = ['en', 'hi', 'ta', 'bn', 'te'];
    elements.quickLanguages.replaceChildren();
    for (const code of quickCodes) {
      const meta = LanguageDetector.languages[code];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'language-pill';
      button.textContent = meta.nativeName;
      button.setAttribute('aria-label', `${meta.name} (${code})`);
      button.setAttribute('aria-pressed', String(state.activeLanguage === code && state.languageMode === 'manual'));
      button.addEventListener('click', () => selectLanguage(code));
      elements.quickLanguages.append(button);
    }
  }

  function updateLanguageControls() {
    const metadata = LanguageDetector.languages[state.activeLanguage];
    elements.languageName.textContent = `${metadata.nativeName} · ${state.activeLanguage} · ${metadata.speechCode}`;
    if (![...elements.languageSelector.options].some(option => option.value === state.activeLanguage)) {
      renderLanguageOptions();
    }
    elements.languageSelector.value = state.activeLanguage;
    elements.languageModeSwitch.checked = state.languageMode === 'manual';
    elements.languageModeSwitch.setAttribute('aria-checked', String(state.languageMode === 'manual'));
    elements.languageModeLabel.textContent = localized(state.languageMode === 'manual' ? 'selectedLanguage' : 'autoDetect');
    elements.languageModeSwitch.setAttribute('aria-label', localized(state.languageMode === 'manual' ? 'selectedLanguage' : 'autoDetect'));
    elements.languageModeHint.textContent = localized(state.languageMode === 'manual' ? 'manualHint' : 'autoHint');
    elements.languageSearch.placeholder = localized('searchLanguage');
    elements.languageSearchLabel.textContent = localized('searchLanguage');
    elements.languageSelectLabel.textContent = localized('language');
    elements.languageSelector.setAttribute('aria-label', localized('language'));
    elements.quickLanguages.setAttribute('aria-label', localized('language'));
    renderQuickLanguages();
    syncThemeControl();
  }

  function syncThemeControl() {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const dark = theme === 'dark';
    const themeLabelKey = dark ? 'darkMode' : 'lightMode';
    elements.themeSwitch.checked = dark;
    elements.themeSwitch.setAttribute('aria-checked', String(dark));
    elements.themeSwitch.setAttribute('aria-label', `${localized('theme')}: ${localized(themeLabelKey)}`);
    elements.themeLabel.textContent = localized(themeLabelKey);
    elements.themeColorMeta.content = dark ? '#171c1a' : '#f5f2eb';
  }

  function setTheme(theme) {
    if (theme !== 'light' && theme !== 'dark') throw new RangeError(`Unsupported theme: ${theme}`);
    document.documentElement.dataset.theme = theme;
    syncThemeControl();
    try {
      localStorage.setItem('swara-theme', theme);
    } catch (error) {
      console.warn('Could not save the theme preference:', error);
    }
  }

  function activateLanguage(text) {
    const input = String(text || '').trim();
    let detected;
    if (state.languageMode === 'manual') {
      const metadata = LanguageDetector.languages[state.activeLanguage];
      detected = { code: state.activeLanguage, language: metadata };
    } else if (input) {
      detected = LanguageDetector.detect(input);
    } else if (!state.initialized) {
      const localeCode = typeof navigator !== 'undefined' && navigator.language
        ? navigator.language.toLowerCase().split('-')[0]
        : 'en';
      const code = LanguageDetector.languages[localeCode] ? localeCode : 'en';
      detected = { code, language: LanguageDetector.languages[code] };
    } else {
      detected = { code: state.activeLanguage, language: LanguageDetector.languages[state.activeLanguage] };
    }
    const metadata = detected.language;
    const languageChanged = state.activeLanguage !== detected.code;
    state.activeLanguage = detected.code;
    state.initialized = true;
    if (languageChanged) elements.voiceNotice.hidden = true;
    dialogEngine.setLanguage(detected.code);
    speech.setLanguage(detected.code, metadata.speechCode, false);

    document.documentElement.lang = metadata.speechCode.split('-')[0];
    updateLanguageControls();
    elements.intro.textContent = localized('guidance');
    elements.input.placeholder = localized('input');
    elements.inputLabel.textContent = localized('input');
    elements.input.setAttribute('aria-label', localized('input'));
    if (!state.hasTranscript) elements.transcript.textContent = localized('transcript');
    elements.micLabel.textContent = localized(speech.running ? 'stop' : 'start');
    elements.micButton.setAttribute('aria-label', localized(speech.running ? 'stop' : 'start'));
    elements.stopButton.textContent = localized('stop');
    elements.stopSpeakingLabel.textContent = localized('stopSpeaking');
    elements.stopSpeakingButton.setAttribute('aria-label', localized('stopSpeaking'));
    elements.stopSpeakingButton.title = localized('stopSpeaking');
    elements.transcriptLabel.textContent = localized('details').toLocaleUpperCase(metadata.speechCode);
    elements.schemesHeading.textContent = localized('schemes');
    elements.answerHeading.textContent = localized('answer').toLocaleUpperCase(metadata.speechCode);
    elements.verifyNote.textContent = localized('verify');
    elements.sendButton.textContent = localized('send');
    updateVoiceNotice();
    setStatus(speech.running ? 'listening' : state.busy ? 'thinking' : 'idle');
    return detected;
  }

  function setStatus(status) {
    const key = status === 'processing' ? 'thinking' : status === 'idle' ? 'idle' : status;
    elements.status.textContent = I18N[state.activeLanguage][key] || localized('error');
    elements.status.dataset.state = status;
    elements.agentOrb.dataset.state = status;
    elements.micButton.setAttribute('aria-pressed', String(status === 'listening'));
    elements.stopButton.hidden = !speech.running;
    elements.stopSpeakingButton.hidden = !speech.isSpeechActive();
    if (status === 'listening') state.voiceRetryAvailable = false;
    elements.retryButton.hidden = status !== 'error' || !state.voiceRetryAvailable;
    elements.micLabel.textContent = localized(speech.running ? 'stop' : 'start');
  }

  function handleSpeechError(type) {
    if (type === 'speech-output') {
      showVoiceUnavailable();
      return;
    }
    state.voiceRetryAvailable = true;
    setStatus('error');
    const guidance = type === 'permission'
      ? 'permission'
      : type === 'audio-capture'
        ? 'audio'
        : type === 'no-speech'
          ? 'noSpeech'
          : type === 'network'
            ? 'network'
          : type === 'unsupported'
            ? 'unsupported'
            : type === 'language'
              ? 'unsupported'
            : 'retry';
    const message = localized(guidance);
    elements.transcript.textContent = `${localized('error')}. ${message}`;
    elements.transcript.dataset.transcriptState = 'error';
    elements.transcriptState.textContent = localized('error');
    state.hasTranscript = true;
    elements.transcript.classList.remove('empty');
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function addTextField(card, label, value, options = {}) {
    if (!value) return;
    const section = makeElement('section', 'scheme-field');
    const content = document.createElement('div');

    if (options.checklist) {
      const list = makeElement('ul', 'document-list');
      const items = String(value).split(/[;\n|•]+/).map(item => item.trim()).filter(Boolean);
      for (const item of (items.length ? items : [String(value)])) {
        const row = makeElement('li');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.setAttribute('aria-label', item);
        row.append(checkbox, document.createTextNode(item));
        list.append(row);
      }
      content.append(list);
    } else if (options.steps) {
      const items = String(value)
        .split(/\n|(?<=[.!?])\s+(?=[A-Z0-9])/)
        .map(item => item.replace(/^\s*(?:(?:step|படி|चरण|पायरी|దశ|ಹಂತ|ഘട്ടം|ধাপ|ਪੜਾਅ|ஸடெப|स्टेप)\s*\d+[.):]?|\d+[.)]|[-•])\s*/iu, '').trim())
        .filter(Boolean);
      if (items.length > 1) {
        const list = makeElement('ol', 'steps-list');
        items.forEach(item => list.append(makeElement('li', '', item)));
        content.append(list);
      } else {
        content.append(makeElement('p', '', String(value)));
      }
    } else {
      content.append(makeElement('p', '', String(value)));
    }

    if (state.activeLanguage === 'en') {
      section.append(makeElement('h4', '', localized(label)));
      section.append(content);
    } else {
      const disclosure = document.createElement('details');
      disclosure.className = 'source-disclosure';
      disclosure.append(makeElement('summary', '', localized(label)), content);
      section.append(disclosure);
    }
    card.append(section);
  }

  function renderSchemes(results) {
    elements.schemeList.replaceChildren();
    elements.resultCount.textContent = new Intl.NumberFormat(state.activeLanguage).format(results.length);
    for (const scheme of results) {
      const card = makeElement('article', 'scheme-card');
      card.append(makeElement('h3', '', scheme.scheme_name));
      const meta = makeElement('div', 'scheme-meta');
      meta.append(makeElement('span', 'tag', `${localized('level')}: ${scheme.level}`));
      for (const region of (scheme.regions || []).slice(0, 3)) meta.append(makeElement('span', 'tag', region));
      card.append(meta);
      if (scheme.summary?.text) {
        const summary = makeElement('section', 'scheme-field scheme-summary');
        summary.append(makeElement('h4', '', localized('answer')));
        summary.append(makeElement('p', '', scheme.summary.text));
        card.append(summary);
      }
      addTextField(card, 'details', scheme.details);
      addTextField(card, 'benefits', scheme.benefits);
      addTextField(card, 'eligibility', scheme.eligibility);
      addTextField(card, 'documents', scheme.documents, { checklist: true });
      addTextField(card, 'application', scheme.application, { steps: true });
      elements.schemeList.append(card);
    }
  }

  async function handleTurn(query) {
    const text = String(query || '').trim();
    if (!text || state.busy) return;

    speech.cancelSpeech();
    elements.voiceNotice.hidden = true;
    state.lastAnswer = '';
    // Language and both controllers are synchronized before any turn processing begins.
    activateLanguage(text);
    state.voiceRetryAvailable = false;
    state.busy = true;
    elements.results.setAttribute('aria-busy', 'true');
    elements.answerCard.hidden = false;
    elements.answerText.textContent = localized('thinking');
    elements.sourceNote.textContent = '';
    elements.schemeList.replaceChildren();
    elements.resultCount.textContent = '';
    setStatus('processing');

    try {
      const reply = await dialogEngine.processTurn(text);
      state.lastAnswer = reply.answer;
      elements.answerText.textContent = reply.answer;
      elements.sourceNote.textContent = '';
      renderSchemes(reply.results);
      speech.speak(reply.answer, () => setStatus('idle'));
    } catch (error) {
      console.error('Unable to process the question:', error);
      elements.answerText.textContent = `${localized('error')}. ${localized('retry')}`;
      elements.sourceNote.textContent = '';
      renderSchemes([]);
      setStatus('error');
    } finally {
      state.busy = false;
      elements.results.setAttribute('aria-busy', 'false');
    }
  }

  document.getElementById('questionForm').addEventListener('submit', event => {
    event.preventDefault();
    const query = elements.input.value.trim();
    if (!query) return;
    if (speech.isSpeechActive()) speech.cancelSpeech();
    if (state.busy) return;
    elements.transcript.textContent = query;
    elements.transcript.dataset.transcriptState = 'final';
    elements.transcriptState.textContent = localized('finalTranscript');
    state.hasTranscript = true;
    elements.transcript.classList.remove('empty');
    activateLanguage(query);
    elements.input.value = '';
    handleTurn(query);
  });

  elements.micButton.addEventListener('click', () => {
    if (speech.running) speech.stopListening();
    else speech.startListening();
  });

  elements.stopButton.addEventListener('click', () => speech.stopListening());
  elements.stopSpeakingButton.addEventListener('click', () => speech.cancelSpeech());
  elements.voiceFallbackButton.addEventListener('click', () => {
    if (!state.lastAnswer) return;
    speech.speak(state.lastAnswer, () => setStatus('idle'), {
      languageCode: 'en',
      speechCode: 'en-IN'
    });
  });
  elements.retryButton.addEventListener('click', () => {
  state.voiceRetryAvailable = false;
  speech.startListening();
  });
  elements.languageSearch.addEventListener('input', () => renderLanguageOptions());
  elements.languageSelector.addEventListener('change', () => selectLanguage(elements.languageSelector.value));
  elements.languageModeSwitch.addEventListener('change', () => {
    state.languageMode = elements.languageModeSwitch.checked ? 'manual' : 'auto';
    activateLanguage('');
  });
  elements.themeSwitch.addEventListener('change', () => {
    setTheme(elements.themeSwitch.checked ? 'dark' : 'light');
  });

  function selectLanguage(code) {
    if (!LanguageDetector.languages[code]) throw new RangeError(`Unsupported language selection: ${code}`);
    const wasListening = speech.running;
    if (state.activeLanguage !== code) elements.voiceNotice.hidden = true;
    state.activeLanguage = code;
    state.languageMode = 'manual';
    renderLanguageOptions();
    activateLanguage('');
    if (wasListening) {
      state.hasTranscript = false;
      elements.transcript.textContent = localized('transcript');
      elements.transcriptState.textContent = '';
      delete elements.transcript.dataset.transcriptState;
      speech.restartListening();
    }
  }

  renderLanguageOptions('');
  activateLanguage('');
  fetch('/api/config')
    .then(response => {
      if (!response.ok) throw new Error(`Configuration request failed (${response.status})`);
      return response.json();
    })
    .then(config => {
      elements.datasetCount.textContent = new Intl.NumberFormat(state.activeLanguage).format(config.records);
    })
    .catch(error => {
      console.error('Unable to load application configuration:', error);
      elements.datasetCount.textContent = '';
      setStatus('error');
    });
})();

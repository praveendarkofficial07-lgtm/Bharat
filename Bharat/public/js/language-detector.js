(function (root) {
  'use strict';

  const LANGUAGES = {
    en: { name: 'English', nativeName: 'English', speechCode: 'en-IN', script: 'Latin' },
    as: { name: 'Assamese', nativeName: 'অসমীয়া', speechCode: 'as-IN', script: 'Bengali-Assamese' },
    bn: { name: 'Bengali', nativeName: 'বাংলা', speechCode: 'bn-IN', script: 'Bengali' },
    brx: { name: 'Bodo', nativeName: 'बड़ो', speechCode: 'brx-IN', script: 'Devanagari' },
    doi: { name: 'Dogri', nativeName: 'डोगरी', speechCode: 'doi-IN', script: 'Devanagari' },
    gu: { name: 'Gujarati', nativeName: 'ગુજરાતી', speechCode: 'gu-IN', script: 'Gujarati' },
    hi: { name: 'Hindi', nativeName: 'हिन्दी', speechCode: 'hi-IN', script: 'Devanagari' },
    kn: { name: 'Kannada', nativeName: 'ಕನ್ನಡ', speechCode: 'kn-IN', script: 'Kannada' },
    ks: { name: 'Kashmiri', nativeName: 'कॉशुर', speechCode: 'ks-IN', script: 'Perso-Arabic' },
    gom: { name: 'Konkani', nativeName: 'कोंकणी', speechCode: 'gom-IN', script: 'Devanagari' },
    mai: { name: 'Maithili', nativeName: 'मैथिली', speechCode: 'mai-IN', script: 'Devanagari' },
    ml: { name: 'Malayalam', nativeName: 'മലയാളം', speechCode: 'ml-IN', script: 'Malayalam' },
    mni: { name: 'Manipuri (Meitei)', nativeName: 'ꯃꯤꯇꯩꯂꯣꯟ', speechCode: 'mni-IN', script: 'Meitei Mayek' },
    mr: { name: 'Marathi', nativeName: 'मराठी', speechCode: 'mr-IN', script: 'Devanagari' },
    ne: { name: 'Nepali', nativeName: 'नेपाली', speechCode: 'ne-NP', script: 'Devanagari' },
    or: { name: 'Odia', nativeName: 'ଓଡ଼ିଆ', speechCode: 'or-IN', script: 'Odia' },
    pa: { name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', speechCode: 'pa-IN', script: 'Gurmukhi' },
    sa: { name: 'Sanskrit', nativeName: 'संस्कृतम्', speechCode: 'sa-IN', script: 'Devanagari' },
    sat: { name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', speechCode: 'sat-IN', script: 'Ol Chiki' },
    sd: { name: 'Sindhi', nativeName: 'سنڌي', speechCode: 'sd-IN', script: 'Perso-Arabic' },
    ta: { name: 'Tamil', nativeName: 'தமிழ்', speechCode: 'ta-IN', script: 'Tamil' },
    te: { name: 'Telugu', nativeName: 'తెలుగు', speechCode: 'te-IN', script: 'Telugu' },
    ur: { name: 'Urdu', nativeName: 'اردو', speechCode: 'ur-IN', script: 'Perso-Arabic' }
  };

  const SCRIPT_RANGES = [
    { code: 'sat', name: 'Ol Chiki', range: /[\u1C50-\u1C7F]/g },
    { code: 'mni', name: 'Meitei Mayek', range: /[\uABC0-\uABFF]/g },
    { code: 'ta', name: 'Tamil', range: /[\u0B80-\u0BFF]/g },
    { code: 'te', name: 'Telugu', range: /[\u0C00-\u0C7F]/g },
    { code: 'kn', name: 'Kannada', range: /[\u0C80-\u0CFF]/g },
    { code: 'ml', name: 'Malayalam', range: /[\u0D00-\u0D7F]/g },
    { code: 'gu', name: 'Gujarati', range: /[\u0A80-\u0AFF]/g },
    { code: 'pa', name: 'Gurmukhi', range: /[\u0A00-\u0A7F]/g },
    { code: 'or', name: 'Odia', range: /[\u0B00-\u0B7F]/g },
    { code: 'bn', name: 'Bengali-Assamese', range: /[\u0980-\u09FF]/g },
    { code: 'hi', name: 'Devanagari', range: /[\u0900-\u097F]/g },
    { code: 'ur', name: 'Perso-Arabic', range: /[\u0600-\u06FF\u0750-\u077F]/g }
  ];

  const ROMANIZED = {
    as: ['axom', 'asomiya', 'krixok', 'xohay', 'mok', 'lage', 'kene', 'koribo'],
    bn: ['bangla', 'krishak', 'amar', 'chai', 'kibhabe', 'korbo', 'lagbe', 'sahayye'],
    brx: ['boro', 'bodo', 'gwsw', 'gwdan', 'ang', 'nwjwr'],
    doi: ['dogri', 'tus', 'tuhadi', 'mainu', 'aakhde', 'kithhe'],
    gu: ['gujarati', 'khedut', 'mane', 'kheti', 'sahay', 'joie', 'kem', 'chhe'],
    hi: ['mujhe', 'mera', 'naam', 'main', 'hoon', 'chahiye', 'kaise', 'kya', 'kisan', 'sarkari', 'yojana', 'paise', 'kripya', 'madad', 'dhanyavaad', 'shukriya', 'hai', 'ghar', 'ghara', 'makaan', 'makan', 'awas', 'awaas', 'fasal', 'vridha', 'vriddha', 'vidhwa', 'bidhwa', 'shadi', 'shaadi', 'padhai', 'kam', 'kaam', 'rojgar', 'rozgar', 'dawai', 'davaai', 'aspataal'],
    kn: ['kannada', 'raitha', 'nanage', 'bele', 'sahaya', 'beku', 'hege', 'maadi'],
    ks: ['kashmir', 'kashmiri', 'meharbani', 'chhu', 'kyaazi', 'madad'],
    gom: ['konkani', 'mhaka', 'tumka', 'kiteak', 'asa', 'kitem'],
    mai: ['maithili', 'ahaan', 'hamar', 'chhi', 'kiya', 'kakhano'],
    ml: ['malayalam', 'karshakan', 'enikku', 'krishi', 'sahayam', 'venam', 'engane', 'cheyyam'],
    mni: ['meitei', 'manipuri', 'adubu', 'kari', 'yengba', 'houjikti'],
    mr: ['marathi', 'shetkari', 'mala', 'sheti', 'madat', 'pahije', 'ahe', 'kashi'],
    ne: ['nepali', 'malai', 'chha', 'chahincha', 'kasari', 'garnu', 'kripaya'],
    or: ['odia', 'odisha', 'chasi', 'mote', 'chasa', 'darkar', 'kemiti'],
    pa: ['punjabi', 'mainu', 'kheti', 'madad', 'chahida', 'kiven', 'karna'],
    sa: ['sanskritam', 'bhavati', 'asti', 'katham', 'sahayyam'],
    sat: ['santali', 'olchiki', 'ol chiki', 'bonga', 'daka'],
    sd: ['sindhi', 'tawhan', 'mun khe', 'chahiyan', 'madad'],
    ur: ['urdu', 'mujhko', 'darkhwast', 'kagzaat', 'baraye', 'aapki', 'kijiye', 'haq'],
    ta: ['tamil', 'vivasayi', 'naan', 'enakku', 'payir', 'udhavi', 'venum', 'eppadi', 'epdi', 'vanakkam', 'sollunga', 'veedu', 'padippu', 'velai', 'maruthuvam', 'kattuvatharku', 'thittam'],
    te: ['telugu', 'rythu', 'naku', 'panta', 'sahayam', 'kavali', 'ela', 'cheppandi', 'illu', 'chaduvu', 'udyogam', 'nirmanam', 'pathakam']
  };

  const SCRIPT_KEYWORDS = {
    as: ['অসমীয়া', 'অসম', 'ৰাজ্য', 'মোক', 'লাগে'],
    bn: ['বাংলা', 'আমার', 'কৃষক', 'চাই', 'করব', 'সাহায্য'],
    brx: ['बड़ो', 'बर', 'बिसोर'],
    doi: ['डोगरी', 'मेंगी', 'तुस'],
    gom: ['कोंकणी', 'म्हाका', 'तुमकां'],
    hi: ['हिन्दी', 'मुझे', 'चाहिए', 'किसान', 'योजना'],
    ks: ['کٲشُر', 'چھِ', 'ژٕ', 'مےٚ'],
    mai: ['मैथिली', 'अहाँ', 'हमर', 'छी'],
    mr: ['मराठी', 'मला', 'आहे', 'शेतकरी', 'पाहिजे'],
    ne: ['नेपाली', 'मलाई', 'छ', 'चाहिन्छ', 'गर्नु'],
    sa: ['संस्कृतम्', 'भवति', 'अस्ति', 'नमः'],
    sd: ['سنڌي', 'آهي', 'اوهان', 'مدد'],
    ur: ['اردو', 'مجھے', 'چاہیے', 'مدد', 'ہے'],
    mni: ['ꯃꯤꯇꯩ', 'ꯃꯥꯡ', 'ꯀꯔꯤ']
  };

  const ENGLISH_CUES = new Set([
    'about', 'apply', 'application', 'benefit', 'benefits', 'documents', 'eligible',
    'eligibility', 'government', 'help', 'how', 'is', 'need', 'please', 'scheme',
    'support', 'tell', 'what', 'where', 'which', 'who', 'why', 'would', 'can',
    'farmer', 'student', 'pension', 'health', 'housing', 'loan', 'my', 'i', 'we'
  ]);
  const ENGLISH_SHORT_STOPWORDS = new Set(['i', 'we', 'my', 'me', 'am', 'is', 'are', 'the']);
  const SINGLE_WORD_CUES = new Map([
    ['namaste', 'hi'], ['namaskar', 'hi'], ['dhanyavaad', 'hi'], ['shukriya', 'hi'], ['kya', 'hi'], ['kaise', 'hi'],
    ['yojana', 'hi'], ['paise', 'hi'], ['ghar', 'hi'], ['makaan', 'hi'], ['makan', 'hi'], ['awas', 'hi'],
    ['fasal', 'hi'], ['vridha', 'hi'], ['vidhwa', 'hi'], ['shadi', 'hi'], ['padhai', 'hi'],
    ['rojgar', 'hi'], ['dawai', 'hi'], ['aspataal', 'hi'], ['vanakkam', 'ta'], ['epdi', 'ta'], ['veedu', 'ta'],
    ['vivasayi', 'ta'], ['payir', 'ta'], ['padippu', 'ta'], ['maruthuvam', 'ta'], ['illu', 'te'], ['rythu', 'te'],
    ['chaduvu', 'te'], ['udyogam', 'te']
  ]);

  function normalizedTokens(text) {
    return String(text || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().split(/\s+/).filter(Boolean);
  }

  function phrasePresent(text, phrase) {
    const normalized = ` ${normalizedTokens(text).join(' ')} `;
    const candidate = ` ${normalizedTokens(phrase).join(' ')} `;
    return candidate.length > 2 && normalized.includes(candidate);
  }

  function scriptCounts(text) {
    return SCRIPT_RANGES.map(script => ({
      ...script,
      count: (String(text || '').match(script.range) || []).length
    })).sort((left, right) => right.count - left.count);
  }

  function scoreRomanized(text) {
    const tokens = normalizedTokens(text);
    const tokenSet = new Set(tokens);
    const scores = {};
    for (const [code, keywords] of Object.entries(ROMANIZED)) {
      let score = 0;
      for (const keyword of keywords) {
        const parts = normalizedTokens(keyword);
        if (parts.length > 1 ? phrasePresent(text, keyword) : tokenSet.has(keyword)) score += parts.length > 1 ? 2 : 1;
      }
      scores[code] = score;
    }

    let englishScore = 0;
    for (const token of tokenSet) {
      if (ENGLISH_CUES.has(token) && !ENGLISH_SHORT_STOPWORDS.has(token)) englishScore++;
    }
    return { scores, englishScore };
  }

  function chooseDevanagari(text) {
    const candidates = ['brx', 'doi', 'gom', 'mai', 'mr', 'ne', 'sa', 'hi'];
    let winner = 'hi';
    let best = 0;
    for (const code of candidates) {
      const score = (SCRIPT_KEYWORDS[code] || []).filter(word => phrasePresent(text, word)).length;
      if (score > best) {
        best = score;
        winner = code;
      }
    }
    return winner;
  }

  function detect(input) {
    const text = String(input || '').trim();
    if (!text) return { code: 'en', language: LANGUAGES.en, method: 'default', confidence: 0 };

    const counts = scriptCounts(text);
    const dominantScript = counts[0];
    if (dominantScript && dominantScript.count >= 2) {
      let code = dominantScript.code;
      if (dominantScript.name === 'Devanagari') code = chooseDevanagari(text);
      if (dominantScript.name === 'Bengali-Assamese') {
        code = /[ৰৱ]/u.test(text) || (SCRIPT_KEYWORDS.as || []).some(word => text.includes(word)) ? 'as' : 'bn';
      }
      if (dominantScript.name === 'Perso-Arabic') {
        if ((SCRIPT_KEYWORDS.ks || []).some(word => text.includes(word))) code = 'ks';
        else if ((SCRIPT_KEYWORDS.sd || []).some(word => text.includes(word))) code = 'sd';
        else code = 'ur';
      }
      return { code, language: LANGUAGES[code], method: 'script', confidence: 0.96 };
    }

    const singleWordCue = normalizedTokens(text).find(token => SINGLE_WORD_CUES.has(token));
    if (singleWordCue) {
      const code = SINGLE_WORD_CUES.get(singleWordCue);
      return { code, language: LANGUAGES[code], method: 'romanized-keywords', confidence: 0.82 };
    }

    const { scores, englishScore } = scoreRomanized(text);
    const ranked = Object.entries(scores).sort((left, right) => right[1] - left[1]);
    if (ranked[0] && ranked[0][1] >= 2 && ranked[0][1] > (ranked[1] ? ranked[1][1] : 0)) {
      return {
        code: ranked[0][0],
        language: LANGUAGES[ranked[0][0]],
        method: 'romanized-keywords',
        confidence: Math.min(0.9, 0.55 + ranked[0][1] * 0.08)
      };
    }
    return {
      code: 'en',
      language: LANGUAGES.en,
      method: 'latin-default',
      confidence: englishScore ? Math.min(0.9, 0.55 + englishScore * 0.05) : 0.45
    };
  }

  const detector = { detect, languages: LANGUAGES, scriptCounts, scoreRomanized };
  root.LanguageDetector = detector;
  root.SCHEDULED_INDIAN_LANGUAGES = LANGUAGES;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LanguageDetector: detector, SCHEDULED_INDIAN_LANGUAGES: LANGUAGES };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

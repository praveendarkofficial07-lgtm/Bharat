(function (root) {
  'use strict';

  const INTENTS = [
    { type: 'documents', patterns: [/\b(documents?|papers?|proofs?|certificates?)\b/i, /दस्तावेज|दस्तावेज़|कागज|ஆவண|சான்றிதழ்|పత్రాలు|ದಾಖಲೆ|രേഖ|নথি|દસ્તાવેજ|ਦਸਤਾਵੇਜ਼|دستاویز/] },
    { type: 'application', patterns: [/\b(apply|application|register|registration|how to|where to|process)\b/i, /आवेदन|अप्लाई|விண்ணப்ப|దరఖాస్తు|ಅರ್ಜಿ|അപേക്ഷ|আবেদন|અરજી|ਅਰਜ਼ੀ|درخواست/] },
    { type: 'eligibility', patterns: [/\b(eligible|eligibility|qualify|qualification|criteria)\b/i, /पात्रता|पात्र|योग्यता|தகுதி|అర్హత|ಅರ್ಹತೆ|യോഗ്യത|যোগ্যতা|પાત્રતા|ਯੋਗਤਾ|اہلیت/] },
    { type: 'benefits', patterns: [/\b(benefits?|entitlement|what do i get|how much|assistance|support)\b/i, /लाभ|फायदा|सहायता|பயன்|நன்மை|உதவி|ప్రయోజనం|ಲಾಭ|ആനുകൂല്യം|সুবিধা|લાભ|ਲਾਭ|فائدہ/] }
  ];

  const CONVERSATION_PATTERNS = [
    /^(?:good morning|good afternoon|good evening)[!. ]*$/iu,
    /^(?:hi|hello|hey|help|please help|namaste|namaskar|vanakkam|ನಮಸ್ಕಾರ|ನಮಸ್ಕಾರ|ਸਤ ਸ੍ਰੀ ਅਕਾਲ|નમસ્તે|नमस्ते|नमस्कार|வணக்கம்|నమస్కారం|നമസ്കാരം|নমস্কার|السلام علیکم|السلام عليكم|مرحبا|नमस्कार|नमस्कार|नমস্কার|નમસ્તે|வணக்கம்|నమస్కారం)[!. ]*$/iu,
    /^(?:thanks|thank you|thanks a lot|thank you so much|shukriya|dhanyavaad|nandri|நன்றி|ధన్యవాదాలు|ಧನ್ಯವಾದಗಳು|ধন্যবাদ|આભાર|ਧੰਨਵਾਦ|شكرا|شکریہ|धन्यवाद)[!. ]*$/iu,
    /^(?:who are you|what can you do|how are you|what is your name|आप कौन हैं|तुम कौन हो|நீங்கள் யார்|நீ யார்|మీరు ఎవరు|ನೀವು ಯಾರು|আপনি কে|તમે કોણ છો|ਤੁਸੀਂ ਕੌਣ ਹੋ|آپ کون ہیں)[?.! ]*$/iu
  ];
  const INTRODUCTION = /^(?:my name is|i am|i'm|this is|mera naam|main|मेरा नाम|माझे नाव|माझं नाव|मારું નામ|আমার নাম|என் பெயர்|నా పేరు|ನನ್ನ ಹೆಸರು|എന്റെ പേര്|मेरो नाम|میرا نام|ਮੇਰਾ ਨਾਮ)\s+[\p{L}\p{M}][\p{L}\p{M} .'-]{0,48}[.!? ]*$/iu;
  const SERVICE_CUE = /\b(?:scheme|yojana|government|service|benefit|benefits|eligibility|eligible|document|documents|apply|application|farmer|kisan|student|scholarship|pension|health|ration|housing|loan|crop|insurance|job|employment)\b|(?:गरीब|योजना|सरकारी|किसान|छात्र|पेंशन|ஆவண|திட்டம்|விவசாயி|ప్రభుత్వ|పథకం|రైతు|ಯೋಜನೆ|ರೈತ|সেবা|প্রকল্প|ખેડૂત)/iu;

  function getConversationType(input) {
    const text = String(input || '').trim();
    if (/^(?:what can i ask|what can you help with|what do you do|what is your purpose|what services do you provide)[?.! ]*$/iu.test(text)) return 'identity';
    if (/^(?:who are you|what can you do|what is your name|आप कौन हैं|तुम कौन हो|நீங்கள் யார்|நீ யார்|మీరు ఎవరు|ನೀವು ಯಾರು|আপনি কে|તમે કોણ છો|ਤੁਸੀਂ ਕੌਣ ਹੋ|آپ کون ہیں)[?.! ]*$/iu.test(text)) return 'identity';
    if (/^(?:thanks|thank you|thanks a lot|thank you so much|shukriya|dhanyavaad|nandri|நன்றி|ధన్యవాదాలు|ಧನ್ಯವಾದಗಳು|ধন্যবাদ|આભાર|ਧੰਨਵਾਦ|شكرا|شکریہ|धन्यवाद)[!. ]*$/iu.test(text)) return 'thanks';
    const greeting = /^(?:hi|hello|hey|namaste|namaskar|vanakkam)(?:\s+(?:there|ji))?[!. ]*$/iu.test(text);
    if (greeting || CONVERSATION_PATTERNS.some(pattern => pattern.test(text)) || (INTRODUCTION.test(text) && !SERVICE_CUE.test(text))) return 'conversation';
    return '';
  }

  function detectIntent(input) {
    const text = String(input || '').trim();
    if (!text) return 'guidance';
    for (const intent of INTENTS) {
      if (intent.patterns.some(pattern => pattern.test(text))) return intent.type;
    }
    if (getConversationType(text)) return 'conversation';
    return 'lookup';
  }

  function parse(input) {
    const query = String(input || '').trim();
    const language = root.LanguageDetector
      ? root.LanguageDetector.detect(query)
      : { code: 'en', language: { speechCode: 'en-IN' }, method: 'default' };
    return { query, language, intent: detectIntent(query) };
  }

  const parser = { detectIntent, getConversationType, parse };
  root.ClientNLP = parser;
  if (typeof module !== 'undefined' && module.exports) module.exports = { ClientNLP: parser, detectIntent, getConversationType, parse };
})(typeof globalThis !== 'undefined' ? globalThis : this);

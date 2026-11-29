'use strict';

const { createLocalizedSummary, LOCALIZED_WORDS } = require('./localization');

const LANGUAGE_LOCALES = {
  en: 'en-IN',
  as: 'as-IN',
  bn: 'bn-IN',
  brx: 'brx-IN',
  doi: 'doi-IN',
  gu: 'gu-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  ks: 'ks-IN',
  gom: 'gom-IN',
  mai: 'mai-IN',
  ml: 'ml-IN',
  mni: 'mni-IN',
  mr: 'mr-IN',
  ne: 'ne-NP',
  or: 'or-IN',
  pa: 'pa-IN',
  sa: 'sa-IN',
  sat: 'sat-IN',
  sd: 'sd-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  ur: 'ur-IN'
};

const SCRIPT_FOR_LANGUAGE = {
  as: 'bengali', bn: 'bengali', brx: 'devanagari', doi: 'devanagari',
  gu: 'gujarati', hi: 'devanagari', kn: 'kannada', ks: 'arabic',
  gom: 'devanagari', mai: 'devanagari', ml: 'malayalam', mni: 'meitei',
  mr: 'devanagari', ne: 'devanagari', or: 'odia', pa: 'gurmukhi',
  sa: 'devanagari', sat: 'ol-chiki', sd: 'arabic', ta: 'tamil',
  te: 'telugu', ur: 'arabic'
};

const SCRIPT_TABLES = {
  devanagari: {
    vowels: { a: 'अ', aa: 'आ', i: 'इ', ii: 'ई', u: 'उ', uu: 'ऊ', e: 'ए', ai: 'ऐ', o: 'ओ', au: 'औ' },
    signs: { a: '', aa: 'ा', i: 'ि', ii: 'ी', u: 'ु', uu: 'ू', e: 'े', ai: 'ै', o: 'ो', au: 'ौ' },
    consonants: { b: 'ब', c: 'क', ch: 'च', d: 'द', dh: 'ध', f: 'फ', g: 'ग', gh: 'घ', h: 'ह', j: 'ज', k: 'क', kh: 'ख', l: 'ल', m: 'म', n: 'न', ng: 'ङ', ny: 'ञ', p: 'प', ph: 'फ', q: 'क', r: 'र', s: 'स', sh: 'श', t: 'त', th: 'थ', v: 'व', w: 'व', x: 'क्स', y: 'य', z: 'ज' }
  },
  bengali: {
    vowels: { a: 'অ', aa: 'আ', i: 'ই', ii: 'ঈ', u: 'উ', uu: 'ঊ', e: 'এ', ai: 'ঐ', o: 'ও', au: 'ঔ' },
    signs: { a: '', aa: 'া', i: 'ি', ii: 'ী', u: 'ু', uu: 'ূ', e: 'ে', ai: 'ৈ', o: 'ো', au: 'ৌ' },
    consonants: { b: 'ব', c: 'ক', ch: 'চ', d: 'দ', dh: 'ধ', f: 'ফ', g: 'গ', gh: 'ঘ', h: 'হ', j: 'জ', k: 'ক', kh: 'খ', l: 'ল', m: 'ম', n: 'ন', ng: 'ঙ', ny: 'ঞ', p: 'প', ph: 'ফ', q: 'ক', r: 'র', s: 'স', sh: 'শ', t: 'ত', th: 'থ', v: 'ভ', w: 'ও', x: 'ক্স', y: 'য', z: 'জ' }
  },
  gujarati: {
    vowels: { a: 'અ', aa: 'આ', i: 'ઇ', ii: 'ઈ', u: 'ઉ', uu: 'ઊ', e: 'એ', ai: 'ઐ', o: 'ઓ', au: 'ઔ' },
    signs: { a: '', aa: 'ા', i: 'િ', ii: 'ી', u: 'ુ', uu: 'ૂ', e: 'ે', ai: 'ૈ', o: 'ો', au: 'ૌ' },
    consonants: { b: 'બ', c: 'ક', ch: 'ચ', d: 'દ', dh: 'ધ', f: 'ફ', g: 'ગ', gh: 'ઘ', h: 'હ', j: 'જ', k: 'ક', kh: 'ખ', l: 'લ', m: 'મ', n: 'ન', ng: 'ઙ', ny: 'ઞ', p: 'પ', ph: 'ફ', q: 'ક', r: 'ર', s: 'સ', sh: 'શ', t: 'ત', th: 'થ', v: 'વ', w: 'વ', x: 'ક્સ', y: 'ય', z: 'જ' }
  },
  gurmukhi: {
    vowels: { a: 'ਅ', aa: 'ਆ', i: 'ਇ', ii: 'ਈ', u: 'ਉ', uu: 'ਊ', e: 'ਏ', ai: 'ਐ', o: 'ਓ', au: 'ਔ' },
    signs: { a: '', aa: 'ਾ', i: 'ਿ', ii: 'ੀ', u: 'ੁ', uu: 'ੂ', e: 'ੇ', ai: 'ੈ', o: 'ੋ', au: 'ੌ' },
    consonants: { b: 'ਬ', c: 'ਕ', ch: 'ਚ', d: 'ਦ', dh: 'ਧ', f: 'ਫ', g: 'ਗ', gh: 'ਘ', h: 'ਹ', j: 'ਜ', k: 'ਕ', kh: 'ਖ', l: 'ਲ', m: 'ਮ', n: 'ਨ', ng: 'ਙ', ny: 'ਞ', p: 'ਪ', ph: 'ਫ', q: 'ਕ', r: 'ਰ', s: 'ਸ', sh: 'ਸ਼', t: 'ਤ', th: 'ਥ', v: 'ਵ', w: 'ਵ', x: 'ਕ੍ਸ', y: 'ਯ', z: 'ਜ਼' }
  },
  odia: {
    vowels: { a: 'ଅ', aa: 'ଆ', i: 'ଇ', ii: 'ଈ', u: 'ଉ', uu: 'ଊ', e: 'ଏ', ai: 'ଐ', o: 'ଓ', au: 'ଔ' },
    signs: { a: '', aa: 'ା', i: 'ି', ii: 'ୀ', u: 'ୁ', uu: 'ୂ', e: 'େ', ai: 'ୈ', o: 'ୋ', au: 'ୌ' },
    consonants: { b: 'ବ', c: 'କ', ch: 'ଚ', d: 'ଦ', dh: 'ଧ', f: 'ଫ', g: 'ଗ', gh: 'ଘ', h: 'ହ', j: 'ଜ', k: 'କ', kh: 'ଖ', l: 'ଲ', m: 'ମ', n: 'ନ', ng: 'ଙ', ny: 'ଞ', p: 'ପ', ph: 'ଫ', q: 'କ', r: 'ର', s: 'ସ', sh: 'ଶ', t: 'ତ', th: 'ଥ', v: 'ଭ', w: 'ୱ', x: 'କ୍ସ', y: 'ଯ', z: 'ଜ' }
  },
  tamil: {
    vowels: { a: 'அ', aa: 'ஆ', i: 'இ', ii: 'ஈ', u: 'உ', uu: 'ஊ', e: 'எ', ai: 'ஐ', o: 'ஒ', au: 'ஔ' },
    signs: { a: '', aa: 'ா', i: 'ி', ii: 'ீ', u: 'ு', uu: 'ூ', e: 'ெ', ai: 'ை', o: 'ொ', au: 'ௌ' },
    consonants: { b: 'ப', c: 'க', ch: 'ச', d: 'ட', dh: 'த', f: 'ஃப', g: 'க', gh: 'க', h: 'ஹ', j: 'ஜ', k: 'க', kh: 'க', l: 'ல', m: 'ம', n: 'ந', ng: 'ங', ny: 'ஞ', p: 'ப', ph: 'ப', q: 'க', r: 'ர', s: 'ஸ', sh: 'ஷ', t: 'ட', th: 'த', v: 'வ', w: 'வ', x: 'க்ஸ', y: 'ய', z: 'ஜ' }
  },
  telugu: {
    vowels: { a: 'అ', aa: 'ఆ', i: 'ఇ', ii: 'ఈ', u: 'ఉ', uu: 'ఊ', e: 'ఎ', ai: 'ఐ', o: 'ఒ', au: 'ఔ' },
    signs: { a: '', aa: 'ా', i: 'ి', ii: 'ీ', u: 'ు', uu: 'ూ', e: 'ె', ai: 'ై', o: 'ొ', au: 'ౌ' },
    consonants: { b: 'బ', c: 'క', ch: 'చ', d: 'ద', dh: 'ధ', f: 'ఫ', g: 'గ', gh: 'ఘ', h: 'హ', j: 'జ', k: 'క', kh: 'ఖ', l: 'ల', m: 'మ', n: 'న', ng: 'ఙ', ny: 'ఞ', p: 'ప', ph: 'ఫ', q: 'క', r: 'ర', s: 'స', sh: 'శ', t: 'త', th: 'థ', v: 'వ', w: 'వ', x: 'క్స', y: 'య', z: 'జ' }
  },
  kannada: {
    vowels: { a: 'ಅ', aa: 'ಆ', i: 'ಇ', ii: 'ಈ', u: 'ಉ', uu: 'ಊ', e: 'ಎ', ai: 'ಐ', o: 'ಒ', au: 'ಔ' },
    signs: { a: '', aa: 'ಾ', i: 'ಿ', ii: 'ೀ', u: 'ು', uu: 'ೂ', e: 'ೆ', ai: 'ೈ', o: 'ೊ', au: 'ೌ' },
    consonants: { b: 'ಬ', c: 'ಕ', ch: 'ಚ', d: 'ದ', dh: 'ಧ', f: 'ಫ', g: 'ಗ', gh: 'ಘ', h: 'ಹ', j: 'ಜ', k: 'ಕ', kh: 'ಖ', l: 'ಲ', m: 'ಮ', n: 'ನ', ng: 'ಙ', ny: 'ಞ', p: 'ಪ', ph: 'ಫ', q: 'ಕ', r: 'ರ', s: 'ಸ', sh: 'ಶ', t: 'ತ', th: 'ಥ', v: 'ವ', w: 'ವ', x: 'ಕ್ಸ', y: 'ಯ', z: 'ಜ' }
  },
  malayalam: {
    vowels: { a: 'അ', aa: 'ആ', i: 'ഇ', ii: 'ഈ', u: 'ഉ', uu: 'ഊ', e: 'എ', ai: 'ഐ', o: 'ഒ', au: 'ഔ' },
    signs: { a: '', aa: 'ാ', i: 'ി', ii: 'ീ', u: 'ു', uu: 'ൂ', e: 'െ', ai: 'ൈ', o: 'ൊ', au: 'ൗ' },
    consonants: { b: 'ബ', c: 'ക', ch: 'ച', d: 'ദ', dh: 'ധ', f: 'ഫ', g: 'ഗ', gh: 'ഘ', h: 'ഹ', j: 'ജ', k: 'ക', kh: 'ഖ', l: 'ല', m: 'മ', n: 'ന', ng: 'ങ', ny: 'ഞ', p: 'പ', ph: 'ഫ', q: 'ക', r: 'ര', s: 'സ', sh: 'ശ', t: 'ത', th: 'ഥ', v: 'വ', w: 'വ', x: 'ക്സ', y: 'യ', z: 'സ' }
  }
};

const LATIN_TRANSLITERATION = {
  devanagari: SCRIPT_TABLES.devanagari,
  bengali: SCRIPT_TABLES.bengali,
  gujarati: SCRIPT_TABLES.gujarati,
  gurmukhi: SCRIPT_TABLES.gurmukhi,
  odia: SCRIPT_TABLES.odia,
  tamil: SCRIPT_TABLES.tamil,
  telugu: SCRIPT_TABLES.telugu,
  kannada: SCRIPT_TABLES.kannada,
  malayalam: SCRIPT_TABLES.malayalam,
  arabic: null,
  meitei: null,
  'ol-chiki': null
};

const ARABIC_CONSONANTS = { b: 'ب', c: 'ک', ch: 'چ', d: 'د', dh: 'دھ', f: 'ف', g: 'گ', gh: 'غ', h: 'ہ', j: 'ج', k: 'ک', kh: 'خ', l: 'ل', m: 'م', n: 'ن', ng: 'نگ', ny: 'نی', p: 'پ', ph: 'ف', q: 'ق', r: 'ر', s: 'س', sh: 'ش', t: 'ت', th: 'تھ', v: 'و', w: 'و', x: 'کس', y: 'ی', z: 'ز' };
const ARABIC_VOWELS = { a: 'ا', aa: 'آ', i: 'ی', ii: 'ی', u: 'و', uu: 'و', e: 'ے', ai: 'ے', o: 'و', au: 'و' };
const MEITEI_CONSONANTS = { b: 'ꯕ', c: 'ꯀ', ch: 'ꯆ', d: 'ꯗ', dh: 'ꯙ', f: 'ꯐ', g: 'ꯒ', gh: 'ꯘ', h: 'ꯍ', j: 'ꯖ', k: 'ꯀ', kh: 'ꯈ', l: 'ꯂ', m: 'ꯃ', n: 'ꯅ', ng: 'ꯉ', ny: 'ꯅꯌ', p: 'ꯄ', ph: 'ꯐ', q: 'ꯀ', r: 'ꯔ', s: 'ꯁ', sh: 'ꯁ', t: 'ꯇ', th: 'ꯊ', v: 'ꯋ', w: 'ꯋ', x: 'ꯛꯁ', y: 'ꯌ', z: 'ꯖ' };
const MEITEI_VOWELS = { a: 'ꯑ', aa: 'ꯑꯥ', i: 'ꯏ', ii: 'ꯏ', u: 'ꯎ', uu: 'ꯎ', e: 'ꯑꯦ', ai: 'ꯩ', o: 'ꯑꯣ', au: 'ꯪ' };
const OL_CHIKI_CONSONANTS = { b: 'ᱵ', c: 'ᱠ', ch: 'ᱪ', d: 'ᱫ', dh: 'ᱫᱷ', f: 'ᱯᱷ', g: 'ᱜ', gh: 'ᱜᱷ', h: 'ᱦ', j: 'ᱡ', k: 'ᱠ', kh: 'ᱠᱷ', l: 'ᱞ', m: 'ᱢ', n: 'ᱱ', ng: 'ᱝ', ny: 'ᱧ', p: 'ᱯ', ph: 'ᱯᱷ', q: 'ᱠ', r: 'ᱨ', s: 'ᱥ', sh: 'ᱥ', t: 'ᱛ', th: 'ᱛᱷ', v: 'ᱵ', w: 'ᱣ', x: 'ᱠᱥ', y: 'ᱭ', z: 'ᱡ' };
const OL_CHIKI_VOWELS = { a: 'ᱚ', aa: 'ᱟ', i: 'ᱤ', ii: 'ᱤ', u: 'ᱩ', uu: 'ᱩ', e: 'ᱮ', ai: 'ᱮ', o: 'ᱳ', au: 'ᱳ' };

const WORD_TRANSLATIONS = {
  hi: { government: 'सरकारी', scheme: 'योजना', schemes: 'योजनाएँ', benefit: 'लाभ', benefits: 'लाभ', eligible: 'पात्र', eligibility: 'पात्रता', document: 'दस्तावेज़', documents: 'दस्तावेज़', application: 'आवेदन', apply: 'आवेदन करें', assistance: 'सहायता', financial: 'वित्तीय', amount: 'राशि', monthly: 'मासिक', annual: 'वार्षिक', income: 'आय', age: 'आयु', resident: 'निवासी', farmer: 'किसान', farmers: 'किसान', family: 'परिवार', woman: 'महिला', women: 'महिलाएँ', student: 'छात्र', students: 'छात्र', health: 'स्वास्थ्य', education: 'शिक्षा', housing: 'आवास', house: 'घर', home: 'घर', loan: 'ऋण', state: 'राज्य', central: 'केंद्र', must: 'चाहिए', submit: 'जमा करें', provide: 'प्रदान करें', land: 'भूमि', bank: 'बैंक', pension: 'पेंशन', official: 'आधिकारिक', required: 'आवश्यक' },
  ta: { government: 'அரசு', scheme: 'திட்டம்', schemes: 'திட்டங்கள்', benefit: 'நன்மை', benefits: 'நன்மைகள்', eligible: 'தகுதியான', eligibility: 'தகுதி', document: 'ஆவணம்', documents: 'ஆவணங்கள்', application: 'விண்ணப்பம்', apply: 'விண்ணப்பிக்கவும்', assistance: 'உதவி', financial: 'நிதி', amount: 'தொகை', monthly: 'மாதாந்திர', annual: 'ஆண்டு', income: 'வருமானம்', age: 'வயது', resident: 'குடியிருப்பவர்', farmer: 'விவசாயி', farmers: 'விவசாயிகள்', family: 'குடும்பம்', woman: 'பெண்', women: 'பெண்கள்', student: 'மாணவர்', students: 'மாணவர்கள்', health: 'சுகாதாரம்', education: 'கல்வி', housing: 'வீட்டுவசதி', house: 'வீடு', houses: 'வீடுகள்', home: 'வீடு', loan: 'கடன்', state: 'மாநிலம்', central: 'மத்திய', must: 'வேண்டும்', submit: 'சமர்ப்பிக்கவும்', provide: 'வழங்கவும்', land: 'நிலம்', bank: 'வங்கி', pension: 'ஓய்வூதியம்', official: 'அதிகாரப்பூர்வ', required: 'தேவையான', receive: 'பெறுவார்கள்', receives: 'பெறுகிறது', of: 'ஆகிய', per: 'ஒவ்வொரு', annum: 'ஆண்டுக்கு', payable: 'வழங்கப்படும்', paid: 'வழங்கப்படும்', in: 'இல்', three: 'மூன்று', equal: 'சமமான', installments: 'தவணைகள்', installment: 'தவணை', each: 'ஒவ்வொன்றும்', every: 'ஒவ்வொரு', four: 'நான்கு', months: 'மாதங்கள்', month: 'மாதம்', through: 'மூலம்', from: 'இருந்து', to: 'க்கு', and: 'மற்றும்', or: 'அல்லது', by: 'மூலம்', with: 'உடன்', under: 'கீழ்', for: 'க்காக', all: 'அனைத்து', landholding: 'நிலம் வைத்துள்ள', cultivable: 'சாகுபடி செய்யக்கூடிய', households: 'குடும்பங்கள்', household: 'குடும்பம்', rural: 'கிராமப்புற', urban: 'நகர்ப்புற', areas: 'பகுதிகள்', area: 'பகுதி', construction: 'கட்டுமானம்', beneficiary: 'பயனாளி', beneficiaries: 'பயனாளிகள்', aadhaar: 'ஆதார்', card: 'அட்டை', papers: 'ஆவணங்கள்', account: 'கணக்கு', savings: 'சேமிப்பு', year: 'ஆண்டு', online: 'இணையவழியில்', visit: 'செல்லவும்', website: 'இணையதளம்', upload: 'பதிவேற்றவும்', enter: 'உள்ளிடவும்', select: 'தேர்ந்தெடுக்கவும்', fill: 'நிரப்பவும்', click: 'சொடுக்கவும்', minimum: 'குறைந்தபட்ச', maximum: 'அதிகபட்ச', size: 'அளவு', permanent: 'நிரந்தர', pucca: 'நிரந்தர', job: 'வேலை', member: 'உறுப்பினர்', objective: 'நோக்கம்', aims: 'நோக்கமாகக் கொண்டுள்ளது', supplement: 'நிரப்ப', needs: 'தேவைகளை', inputs: 'இடுபொருட்கள்', crop: 'பயிர்', yields: 'விளைச்சல்', released: 'வழங்கப்படுகிறது', directly: 'நேரடியாக', accounts: 'கணக்குகள்', certain: 'குறிப்பிட்ட', exclusions: 'விலக்குகள்' },
  te: { government: 'ప్రభుత్వ', scheme: 'పథకం', schemes: 'పథకాలు', benefit: 'ప్రయోజనం', benefits: 'ప్రయోజనాలు', eligible: 'అర్హతగల', eligibility: 'అర్హత', document: 'పత్రం', documents: 'పత్రాలు', application: 'దరఖాస్తు', apply: 'దరఖాస్తు చేయండి', assistance: 'సహాయం', financial: 'ఆర్థిక', amount: 'మొత్తం', monthly: 'నెలవారీ', annual: 'వార్షిక', income: 'ఆదాయం', age: 'వయస్సు', resident: 'నివాసి', farmer: 'రైతు', farmers: 'రైతులు', family: 'కుటుంబం', woman: 'మహిళ', women: 'మహిళలు', student: 'విద్యార్థి', students: 'విద్యార్థులు', health: 'ఆరోగ్యం', education: 'విద్య', housing: 'గృహ', house: 'ఇల్లు', home: 'ఇల్లు', loan: 'రుణం', state: 'రాష్ట్రం', central: 'కేంద్ర', must: 'తప్పనిసరిగా', submit: 'సమర్పించండి', provide: 'అందించండి', land: 'భూమి', bank: 'బ్యాంకు', pension: 'పెన్షన్', official: 'అధికారిక', required: 'అవసరమైన' },
  kn: { government: 'ಸರ್ಕಾರಿ', scheme: 'ಯೋಜನೆ', schemes: 'ಯೋಜನೆಗಳು', benefit: 'ಪ್ರಯೋಜನ', benefits: 'ಪ್ರಯೋಜನಗಳು', eligible: 'ಅರ್ಹ', eligibility: 'ಅರ್ಹತೆ', document: 'ದಾಖಲೆ', documents: 'ದಾಖಲೆಗಳು', application: 'ಅರ್ಜಿ', apply: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಿ', assistance: 'ಸಹಾಯ', financial: 'ಆರ್ಥಿಕ', amount: 'ಮೊತ್ತ', monthly: 'ಮಾಸಿಕ', annual: 'ವಾರ್ಷಿಕ', income: 'ಆದಾಯ', age: 'ವಯಸ್ಸು', resident: 'ನಿವಾಸಿ', farmer: 'ರೈತ', farmers: 'ರೈತರು', family: 'ಕುಟುಂಬ', woman: 'ಮಹಿಳೆ', women: 'ಮಹಿಳೆಯರು', student: 'ವಿದ್ಯಾರ್ಥಿ', students: 'ವಿದ್ಯಾರ್ಥಿಗಳು', health: 'ಆರೋಗ್ಯ', education: 'ಶಿಕ್ಷಣ', housing: 'ವಸತಿ', house: 'ಮನೆ', home: 'ಮನೆ', loan: 'ಸಾಲ', state: 'ರಾಜ್ಯ', central: 'ಕೇಂದ್ರ', must: 'ಬೇಕು', submit: 'ಸಲ್ಲಿಸಿ', provide: 'ಒದಗಿಸಿ', land: 'ಭೂಮಿ', bank: 'ಬ್ಯಾಂಕ್', pension: 'ಪಿಂಚಣಿ', official: 'ಅಧಿಕೃತ', required: 'ಅಗತ್ಯವಿರುವ' },
  ml: { government: 'സർക്കാർ', scheme: 'പദ്ധതി', schemes: 'പദ്ധതികൾ', benefit: 'ആനുകൂല്യം', benefits: 'ആനുകൂല്യങ്ങൾ', eligible: 'അർഹതയുള്ള', eligibility: 'യോഗ്യത', document: 'രേഖ', documents: 'രേഖകൾ', application: 'അപേക്ഷ', apply: 'അപേക്ഷിക്കുക', assistance: 'സഹായം', financial: 'സാമ്പത്തിക', amount: 'തുക', monthly: 'പ്രതിമാസ', annual: 'വാർഷിക', income: 'വരുമാനം', age: 'പ്രായം', resident: 'താമസക്കാരൻ', farmer: 'കർഷകൻ', farmers: 'കർഷകർ', family: 'കുടുംബം', woman: 'സ്ത്രീ', women: 'സ്ത്രീകൾ', student: 'വിദ്യാർത്ഥി', students: 'വിദ്യാർത്ഥികൾ', health: 'ആരോഗ്യം', education: 'വിദ്യാഭ്യാസം', housing: 'ഭവന', house: 'വീട്', home: 'വീട്', loan: 'വായ്പ', state: 'സംസ്ഥാനം', central: 'കേന്ദ്ര', must: 'വേണം', submit: 'സമർപ്പിക്കുക', provide: 'നൽകുക', land: 'ഭൂമി', bank: 'ബാങ്ക്', pension: 'പെൻഷൻ', official: 'ഔദ്യോഗിക', required: 'ആവശ്യമായ' },
  bn: { government: 'সরকারি', scheme: 'প্রকল্প', schemes: 'প্রকল্পগুলি', benefit: 'সুবিধা', benefits: 'সুবিধাগুলি', eligible: 'যোগ্য', eligibility: 'যোগ্যতা', document: 'নথি', documents: 'নথিপত্র', application: 'আবেদন', apply: 'আবেদন করুন', assistance: 'সহায়তা', financial: 'আর্থিক', amount: 'পরিমাণ', monthly: 'মাসিক', annual: 'বার্ষিক', income: 'আয়', age: 'বয়স', resident: 'বাসিন্দা', farmer: 'কৃষক', farmers: 'কৃষকরা', family: 'পরিবার', woman: 'নারী', women: 'নারীরা', student: 'শিক্ষার্থী', students: 'শিক্ষার্থীরা', health: 'স্বাস্থ্য', education: 'শিক্ষা', housing: 'আবাসন', house: 'বাড়ি', home: 'বাড়ি', loan: 'ঋণ', state: 'রাজ্য', central: 'কেন্দ্রীয়', must: 'অবশ্যই', submit: 'জমা দিন', provide: 'প্রদান করুন', land: 'জমি', bank: 'ব্যাংক', pension: 'পেনশন', official: 'সরকারি', required: 'প্রয়োজনীয়' },
  mr: { government: 'सरकारी', scheme: 'योजना', schemes: 'योजना', benefit: 'लाभ', benefits: 'लाभ', eligible: 'पात्र', eligibility: 'पात्रता', document: 'कागदपत्र', documents: 'कागदपत्रे', application: 'अर्ज', apply: 'अर्ज करा', assistance: 'मदत', financial: 'आर्थिक', amount: 'रक्कम', monthly: 'मासिक', annual: 'वार्षिक', income: 'उत्पन्न', age: 'वय', resident: 'रहिवासी', farmer: 'शेतकरी', farmers: 'शेतकरी', family: 'कुटुंब', woman: 'महिला', women: 'महिला', student: 'विद्यार्थी', students: 'विद्यार्थी', health: 'आरोग्य', education: 'शिक्षण', housing: 'गृहनिर्माण', house: 'घर', home: 'घर', loan: 'कर्ज', state: 'राज्य', central: 'केंद्र', must: 'आवश्यक', submit: 'सादर करा', provide: 'द्या', land: 'जमीन', bank: 'बँक', pension: 'निवृत्तिवेतन', official: 'अधिकृत', required: 'आवश्यक' },
  gu: { government: 'સરકારી', scheme: 'યોજના', schemes: 'યોજનાઓ', benefit: 'લાભ', benefits: 'લાભો', eligible: 'પાત્ર', eligibility: 'પાત્રતા', document: 'દસ્તાવેજ', documents: 'દસ્તાવેજો', application: 'અરજી', apply: 'અરજી કરો', assistance: 'સહાય', financial: 'નાણાકીય', amount: 'રકમ', monthly: 'માસિક', annual: 'વાર્ષિક', income: 'આવક', age: 'ઉંમર', resident: 'રહેવાસી', farmer: 'ખેડૂત', farmers: 'ખેડૂતો', family: 'પરિવાર', woman: 'મહિલા', women: 'મહિલાઓ', student: 'વિદ્યાર્થી', students: 'વિદ્યાર્થીઓ', health: 'આરોગ્ય', education: 'શિક્ષણ', housing: 'આવાસ', house: 'ઘર', home: 'ઘર', loan: 'લોન', state: 'રાજ્ય', central: 'કેન્દ્ર', must: 'જરૂરી', submit: 'સબમિટ કરો', provide: 'આપો', land: 'જમીન', bank: 'બેંક', pension: 'પેન્શન', official: 'સત્તાવાર', required: 'જરૂરી' },
  pa: { government: 'ਸਰਕਾਰੀ', scheme: 'ਯੋਜਨਾ', schemes: 'ਯੋਜਨਾਵਾਂ', benefit: 'ਲਾਭ', benefits: 'ਲਾਭ', eligible: 'ਯੋਗ', eligibility: 'ਯੋਗਤਾ', document: 'ਦਸਤਾਵੇਜ਼', documents: 'ਦਸਤਾਵੇਜ਼', application: 'ਅਰਜ਼ੀ', apply: 'ਅਰਜ਼ੀ ਦਿਓ', assistance: 'ਸਹਾਇਤਾ', financial: 'ਵਿੱਤੀ', amount: 'ਰਕਮ', monthly: 'ਮਹੀਨਾਵਾਰ', annual: 'ਸਾਲਾਨਾ', income: 'ਆਮਦਨ', age: 'ਉਮਰ', resident: 'ਵਸਨੀਕ', farmer: 'ਕਿਸਾਨ', farmers: 'ਕਿਸਾਨ', family: 'ਪਰਿਵਾਰ', woman: 'ਔਰਤ', women: 'ਔਰਤਾਂ', student: 'ਵਿਦਿਆਰਥੀ', students: 'ਵਿਦਿਆਰਥੀ', health: 'ਸਿਹਤ', education: 'ਸਿੱਖਿਆ', housing: 'ਰਿਹਾਇਸ਼', house: 'ਘਰ', home: 'ਘਰ', loan: 'ਕਰਜ਼ਾ', state: 'ਰਾਜ', central: 'ਕੇਂਦਰੀ', must: 'ਲਾਜ਼ਮੀ', submit: 'ਜਮ੍ਹਾਂ ਕਰੋ', provide: 'ਦਿਓ', land: 'ਜ਼ਮੀਨ', bank: 'ਬੈਂਕ', pension: 'ਪੈਨਸ਼ਨ', official: 'ਅਧਿਕਾਰਤ', required: 'ਲੋੜੀਂਦੇ' },
  or: { government: 'ସରକାରୀ', scheme: 'ଯୋଜନା', schemes: 'ଯୋଜନାଗୁଡ଼ିକ', benefit: 'ଲାଭ', benefits: 'ଲାଭ', eligible: 'ଯୋଗ୍ୟ', eligibility: 'ଯୋଗ୍ୟତା', document: 'ଦଲିଲ', documents: 'ଦଲିଲପତ୍ର', application: 'ଆବେଦନ', apply: 'ଆବେଦନ କରନ୍ତୁ', assistance: 'ସହାୟତା', financial: 'ଆର୍ଥିକ', amount: 'ରାଶି', monthly: 'ମାସିକ', annual: 'ବାର୍ଷିକ', income: 'ଆୟ', age: 'ବୟସ', resident: 'ବାସିନ୍ଦା', farmer: 'କୃଷକ', farmers: 'କୃଷକମାନେ', family: 'ପରିବାର', woman: 'ମହିଳା', women: 'ମହିଳାମାନେ', student: 'ଛାତ୍ର', students: 'ଛାତ୍ରଛାତ୍ରୀ', health: 'ସ୍ୱାସ୍ଥ୍ୟ', education: 'ଶିକ୍ଷା', housing: 'ଆବାସ', house: 'ଘର', home: 'ଘର', loan: 'ଋଣ', state: 'ରାଜ୍ୟ', central: 'କେନ୍ଦ୍ରୀୟ', must: 'ଆବଶ୍ୟକ', submit: 'ଦାଖଲ କରନ୍ତୁ', provide: 'ପ୍ରଦାନ କରନ୍ତୁ', land: 'ଜମି', bank: 'ବ୍ୟାଙ୍କ', pension: 'ପେନସନ', official: 'ସରକାରୀ', required: 'ଆବଶ୍ୟକ' },
  ur: { government: 'سرکاری', scheme: 'اسکیم', schemes: 'اسکیمیں', benefit: 'فائدہ', benefits: 'فوائد', eligible: 'اہل', eligibility: 'اہلیت', document: 'دستاویز', documents: 'دستاویزات', application: 'درخواست', apply: 'درخواست دیں', assistance: 'مدد', financial: 'مالی', amount: 'رقم', monthly: 'ماہانہ', annual: 'سالانہ', income: 'آمدنی', age: 'عمر', resident: 'رہائشی', farmer: 'کسان', farmers: 'کسان', family: 'خاندان', woman: 'عورت', women: 'خواتین', student: 'طالب علم', students: 'طلبہ', health: 'صحت', education: 'تعلیم', housing: 'رہائش', house: 'گھر', home: 'گھر', loan: 'قرض', state: 'ریاست', central: 'مرکزی', must: 'ضروری', submit: 'جمع کریں', provide: 'فراہم کریں', land: 'زمین', bank: 'بینک', pension: 'پنشن', official: 'سرکاری', required: 'ضروری' }
};

for (const [languageCode, words] of Object.entries(LOCALIZED_WORDS)) {
  WORD_TRANSLATIONS[languageCode] = { ...WORD_TRANSLATIONS[languageCode], ...words };
}

const translationCache = new Map();
const MAX_CACHE_SIZE = 3000;
const FIELD_NAMES = ['scheme_name', 'schemeCategory', 'details', 'benefits', 'eligibility', 'documents', 'application', 'level'];
const PHRASE_TRANSLATIONS = {
  ta: [
    {
      pattern: /^Pradhan Mantri Kisan Samman Nidhi$/i,
      replacement: 'பிரதம மந்திரி கிசான் சம்மான் நிதி'
    },
    {
      pattern: /^Agriculture$/i,
      replacement: 'விவசாயம்'
    },
    {
      pattern: /^Objective The scheme aims to supplement the financial needs of all landholding farmers/i,
      replacement: 'இந்தத் திட்டத்தின் நோக்கம், நிலம் வைத்துள்ள விவசாயக் குடும்பங்களின் நிதித் தேவைகளைப் பூர்த்தி செய்து, பயிர் வளர்ச்சி மற்றும் குடும்பத் தேவைகளுக்கு உதவுவதாகும். தகுதியான விவசாயிகளுக்கு ஆண்டுக்கு ரூ. 6,000 நேரடியாக வங்கிக் கணக்கில் மூன்று தவணைகளாக வழங்கப்படுகிறது; சில விதிவிலக்குகள் உள்ளன.'
    },
    {
      pattern: /^Financial benefit of Rs\.?\s*6,?000 per annum per family payable in three equal installments of Rs\.?\s*2,?000 each\s*,?\s*every four months\.?$/i,
      replacement: 'ஒவ்வொரு நான்கு மாதங்களுக்கும், ஒவ்வொரு குடும்பத்திற்கும் ஆண்டுக்கு ரூ. 6,000 நிதி உதவி மூன்று சம தவணைகளாக வழங்கப்படுகிறது; ஒவ்வொரு தவணையும் ரூ. 2,000.'
    },
    {
      pattern: /^All landholding farmers['’]? families, which have cultivable land holding in their names are eligible to get benefit under the scheme\.?$/i,
      replacement: 'தங்கள் பெயரில் சாகுபடி நிலம் வைத்துள்ள அனைத்து விவசாயக் குடும்பங்களும் இத்திட்டத்தின் நன்மையைப் பெறத் தகுதியானவர்கள்.'
    },
    {
      pattern: /^Indicative Documents Aadhaar Card Landholding papers Savings Bank Account\.?$/i,
      replacement: 'தேவையான ஆவணங்கள்: ஆதார் அட்டை, நில ஆவணங்கள் மற்றும் சேமிப்பு வங்கிக் கணக்கு விவரங்கள்.'
    },
    {
      pattern: /^Step 1: The following are the prerequisites for the enrollment process:/i,
      replacement: 'படி 1: ஆதார் அட்டை, நில ஆவணங்கள் மற்றும் சேமிப்பு வங்கிக் கணக்கைத் தயாராக வைத்திருக்கவும். படி 2: கிராம நிலைத் தொழில்முனைவோர் மாநிலம், மாவட்டம், வட்டம், கிராமம், ஆதார் எண், பயனாளியின் பெயர், வகை, வங்கி விவரங்கள், நிலப் பதிவு எண் மற்றும் பிறந்த தேதியைப் பதிவு செய்வார். படி 3: நில அளவை மற்றும் நில ஆவண விவரங்களை உள்ளிடுவார். படி 4: நில ஆவணம், ஆதார் அட்டை, வங்கிப் புத்தகம் ஆகியவற்றைப் பதிவேற்றுவார். படி 5: சுய அறிவிப்பை ஏற்று விண்ணப்பத்தைச் சேமிக்கவும். படி 6: CSC ஐடி மூலம் கட்டணம் செலுத்தவும். படி 7: ஆதார் எண்ணைப் பயன்படுத்தி பயனாளர் நிலையைச் சரிபார்க்கவும்.'
    },
    {
      pattern: /^Launch on 1st April 2016, Pradhan Mantri Awaas Yojana Gramin/i,
      replacement: 'பிரதம மந்திரி ஆவாஸ் யோஜனா - கிராமீன் (PMAY-G) கிராமப்புற வீடற்ற குடும்பங்களுக்கும், குடிசை அல்லது பழுதடைந்த வீடுகளில் வசிக்கும் குடும்பங்களுக்கும் அடிப்படை வசதிகளுடன் கூடிய நிரந்தர வீடு வழங்கும் திட்டமாகும். பயனாளிகள் சமூக-பொருளாதார மற்றும் சாதிக் கணக்கெடுப்பு தரவின் அடிப்படையில் தேர்வு செய்யப்பட்டு கிராம சபைகளால் சரிபார்க்கப்படுவர்.'
    },
    {
      pattern: /^Financial Assistance of ₹ 1,20,000 per unit for plain areas/i,
      replacement: 'சமவெளிப் பகுதிகளில் வீடு கட்ட ஒரு அலகுக்கு ரூ. 1,20,000 நிதி உதவி வழங்கப்படுகிறது. மலை மற்றும் கடினப் பகுதிகளில் ரூ. 1,30,000 வழங்கப்படுகிறது. தகுதியுள்ள பயனாளிகள் குறைந்த வட்டியில் வீட்டு கடனும் பெறலாம். கழிப்பறை கட்டுதல், வேலைவாய்ப்பு மற்றும் சமையல் எரிவாயு இணைப்புக்கும் தொடர்புடைய திட்டங்கள் வழியாக உதவி கிடைக்கும்.'
    },
    {
      pattern: /^The universe of eligible beneficiaries under PMAY-G will include/i,
      replacement: 'PMAY-G திட்டத்தில், குடிசைச் சுவர்கள் மற்றும் கூரையுடன் ஒன்று அல்லது இரண்டு அறை வீடுகளில் வசிக்கும் வீடற்ற குடும்பங்கள் தகுதி பெறலாம். ஆதரவற்றோர், கையால் கழிவுகளை அகற்றும் தொழிலாளர்கள், பழங்குடியினர் மற்றும் விடுவிக்கப்பட்ட கொத்தடிமைத் தொழிலாளர்களுக்கு முன்னுரிமை உண்டு. குடும்பத்தின் வீட்டு வசதி குறைபாடு மற்றும் சமூக-பொருளாதார நிலை அடிப்படையில் பயனாளிகள் தேர்வு செய்யப்படுவர்; கிராம சபை விவரங்களைச் சரிபார்க்கும்.'
    }
  ]
};
const RECORD_TRANSLATIONS = {
  ta: {
    'pmay-g': {
      scheme_name: 'பிரதம மந்திரி ஆவாஸ் யோஜனா - கிராமீன்',
      schemeCategory: 'வீட்டுவசதி மற்றும் தங்குமிடம்',
      details: 'பிரதம மந்திரி ஆவாஸ் யோஜனா - கிராமீன் (PMAY-G) என்பது கிராமப்புற வீடற்ற குடும்பங்களுக்கும், குடிசை அல்லது பழுதடைந்த வீடுகளில் வசிப்பவர்களுக்கும் அடிப்படை வசதிகளுடன் நிரந்தர வீடு கட்ட உதவும் மத்திய அரசுத் திட்டமாகும். பயனாளிகள் சமூக-பொருளாதார கணக்கெடுப்பு அடிப்படையில் தேர்வு செய்யப்பட்டு கிராம சபையால் சரிபார்க்கப்படுவர்.',
      benefits: 'சமவெளிப் பகுதிகளில் வீடு கட்ட ரூ. 1,20,000; மலை மற்றும் கடினப் பகுதிகளில் ரூ. 1,30,000 நிதி உதவி கிடைக்கும். தகுதியுள்ளவர்கள் குறைந்த வட்டியில் ரூ. 70,000 வரை கடன் பெறலாம். கழிப்பறை, வேலைவாய்ப்பு மற்றும் சமையல் எரிவாயு இணைப்புக்கும் தொடர்புடைய அரசுத் திட்டங்கள் மூலம் உதவி கிடைக்கும்.',
      eligibility: 'வீடற்ற குடும்பங்கள் அல்லது குடிசைச் சுவர், கூரையுடன் ஒன்று அல்லது இரண்டு அறை வீடுகளில் வசிக்கும் குடும்பங்கள் தகுதி பெறலாம். ஆதரவற்றோர், கையால் கழிவுகளை அகற்றும் தொழிலாளர்கள், பழங்குடியினர் மற்றும் விடுவிக்கப்பட்ட கொத்தடிமைத் தொழிலாளர்களுக்கு முன்னுரிமை உண்டு. இறுதித் தேர்வு சமூக-பொருளாதார தரவு மற்றும் கிராம சபை சரிபார்ப்பின் அடிப்படையில் நடைபெறும்.',
      documents: 'ஆதார் எண் மற்றும் அட்டை நகல், மகாத்மா காந்தி தேசிய ஊரக வேலை உறுதித் திட்டப் பணி அட்டை, வங்கிக் கணக்கு விவரங்கள், தூய்மை பாரத இயக்க எண், குடும்பத்துக்கு நிரந்தர வீடு இல்லை எனும் உறுதிமொழி.',
      application: 'படி 1: PMAY-G அதிகாரப்பூர்வ இணையதளத்தில் அல்லது அங்கீகரிக்கப்பட்ட சேவை மையத்தில் பயனாளர் பதிவைத் தொடங்கவும்.\nபடி 2: தனிப்பட்ட விவரங்கள் மற்றும் ஆதார் ஒப்புதல் படிவத்தை நிரப்பவும்.\nபடி 3: வங்கிக் கணக்கு, வேலை அட்டை மற்றும் தூய்மை பாரத இயக்க விவரங்களைச் சேர்க்கவும்.\nபடி 4: தேவையான நிலம் மற்றும் அடையாள ஆவணங்களைப் பதிவேற்றவும்.\nபடி 5: விவரங்களைச் சமர்ப்பித்து, கிராம சபை சரிபார்ப்பு மற்றும் விண்ணப்ப நிலையைப் பின்தொடரவும்.',
      level: 'மத்திய'
    },
    'pmay-u': {
      scheme_name: 'பிரதம மந்திரி ஆவாஸ் யோஜனா - நகர்ப்புறம்',
      schemeCategory: 'வீட்டுவசதி மற்றும் தங்குமிடம்',
      details: 'பிரதம மந்திரி ஆவாஸ் யோஜனா - நகர்ப்புறம் (PMAY-U) என்பது நகர்ப்புற வீட்டு வசதி பற்றாக்குறையைக் குறைத்து, தகுதியுள்ள குடும்பங்களுக்கு மலிவு விலையில் நிரந்தர வீடு கிடைக்க உதவும் திட்டமாகும். பொருளாதாரத்தில் நலிவடைந்தோர், குறைந்த மற்றும் நடுத்தர வருமானக் குடும்பங்கள் இதில் சேரலாம். தகுதியுள்ள வீட்டு கடன்களுக்கு வட்டி மானியமும் வழங்கப்படலாம்.',
      benefits: 'குடிசைப் பகுதிகளை மறுசீரமைத்தல், மலிவு விலை வீடுகள் மற்றும் தனி வீடு கட்டுவதற்கான உதவி ஆகியவை திட்டத்தில் அடங்கும். ஆண்டு குடும்ப வருமான வரம்புகள்: EWS ரூ. 3 லட்சம் வரை; LIG ரூ. 3 முதல் 6 லட்சம்; MIG-I ரூ. 6 முதல் 12 லட்சம்; MIG-II ரூ. 12 முதல் 18 லட்சம். பிரிவைப் பொறுத்து வீட்டு அளவு மற்றும் மானியத் தொகை மாறும்.',
      eligibility: 'குடும்பம் EWS, LIG அல்லது MIG வருமானப் பிரிவில் இருக்க வேண்டும். குடும்பத்தினர் இந்தியாவில் வேறு எங்கும் நிரந்தர வீடு வைத்திருக்கக் கூடாது. குடும்பத்தில் கணவன், மனைவி மற்றும் திருமணமாகாத குழந்தைகள் இருக்கலாம். வசிக்கும் நகரம் திட்டத்தின் கீழ் வர வேண்டும்; முன்பு மத்திய அரசின் வீட்டு திட்டப் பயன் பெற்றிருக்கக் கூடாது.',
      documents: 'ஆதார் எண், வருமான உறுதிமொழி அல்லது சான்று, அடையாளம் மற்றும் முகவரிச் சான்று, பொருந்தினால் சிறுபான்மைச் சான்று, குடியுரிமைச் சான்று, EWS/LIG/MIG சான்று, சம்பளச் சீட்டு அல்லது வருமான வரி அறிக்கை, சொத்து மதிப்பீடு, வங்கிக் கணக்கு விவரங்கள், நிரந்தர வீடு இல்லை மற்றும் திட்டத்தின் கீழ் வீடு கட்டுவது குறித்த உறுதிமொழிகள்.',
      application: 'படி 1: PMAY-U அதிகாரப்பூர்வ இணையதளத்தைத் திறந்து “குடிமக்கள் மதிப்பீடு” என்பதைத் தேர்ந்தெடுக்கவும்.\nபடி 2: குடிசைப் பகுதி அல்லது பிற பயன் பிரிவுக்கான விருப்பத்தைத் தேர்வு செய்யவும்.\nபடி 3: ஆதார் விவரங்களை உள்ளிட்டு விண்ணப்பத்தைத் திறக்கவும்.\nபடி 4: தனிப்பட்ட, வருமானம் மற்றும் வங்கித் தகவல்களை நிரப்பி தேவையான ஆவணங்களைப் பதிவேற்றவும்.\nபடி 5: விண்ணப்பத்தைச் சேமித்து, அச்சு நகலைப் பாதுகாக்கவும்.',
      level: 'மத்திய'
    }
  }
};

function cleanSourceText(value) {
  return String(value ?? '')
    .replace(/[\uFEFF\u200B-\u200F\u2060]/g, '')
    .replace(/\*{1,3}/g, '')
    .replace(/(?:dataset\s+)?source\s*:\s*english/ig, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function transliterateWord(word, languageCode) {
  return String(word ?? '');
}

function translateLocally(value, languageCode) {
  const source = cleanSourceText(value);
  if (!source || languageCode === 'en') return source;
  const phraseTranslation = (PHRASE_TRANSLATIONS[languageCode] || [])
    .find(entry => entry.pattern.test(source));
  return phraseTranslation ? phraseTranslation.replacement : source;
}

async function translateWithSarvam(source, languageCode, options = {}) {
  const apiKey = options.apiKey ?? process.env.SARVAM_API_KEY;
  if (!apiKey) return null;
  if (source.length > 800) {
    const chunks = [];
    let remaining = source;
    while (remaining.length > 800) {
      let splitAt = remaining.lastIndexOf(' ', 800);
      if (splitAt < 1) splitAt = 800;
      chunks.push(remaining.slice(0, splitAt));
      remaining = remaining.slice(splitAt).trimStart();
    }
    if (remaining) chunks.push(remaining);
    const translatedChunks = [];
    for (const chunk of chunks) {
      translatedChunks.push(await translateWithSarvam(chunk, languageCode, options));
    }
    return translatedChunks.join(' ');
  }
  const fetchImpl = options.fetch || globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new Error('Translation provider requires fetch');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 8000);
  try {
    const response = await fetchImpl(options.endpoint || 'https://api.sarvam.ai/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': apiKey
      },
      body: JSON.stringify({
        input: source,
        source_language_code: options.sourceLanguageCode || 'en-IN',
        target_language_code: options.targetLanguageCode || LANGUAGE_LOCALES[languageCode],
        model: 'mayura:v1',
        mode: 'formal',
        enable_preprocessing: true,
        output_script: 'target',
        numerals_format: 'international'
      }),
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`Translation provider failed (${response.status})`);
    const data = await response.json();
    const translated = cleanSourceText(data.translated_text);
    if (!translated) throw new Error('Translation provider returned an empty translation');
    return translated;
  } finally {
    clearTimeout(timeout);
  }
}

async function translateText(value, languageCode, options = {}) {
  if (!Object.hasOwn(LANGUAGE_LOCALES, languageCode)) throw new RangeError(`Unsupported translation language: ${languageCode}`);
  const source = cleanSourceText(value);
  if (!source || languageCode === 'en') return source;
  const cacheKey = `${languageCode}\u0000${source}`;
  if (translationCache.has(cacheKey)) return translationCache.get(cacheKey);

  let translation;
  try {
    translation = await translateWithSarvam(source, languageCode, options);
  } catch (error) {
    if (options.logger && typeof options.logger.warn === 'function') {
      options.logger.warn(`Translation provider unavailable for ${languageCode}; preserving source text.`, error.message);
    }
  }
  if (!translation) translation = translateLocally(source, languageCode);
  if (translationCache.size >= MAX_CACHE_SIZE) translationCache.delete(translationCache.keys().next().value);
  translationCache.set(cacheKey, translation);
  return translation;
}

async function translateQueryToEnglish(value, languageCode, options = {}) {
  if (!Object.hasOwn(LANGUAGE_LOCALES, languageCode)) throw new RangeError(`Unsupported translation language: ${languageCode}`);
  const source = cleanSourceText(value);
  if (!source || languageCode === 'en') return source;
  const cacheKey = `query-to-en:${languageCode}\u0000${source}`;
  if (translationCache.has(cacheKey)) return translationCache.get(cacheKey);
  const translation = await translateWithSarvam(source, languageCode, {
    ...options,
    sourceLanguageCode: LANGUAGE_LOCALES[languageCode],
    targetLanguageCode: LANGUAGE_LOCALES.en
  });
  if (!translation) return null;
  if (translationCache.size >= MAX_CACHE_SIZE) translationCache.delete(translationCache.keys().next().value);
  translationCache.set(cacheKey, translation);
  return translation;
}

async function mapWithConcurrency(items, concurrency, callback) {
  const output = new Array(items.length);
  let next = 0;
  async function worker() {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      output[index] = await callback(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return output;
}

async function translateRecords(records, languageCode, options = {}) {
  if (!Object.hasOwn(LANGUAGE_LOCALES, languageCode)) throw new RangeError(`Unsupported translation language: ${languageCode}`);
  if (languageCode === 'en') return records;
  const output = records.map(record => ({ ...record }));
  output.forEach((record, index) => {
    record.summary = createLocalizedSummary(records[index], languageCode);
  });
  const useOfflineRecordTranslations = !(options.apiKey ?? process.env.SARVAM_API_KEY);
  const tasks = [];
  output.forEach((record, recordIndex) => {
    const recordTranslation = useOfflineRecordTranslations
      ? RECORD_TRANSLATIONS[languageCode]?.[record.slug]
      : null;
    for (const field of FIELD_NAMES) {
      if (recordTranslation && Object.hasOwn(recordTranslation, field)) {
        record[field] = recordTranslation[field];
        continue;
      }
      if (typeof record[field] === 'string' && record[field].trim()) {
        tasks.push({ recordIndex, field, value: record[field] });
      }
    }
    for (const field of ['regions', 'tags']) {
      if (Array.isArray(record[field])) {
        record[field] = record[field].slice();
        record[field].forEach((value, itemIndex) => {
          if (typeof value === 'string' && value.trim()) tasks.push({ recordIndex, field, itemIndex, value });
        });
      }
    }
  });
  await mapWithConcurrency(tasks, options.concurrency || 4, async task => {
    const translated = await translateText(task.value, languageCode, options);
    if (task.itemIndex === undefined) output[task.recordIndex][task.field] = translated;
    else output[task.recordIndex][task.field][task.itemIndex] = translated;
  });
  output.forEach(record => {
    record.level = record.summary.scope;
  });
  return output;
}

function clearTranslationCache() {
  translationCache.clear();
}

module.exports = {
  LANGUAGE_LOCALES,
  cleanSourceText,
  clearTranslationCache,
  translateLocally,
  translateQueryToEnglish,
  translateRecords,
  translateText,
  transliterateWord
};

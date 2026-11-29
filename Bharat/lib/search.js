const { extractRegions, cleanText } = require('./dataset');
const { expandRegionalQuery } = require('./localization');

const FIELD_WEIGHTS = {
  scheme_name: 11,
  slug: 9,
  schemeCategory: 8,
  tags: 8,
  regions: 5,
  level: 2,
  benefits: 2,
  eligibility: 2,
  details: 1,
  application: 1,
  documents: 1
};

const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'am', 'an', 'and', 'any', 'are', 'as', 'at', 'be',
  'because', 'been', 'before', 'being', 'between', 'both', 'but', 'by', 'can', 'could',
  'did', 'do', 'does', 'doing', 'down', 'each', 'for', 'from', 'get', 'give', 'had',
  'has', 'have', 'help', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'me', 'more',
  'most', 'my', 'need', 'of', 'on', 'or', 'please', 'scheme', 'schemes', 'should',
  'tell', 'than', 'that', 'the', 'their', 'them', 'there', 'these', 'they', 'this',
  'to', 'under', 'up', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'who',
  'whom', 'why', 'will', 'with', 'would', 'you', 'your', 'benefit', 'benefits',
  'document', 'documents', 'eligible', 'eligibility', 'required', 'requirements',
  'assistance', 'support', 'yojana', 'yojna', 'yojanaa', 'thittam', 'pathakam',
  'mujhe', 'mera', 'mere', 'meri', 'ke', 'ki', 'ka', 'ko', 'liye', 'liya', 'mein', 'me',
  'se', 'par', 'aur', 'hai', 'kya', 'hai', 'bataye', 'bataiye', 'kare', 'chahiye',
  'मुझे', 'मेरा', 'और', 'के', 'की', 'को', 'है', 'क्या',
  'लिए', 'में', 'से', 'पर', 'एक', 'बताएं', 'बताइए', 'करें', 'चाहिए', 'योजना',
  'எனக்கு', 'என்ன', 'மற்றும்', 'க்கு', 'ஒரு', 'இன்', 'தேவை', 'உதவி',
  'కు', 'ఏమి', 'మరియు', 'ఒక', 'నాకు', 'కోసం', 'ನನಗೆ', 'ಮತ್ತು', 'ಒಂದು', 'ಗೆ',
  'কি', 'আমার', 'এবং', 'জন্য', 'একটি', 'મને', 'મારા', 'માટે', 'અને', 'છે',
  'ਲਈ', 'ਮੈਨੂੰ', 'ਅਤੇ', 'ਹੈ', 'ਕਿ', 'میں', 'اور', 'من', 'به', 'کے', 'کا',
  'کی', 'ہے', 'ایک', 'நன்மைகள்', 'நன்மை', 'లాభం', 'ప్రயోజనం', 'ಪ್ರಯೋಜನ',
  'ಲಾಭ', 'লাভ', 'সুবিধা', 'લાભ', 'ਮਦਦ', 'فائدہ', 'फायदा'
]);

const IDENTIFIER_STOP_WORDS = new Set([
  ...STOP_WORDS, 'apply', 'applying', 'application'
]);

const IDENTIFIER_ALIASES = new Map([
  ...['kisaan', 'கிசான்', 'కిసాన్', 'ಕಿಸಾನ್', 'കിസാൻ', 'কিষাণ', 'কিসান', 'કિસાન', 'ਕਿਸਾਨ', 'کسان', 'किसान', 'କିସାନ']
    .map(alias => [normalizeText(alias), 'kisan'])
]);

const TERM_GROUPS = [
  ['agriculture', 'farmer', 'farmers', 'farming', 'crop', 'किसान', 'किसानों', 'किसानों के लिए', 'खेती', 'விவசாயி', 'விவசாயம்', 'கிசான்', 'రైతు', 'వ్యవసాయం', 'కిసాన్', 'ರೈತ', 'ಕೃಷಿ', 'ಕಿಸಾನ್', 'കർഷകൻ', 'കൃഷി', 'കിസാൻ', 'কৃষক', 'কিষাণ', 'চাষ', 'ખેડૂત', 'ખેતી', 'કિસાન', 'ਕਿਸਾਨ', 'کسان', 'खेती', 'କିସାନ', 'କୃଷକ'],
  ['health', 'healthcare', 'hospital', 'medical', 'treatment', 'medicine', 'स्वास्थ्य', 'अस्पताल', 'इलाज', 'மருத்துவம்', 'மருத்துவமனை', 'ఆరోగ్యం', 'ఆసుపత్రి', 'ಆರೋಗ್ಯ', 'ಆಸ್ಪತ್ರೆ', 'ആരോഗ്യം', 'ആശുപത്രി', 'স্বাস্থ্য', 'হাসপাতাল', 'આરોગ્ય', 'ਸਿਹਤ', 'صحت', 'علاج'],
  ['education', 'student', 'school', 'college', 'scholarship', 'विद्यार्थी', 'छात्र', 'शिक्षा', 'படிப்பு', 'கல்வி', 'மாணவர்', 'విద్య', 'విద్యార్థి', 'ಶಿಕ್ಷಣ', 'ವಿದ್ಯಾರ್ಥಿ', 'വിദ്യാഭ്യാസം', 'വിദ്യാർത്ഥി', 'শিক্ষা', 'ছাত্র', 'શિક્ષણ', 'ਸਿੱਖਿਆ', 'تعلیم'],
  ['housing', 'house', 'home', 'shelter', 'आवास', 'घर', 'मकान', 'வீடு', 'வீட்டுவசதி', 'ఇల్లు', 'నివాసం', 'ಮನೆ', 'ವಸತಿ', 'വീട്', 'আবাসন', 'বাড়ি', 'ઘર', 'ਮਕਾਨ', 'گھر'],
  ['pension', 'senior citizen', 'old age', 'elderly', 'वृद्धावस्था', 'पेंशन', 'முதியோர்', 'ஓய்வூதியம்', 'పెన్షన్', 'వృద్ధులు', 'ಪಿಂಚಣಿ', 'വൃദ്ധ', 'পেনশন', 'વૃદ્ધ', 'ਪੈਨਸ਼ਨ', 'پنشن'],
  ['women', 'woman', 'girl', 'child', 'maternity', 'महिला', 'बेटी', 'बालिका', 'பெண்கள்', 'பெண்', 'குழந்தை', 'మహిళ', 'బాలిక', 'ಮಹಿಳೆ', 'ಮಗು', 'സ്ത്രീ', 'കുട്ടി', 'নারী', 'শিশু', 'મહિલા', 'ਔਰਤ', 'خواتین'],
  ['business', 'entrepreneur', 'loan', 'enterprise', 'व्यवसाय', 'ऋण', 'रोजगार', 'தொழில்', 'கடன்', 'వ్యాపారం', 'రుణం', 'ವ್ಯಾಪಾರ', 'ಸಾಲ', 'സംരംഭം', 'ঋণ', 'વ્યવસાય', 'ਕਾਰੋਬਾਰ', 'قرض'],
  ['employment', 'worker', 'labour', 'labor', 'skill', 'रोजगार', 'मजदूर', 'श्रमिक', 'வேலை', 'தொழிலாளர்', 'ఉద్యోగం', 'కార్మికుడు', 'ಕೆಲಸ', 'തൊഴിൽ', 'কর্মসংস্থান', 'રોજગાર', 'ਰੁਜ਼ਗਾਰ', 'روزگار'],
  ['disability', 'disabled', 'divyang', 'दिव्यांग', 'विकलांग', 'மாற்றுத்திறனாளி', 'వైకల్యం', 'ಅಂಗವೈಕಲ್ಯ', 'ഭിന്നശേഷി', 'প্রতিবন্ধী', 'દિવ્યાંગ', 'ਅਪੰਗ', 'معذور'],
  ['food', 'ration', 'nutrition', 'खाद्य', 'राशन', 'உணவு', 'ரேஷன்', 'ఆహారం', 'రేషన్', 'ಆಹಾರ', 'റേഷൻ', 'খাদ্য', 'રેશન', 'ਰਾਸ਼ਨ', 'راشن'],
  ['insurance', 'crop loss', 'disaster', 'बीमा', 'आपदा', 'காப்பீடு', 'பேரிடர்', 'భీమా', 'విపత్తు', 'ವಿಮೆ', 'ദുരന്തം', 'বীমা', 'વીમો', 'ਬੀਮਾ', 'انشورنس'],
  ['caste', 'tribal', 'scheduled caste', 'scheduled tribe', 'अनुसूचित जाति', 'आदिवासी', 'பழங்குடி', 'జనజాతి', 'ಪರಿಶಿಷ್ಟ ಜಾತಿ', 'പട്ടികജാതി', 'তফসিলি', 'આદિવાસી', 'ਅਨੁਸੂਚਿਤ', 'ذات']
];

const TOPIC_CONFIG = [
  {
    id: 'agriculture',
    aliases: ['agriculture', 'farmer', 'farmers', 'farming', 'crop', 'crops', 'kisan', 'kisaan', 'fasal', 'vivasayi', 'payir', 'rythu', 'panta', 'raitha', 'krishak', 'khedut', 'shetkari', 'chasi', 'किसान', 'किसानों', 'खेती', 'फसल', 'விவசாயி', 'விவசாயம்', 'கிசான்', 'பயிர்', 'రైతు', 'కిసాన్', 'వ్యవసాయం', 'పంట', 'ರೈತ', 'ಕಿಸಾನ್', 'ಕೃಷಿ', 'ಬೆಳೆ', 'കർഷകൻ', 'കിസാൻ', 'കൃഷി', 'কৃষক', 'কিষাণ', 'কিসান', 'চাষ', 'ખેડૂત', 'કિસાન', 'ખેતી', 'ਕਿਸਾਨ', 'کسان', 'ਕسان', 'کاشت', 'କିସାନ', 'କୃଷକ'],
    categories: ['agriculture', 'rural', 'environment']
  },
  {
    id: 'health',
    aliases: ['health', 'healthcare', 'hospital', 'medical', 'treatment', 'medicine', 'dawai', 'davaai', 'davai', 'aspataal', 'maruthuvam', 'vaidya', 'mandu', 'स्वास्थ्य', 'अस्पताल', 'इलाज', 'दवाई', 'மருத்துவம்', 'மருத்துவமனை', 'மருந்து', 'ఆరోగ్యం', 'ఆసుపత్రి', 'మందు', 'ఆస్పత్రి', 'ಆರೋಗ್ಯ', 'ಆಸ್ಪತ್ರೆ', 'ಔಷಧಿ', 'ആരോഗ്യം', 'ആശുപത്രി', 'മരുന്ന്', 'স্বাস্থ্য', 'হাসপাতাল', 'ওষুধ', 'આરોગ્ય', 'દવા', 'ਸਿਹਤ', 'ਹਸਪਤਾਲ', 'صحت', 'علاج', 'دوا'],
    categories: ['health', 'wellness']
  },
  {
    id: 'education',
    aliases: ['education', 'student', 'school', 'college', 'scholarship', 'padhai', 'padippu', 'chaduvu', 'odhu', 'vidya', 'विद्यार्थी', 'छात्र', 'शिक्षा', 'पढ़ाई', 'மாணவர்', 'படிப்பு', 'கல்வி', 'విద్య', 'విద్యార్థి', 'చదువు', 'ಶಿಕ್ಷಣ', 'ವಿದ್ಯಾರ್ಥಿ', 'ಓದು', 'വിദ്യാഭ്യാസം', 'വിദ്യാർത്ഥി', 'পড়াশোনা', 'শিক্ষা', 'ছাত্র', 'શિક્ષણ', 'ભણતર', 'ਸਿੱਖਿਆ', 'تعلیم'],
    categories: ['education', 'learning']
  },
  {
    id: 'housing',
    aliases: ['housing', 'house', 'home', 'shelter', 'ghar', 'ghara', 'makaan', 'makan', 'awas', 'awaas', 'aawas', 'niwas', 'nivaas', 'grih', 'veedu', 'illu', 'mane', 'maane', 'आवास', 'घर', 'मकान', 'நிவासம்', 'வீடு', 'வீட்டுவசதி', 'ఇల్లు', 'నివాసం', 'మకాం', 'ಮನೆ', 'ವಸತಿ', 'വീട്', 'ആവാസം', 'আবাসন', 'বাড়ি', 'ઘર', 'મકાન', 'ਮਕਾਨ', 'گھر', 'مکان'],
    categories: ['housing', 'shelter']
  },
  {
    id: 'pension',
    aliases: ['pension', 'senior citizen', 'old age', 'elderly', 'vridha', 'vriddha', 'vidhwa', 'bidhoba', 'widow', 'widows', 'वृद्धावस्था', 'वृद्ध', 'पेंशन', 'विधवा', 'முதியோர்', 'ஓய்வூதியம்', 'விதவை', 'పెన్షన్', 'వృద్ధులు', 'వితంతువు', 'ಪಿಂಚಣಿ', 'ವೃದ್ಧರು', 'ವಿಧವೆ', 'പെൻഷൻ', 'വൃദ്ധ', 'বিধবা', 'পেনশন', 'વૃદ્ધ', 'વિધવા', 'પેન્શન', 'ਪੈਨਸ਼ਨ', 'ਵਿਧਵਾ', 'پنشن', 'بیوہ'],
    categories: ['social welfare', 'empowerment']
  },
  {
    id: 'women',
    aliases: ['women', 'woman', 'girl', 'maternity', 'mahila', 'aurat', 'stree', 'widow', 'widows', 'vidhwa', 'शादी', 'विवाह', 'महिला', 'बेटी', 'बालिका', 'பெண்கள்', 'பெண்', 'குழந்தை', 'திருமணம்', 'మహిళ', 'బాలిక', 'పెళ్లి', 'ಮಹಿಳೆ', 'ಮಗು', 'ಮದುವೆ', 'സ്ത്രീ', 'കുട്ടി', 'വിവാഹം', 'নারী', 'শিশু', 'বিবাহ', 'મહિલા', 'ਔਰਤ', 'خواتین', 'شادی'],
    categories: ['women and child', 'social welfare']
  },
  {
    id: 'marriage',
    aliases: ['marriage', 'wedding', 'shaadi', 'shadi', 'vivah', 'विवाह', 'शादी', 'திருமணம்', 'పెళ్లి', 'మದುವు', 'ಮದುವೆ', 'വിവാഹം', 'বিবাহ', 'લગ્ન', 'ਵਿਆਹ', 'شادی'],
    categories: ['women and child', 'social welfare']
  },
  {
    id: 'business',
    aliases: ['business', 'entrepreneur', 'enterprise', 'udyam', 'vyapar', 'karobar', 'व्यवसाय', 'தொழில்', 'వ్యాపారం', 'ವ್ಯಾಪಾರ', 'സംരംഭം', 'ব্যবসা', 'વ્યવસાય', 'ਕਾਰੋਬਾਰ', 'کاروبار'],
    categories: ['business', 'entrepreneurship']
  },
  {
    id: 'employment',
    aliases: ['employment', 'worker', 'labour', 'labor', 'skill', 'job', 'kaam', 'kam', 'rojgar', 'rozgar', 'naukri', 'velai', 'udyogam', 'thozhil', 'mazdoori', 'रोजगार', 'मजदूर', 'श्रमिक', 'வேலை', 'தொழிலாளர்', 'ఉద్యోగం', 'కార్మికుడు', 'ಕೆಲಸ', 'ಕಾರ್ಮಿಕ', 'തൊഴിൽ', 'কর্মসংস্থান', 'રોજગાર', 'ਨੌਕਰੀ', 'روزگار'],
    categories: ['skills', 'employment']
  },
  {
    id: 'disability',
    aliases: ['disability', 'disabled', 'divyang', 'viklang', 'person with disability', 'persons with disabilities', 'दिव्यांग', 'विकलांग', 'மாற்றுத்திறனாளி', 'వైకల్యం', 'అంగవైకల్యం', 'ಅಂಗವೈಕಲ್ಯ', 'ഭിന്നശേഷി', 'প্রতিবন্ধী', 'દિવ્યાંગ', 'ਅਪੰਗ', 'معذور'],
    categories: ['social welfare', 'empowerment']
  },
  {
    id: 'food',
    aliases: ['food', 'ration', 'nutrition', 'खाद्य', 'राशन', 'உணவு', 'ரேஷன்', 'ఆహారం', 'రేషన్', 'ಆಹಾರ', 'റേഷൻ', 'খাদ্য', 'રેશન', 'ਰਾਸ਼ਨ'],
    categories: ['social welfare', 'utility', 'sanitation']
  },
  {
    id: 'insurance',
    aliases: ['insurance', 'crop loss', 'disaster', 'bima', 'beema', 'vima', 'बीमा', 'आपदा', 'காப்பீடு', 'பேரிடர்', 'భీమా', 'విపత్తు', 'ವಿಮೆ', 'ദുരന്തം', 'বীমা', 'વીમો', 'ਬੀਮਾ', 'انشورنس'],
    categories: ['banking', 'financial services', 'insurance']
  },
  {
    id: 'caste',
    aliases: ['caste', 'tribal', 'scheduled caste', 'scheduled tribe', 'अनुसूचित जाति', 'आदिवासी', 'பழங்குடி', 'జనజాతి', 'ಪರಿಶಿಷ್ಟ ಜಾತಿ', 'പട്ടികജാതി', 'তফসিলি', 'આદિવાસી', 'ਅਨੁਸੂਚਿਤ', 'ذات'],
    categories: ['social welfare', 'empowerment']
  }
];

const BENEFICIARY_GROUPS = [
  ['farmer', 'farmers', 'kisan', 'kisaan', 'krishak', 'vivasayi', 'rythu', 'raitha', 'किसान', 'விவசாயி', 'రైతు', 'ರೈತ', 'ખેડૂત'],
  ['student', 'students', 'scholar', 'विद्यार्थी', 'छात्र', 'மாணவர்', 'విద్యార్థి', 'ವಿದ್ಯಾರ್ಥಿ', 'ছাত্র'],
  ['senior citizen', 'elderly', 'old age', 'vridha', 'vriddha', 'बुजुर्ग', 'वृद्ध', 'முதியோர்', 'వృద్ధులు', 'ವೃದ್ಧರು'],
  ['widow', 'widows', 'vidhwa', 'bidhoba', 'विधवा', 'விதவை', 'వితంతువు', 'ವಿಧವೆ', 'বিধবা', 'વિધવા', 'ਵਿਧਵਾ', 'بیوہ'],
  ['person with disability', 'persons with disabilities', 'disabled', 'divyang', 'विकलांग', 'दिव्यांग', 'மாற்றுத்திறனாளி', 'వైకల్యం', 'ಅಂಗವೈಕಲ್ಯ', 'ഭിന്നശേഷി', 'প্রতিবন্ধী'],
  ['construction worker', 'building worker', 'construction labourer', 'unorganized worker', 'unorganised worker', 'श्रमिक', 'निर्माण कामगार', 'கட்டுமானத் தொழிலாளர்', 'నిర్మాణ కార్మికుడు', 'ನಿರ್ಮಾಣ ಕಾರ್ಮಿಕ'],
  ['woman', 'women', 'girl', 'महिला', 'பெண்', 'మహిళ', 'ಮಹಿಳೆ', 'സ്ത്രീ', 'নারী', 'મહિલા', 'ਔਰਤ', 'خواتین'],
  ['family', 'families', 'household', 'households', 'परिवार', 'குடும்பம்', 'కుటుంబం', 'ಕುಟುಂಬ', 'കുടുംബം', 'পরিবার', 'પરિવાર', 'ਪਰਿਵਾਰ', 'خاندان']
];

const HOUSING_SUBINTENTS = {
  construction: ['build', 'building', 'construct', 'construction', 'house grant', 'home grant', 'home ownership', 'ghar banana', 'ghar banane', 'makan banana', 'makaan banana', 'awas nirman', 'aawas nirman', 'pucca ghar', 'nirman', 'निर्माण', 'घर बनाना', 'मकान बनाना', 'வீடு கட்ட', 'வீட்டுக் கட்டுமானம்', 'ఇల్లు నిర్మాణం', 'ఇల్లు కట్ట', 'ಮನೆ ನಿರ್ಮಾಣ', 'വീട് നിർമ്മാണം', 'বাড়ি নির্মাণ'],
  loan: ['loan', 'loans', 'mortgage', 'credit', 'house advance', 'housing advance', 'home loan', 'house loan', 'rin', 'karz', 'ऋण', 'कर्ज', 'கடன்', 'రుణం', 'రుణ', 'ಸಾಲ', 'വായ്പ', 'ঋণ', 'قرض'],
  rent: ['rent', 'rental', 'house rent', 'housing rent', 'kiraya', 'kiraaya', 'bhada', 'வாடகை', 'అద్దె', 'ಬಾಡಿಗೆ', 'വാടക', 'ভাড়া', 'ભાડું', 'ਕਿਰਾਇਆ', 'کرایہ'],
  shelter: ['shelter', 'homeless', 'night shelter', 'shelter home', 'refuge', 'आश्रय', 'बेघर', 'தங்குமிடம்', 'ఆశ్రయం', 'ಆಶ್ರಯ', 'അഭയം', 'আশ্রয়', 'આશ્રય', 'پناہ']
};

const MIN_CONFIDENCE = 0.5;
const GENERIC_SCHEME_TERMS = new Set([
  'scheme', 'schemes', 'yojana', 'yojnas', 'yojna', 'thittam', 'pathakam',
  'योजना', 'योजनाएं', 'योजनाएँ', 'আঁচনি', 'আচো', 'પ્રકલ્પ', 'યોજના',
  'યોજનાઓ', 'ਯੋਜਨਾ', 'ਯੋਜਨਾਵਾਂ', 'اسکیم', 'اسکیمیں', 'سکیم', 'سکیمیں',
  'திட்டம்', 'திட்டங்கள்', 'పథకం', 'పథకాలు', 'ಯೋಜನೆ', 'ಯೋಜನೆಗಳು',
  'പദ്ധതി', 'പദ്ധതികൾ', 'ଯୋଜନା', 'ꯁ꯭ꯀꯤꯝ', 'ᱥᱠᱤᱢ',
  'সরকারি', 'সরকাৰী', 'સરકારી', 'सरकारी', 'সরকার', 'সরকাৰ',
  'government', 'public', 'welfare', 'central', 'national', 'union'
]);

const INTENT_PATTERNS = [
  {
    type: 'documents',
    patterns: [
      /\b(documents?|papers?|proofs?|certificates?)\b/i, /\bwhat\s+(?:all\s+)?(?:do i need|is required)\b/i,
      /दस्तावेज|दस्तावेज़|कागज|काग़ज़|कागजात|कागदपत्र|சான்றிதழ்|ஆவண|பத்திரங்கள்|పత్రాలు|ధ్రువీకరణ|ದಾಖಲೆ|ದಾಖಲೆಗಳು|രേഖ|രേഖകൾ|নথি|কাগজ|દસ્તાવેજ|ਦਸਤਾਵੇਜ਼|کاغذ|دستاویز|প্রমাণপত্র|ଦଲିଲ|ପ୍ରମାଣପତ୍ର|फोरमान|ꯗꯣꯀꯨꯃꯦꯟꯇ|ᱠᱟᱜᱚᱡ/
    ]
  },
  {
    type: 'application',
    patterns: [
      /\b(apply|application|register|registration|how to|where to|process)\b/i,
      /आवेदन|अप्लाई|कैसे करें|अर्ज|விண்ணப்ப|எப்படி விண்ணப்ப|దరఖాస్తు|ఎలా దరఖాస్తు|ಅರ್ಜಿ|അപേക്ഷ|আবেদন|અરજી|ਅਰਜ਼ੀ|درخواست|فورمان/
    ]
  },
  {
    type: 'eligibility',
    patterns: [
      /\b(eligible|eligibility|qualify|qualification|criteria)\b/i,
      /पात्रता|पात्र|योग्यता|जोग्य|தகுதி|தகுதியான|అర్హత|అర్హులు|ಅರ್ಹತೆ|യോഗ്യത|അർഹത|যোগ্যতা|যোগ্য|પાત્રતા|યોગ્યતા|ਯੋਗਤਾ|اہلیت|ꯑꯔꯍꯤꯂꯤꯇꯤ/
    ]
  },
  {
    type: 'benefits',
    patterns: [
      /\b(benefits?|entitlement|what do i get|how much|assistance|support)\b/i,
      /लाभ|फ़ायदा|फायदा|मदद|सहायता|பயன்|நன்மை|நன்மைகள்|உதவி(?!த்தொகை)|ప్రయోజనం|ప్రయోజనాలు|లాభం|సహాయం|ಪ್ರಯೋಜನ|ಸಹಾಯ|ಲಾಭ|ಆನുകೂಲ|ആനുകൂല്യം|সুবিধা|উপকার|লাভ|લાભ|મદદ|ਫਾਇਦਾ|ਲਾਭ|فائدہ|فائدا|ᱞᱟᱵᱷ|ꯀꯥꯟꯕ/
    ]
  }
];

const CONVERSATION_PATTERNS = [
  /^(?:hi|hello|hey|help|please help|namaste|namaskar|vanakkam|ਸਤ ਸ੍ਰੀ ਅਕਾਲ|નમસ્તે|नमस्ते|नमस्कार|வணக்கம்|నమస్కారం|ನಮಸ್ಕಾರ|നമസ്കാരം|নমস্কার|السلام علیکم|السلام عليكم|مرحبا)(?:\s+(?:there|ji))?[!. ]*$/iu,
  /^(?:thanks|thank you|thanks a lot|thank you so much|shukriya|dhanyavaad|nandri|நன்றி|ధన్యవాదాలు|ಧನ್ಯವಾದಗಳು|ধন্যবাদ|આભાર|ਧੰਨਵਾਦ|شكرا|شکریہ|धन्यवाद)[!. ]*$/iu,
  /^(?:who are you|what can you do|how are you|what is your name|आप कौन हैं|तुम कौन हो|நீங்கள் யார்|நீ யார்|మీరు ఎవరు|ನೀವು ಯಾರು|আপনি কে|તમે કોણ છો|ਤੁਸੀਂ ਕੌਣ ਹੋ|آپ کون ہیں)[?.! ]*$/iu
];
const INTRODUCTION = /^(?:my name is|i am|i'm|this is|mera naam|main|मेरा नाम|माझे नाव|माझं नाव|મારું નામ|আমার নাম|என் பெயர்|నా పేరు|ನನ್ನ ಹೆಸರು|എന്റെ പേര്|मेरो नाम|میرا نام|ਮੇਰਾ ਨਾਮ)\s+[\p{L}\p{M}][\p{L}\p{M} .'-]{0,48}[.!? ]*$/iu;
const SERVICE_CUE = /\b(?:scheme|yojana|government|service|benefit|benefits|eligibility|eligible|document|documents|apply|application|farmer|kisan|student|scholarship|pension|health|ration|housing|loan|crop|insurance|job|employment)\b|(?:गरीब|योजना|सरकारी|किसान|छात्र|पेंशन|ஆவண|திட்டம்|விவசாயி|ప్రభుత్వ|పథకం|రైతు|ಯೋಜನೆ|ರೈತ|সেবা|প্রকল্প|ખેડૂત)/iu;

function normalizeText(value) {
  return cleanText(value).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}

function tokenize(value) {
  return normalizeText(value)
    .split(/\s+/)
    .filter(token => token && !STOP_WORDS.has(token));
}

function phraseIn(text, phrase) {
  const normalized = ` ${normalizeText(text)} `;
  const candidate = ` ${normalizeText(phrase)} `;
  return candidate.trim().length > 0 && normalized.includes(candidate);
}

function matchingGroups(text, groups) {
  return groups.filter(group => group.some(alias => phraseIn(text, alias)));
}

function analyzeQuery(query, originalQuery = query) {
  const text = cleanText(query);
  const original = cleanText(originalQuery);
  const normalized = normalizeText(text);
  let topics = TOPIC_CONFIG.filter(topic => topic.aliases.some(alias => phraseIn(normalized, alias)));
  const beneficiaries = matchingGroups(normalized, BENEFICIARY_GROUPS);
  const originalNormalized = normalizeText(original);
  const housingSubintent = topics.some(topic => topic.id === 'housing')
    ? ['loan', 'rent', 'shelter', 'construction'].find(type => HOUSING_SUBINTENTS[type].some(alias => phraseIn(originalNormalized, alias))) || ''
    : '';
  if (housingSubintent === 'loan' && !/\b(?:business|enterprise|mudra|startup|msme)\b/i.test(normalizeText(original))) {
    topics = topics.filter(topic => topic.id !== 'business');
  }
  return {
    text,
    originalText: original,
    normalized,
    terms: tokenize(text),
    originalTermCount: tokenize(original).length,
    topics,
    beneficiaries,
    housingSubintent
  };
}

function weightedQueryTerms(profile) {
  const terms = new Map();
  function add(value, weight) {
    for (const term of tokenize(value)) {
      terms.set(term, Math.max(terms.get(term) || 0, weight));
    }
  }
  for (const term of profile.terms) terms.set(term, 1);
  for (const topic of profile.topics) {
    for (const alias of topic.aliases) add(alias, 0.24);
    add(topic.id, 0.45);
  }
  for (const group of profile.beneficiaries) {
    for (const alias of group) add(alias, 0.3);
  }
  if (profile.housingSubintent) {
    const aliases = HOUSING_SUBINTENTS[profile.housingSubintent];
    for (const alias of aliases) add(alias, 0.38);
    add(profile.housingSubintent, 0.45);
  }
  return terms;
}

function expandQuery(query) {
  return [...weightedQueryTerms(analyzeQuery(`${query} ${expandRegionalQuery(query)}`, query)).keys()];
}

function getIntent(query) {
  const text = cleanText(query);
  if (!text) return 'guidance';
  const expandedText = `${text} ${expandRegionalQuery(text)}`;
  if (/^(?:what can i ask|what can you help with|what do you do|what is your purpose|what services do you provide|good morning|good afternoon|good evening)[?.! ]*$/iu.test(text)) return 'conversation';
  if (CONVERSATION_PATTERNS.some(pattern => pattern.test(text))) return 'conversation';
  if (INTRODUCTION.test(text) && !SERVICE_CUE.test(text)) return 'conversation';
  for (const intent of INTENT_PATTERNS) {
    if (intent.patterns.some(pattern => pattern.test(expandedText))) return intent.type;
  }
  return 'lookup';
}

function isMeaningfulQuery(records, profile, terms) {
  if (!terms.size) return false;
  if (profile.topics.length || profile.beneficiaries.length) return true;
  const queryTerms = new Set(terms.keys());
  return records.some(record => {
    const primaryText = [record.scheme_name, record.slug, record.schemeCategory, ...(record.tags || [])].join(' ');
    return tokenize(primaryText).some(term => queryTerms.has(term));
  });
}

function isGenericSchemeQuery(query) {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  return terms.length > 0 && terms.every(term => GENERIC_SCHEME_TERMS.has(term));
}

function detectLevel(query) {
  const text = normalizeText(`${query} ${expandRegionalQuery(query)}`);
  if (/\bcentral\b/.test(text)) return 'Central';
  if (/\bstate\b/.test(text)) return 'State';
  return '';
}

function fieldText(record, key) {
  if (key === 'tags') return (record.tags || []).join(' ');
  if (key === 'regions') return (record.regions || []).join(' ');
  return record[key] || '';
}

function primaryText(record) {
  return [record.scheme_name, record.slug, record.schemeCategory, ...(record.tags || [])].join(' ');
}

function allRecordText(record) {
  return Object.values(record).flatMap(value => Array.isArray(value) ? value : [value]).join(' ');
}

function hasCategory(record, topic) {
  const category = normalizeText(record.schemeCategory || '');
  return topic.categories.some(marker => category.includes(normalizeText(marker)));
}

function topicMatchesRecord(record, topic, profile = null) {
  const primary = primaryText(record);
  const content = allRecordText(record);
  const hasAlias = topic.aliases.some(alias => phraseIn(primary, alias));
  if (topic.id === 'pension') {
    const asksForPension = profile && profile.terms.some(term => ['pension', 'vridha', 'vriddha'].includes(term));
    if (asksForPension) return /\b(?:pension|old age|senior citizen|elderly)\b/i.test(normalizeText(primary));
  }
  if (!hasCategory(record, topic)) return hasAlias;
  if (['pension', 'women', 'marriage', 'disability', 'food', 'caste'].includes(topic.id)) return hasAlias || topic.aliases.some(alias => phraseIn(content, alias));
  return true;
}

function isHousingCandidate(record, profile) {
  const title = normalizeText(record.scheme_name);
  const category = normalizeText(record.schemeCategory || '');
  const tags = normalizeText((record.tags || []).join(' '));
  const titleSignalsHousing = /\b(?:housing|house|awas|awaas|aawas|asra|ashray|ashraya|pucca ghar|house construction|house purchase|housing assistance|housing subsidy|housing loan)\b/.test(title)
    || (category.includes('housing') && /\bhome\b/.test(title));
  const tagSignalsHousing = /\b(?:house construction|house purchase|house building|housing assistance|housing subsidy|housing loan|pucca ghar|construction of house|home grant)\b/.test(tags);
  const hasHousingCategory = category.includes('housing') || category.includes('shelter');
  const explicitShelterRequest = profile.housingSubintent === 'shelter';
  if (!titleSignalsHousing && !tagSignalsHousing && !(explicitShelterRequest && hasHousingCategory)) return false;

  const unrelatedName = /\b(?:rehabilitation|refugee|hostels?|homestays?|home stay|tourism|night shelter|shelter homes?|senior citizens home)\b/.test(title);
  const tourismCategory = category.includes('travel') || category.includes('tourism');
  if (!explicitShelterRequest && (unrelatedName || tourismCategory)) return false;

  const primaryWithTags = normalizeText(`${record.scheme_name} ${(record.tags || []).join(' ')}`);
  if (profile.housingSubintent === 'loan') {
    return /\b(?:loan|credit|advance|mortgage)\b/.test(title);
  }
  if (profile.housingSubintent === 'rent') {
    return hasHousingCategory && /\brent(?:al)?\b/.test(primaryWithTags);
  }
  if (profile.housingSubintent === 'shelter') {
    return hasHousingCategory || /\bshelter\b/.test(primaryWithTags);
  }
  return true;
}

function beneficiaryMatchesRecord(record, group) {
  const text = allRecordText(record);
  return group.some(alias => phraseIn(text, alias));
}

function confidenceForRecord(record, profile, termWeights) {
  const primaryTokens = new Set(tokenize(primaryText(record)));
  const directHits = profile.terms.filter(term => primaryTokens.has(term)).length;
  const expandedHits = [...termWeights.entries()].filter(([term, weight]) => weight < 1 && primaryTokens.has(term)).length;
  const nameTokens = new Set(tokenize(record.scheme_name));
  const nameHits = profile.terms.filter(term => nameTokens.has(term)).length;
  const alignedTopics = profile.topics.filter(topic => topicMatchesRecord(record, topic, profile)).length;
  const matchedBeneficiaries = profile.beneficiaries.filter(group => beneficiaryMatchesRecord(record, group)).length;
  const subtypeAliases = profile.housingSubintent ? HOUSING_SUBINTENTS[profile.housingSubintent] : [];
  const subtypeMatch = subtypeAliases.some(alias => phraseIn(allRecordText(record), alias));
  const confidence = 0.15
    + Math.min(directHits, 3) * 0.13
    + Math.min(expandedHits, 3) * 0.07
    + (alignedTopics ? 0.24 : 0)
    + Math.min(matchedBeneficiaries, 2) * 0.1
    + (subtypeMatch ? 0.12 : 0)
    + Math.min(nameHits, 2) * 0.1;
  return Math.min(1, Number(confidence.toFixed(2)));
}

function isBroadQuery(profile, hasExactIdentifier, regions, requestedLevel) {
  return !hasExactIdentifier
    && !profile.housingSubintent
    && !regions.length
    && !requestedLevel
    && profile.originalTermCount <= 2
    && (profile.topics.length > 0 || profile.beneficiaries.length > 0);
}

function hasSpecificIdentifierTerm(profile, regions, requestedLevel) {
  const conceptTerms = new Set([
    ...profile.topics.flatMap(topic => topic.aliases.flatMap(tokenize)),
    ...profile.beneficiaries.flatMap(group => group.flatMap(tokenize))
  ]);
  const scopeTerms = new Set([
    ...regions.flatMap(tokenize),
    ...(requestedLevel ? tokenize(requestedLevel) : []),
    'central',
    'state'
  ]);
  for (const term of tokenize(expandRegionalQuery(profile.originalText))) conceptTerms.add(term);
  return tokenize(profile.originalText).some(term => !conceptTerms.has(term) && !scopeTerms.has(term));
}

function buildSearchIndex(records) {
  const postings = new Map();
  for (let recordIndex = 0; recordIndex < records.length; recordIndex++) {
    const record = records[recordIndex];
    for (const [field, weight] of Object.entries(FIELD_WEIGHTS)) {
      const frequencies = new Map();
      for (const term of tokenize(fieldText(record, field))) {
        frequencies.set(term, (frequencies.get(term) || 0) + 1);
      }
      for (const [term, count] of frequencies) {
        if (!postings.has(term)) postings.set(term, new Map());
        postings.get(term).set(recordIndex, weight * (1 + Math.log(Math.min(count, 4))));
      }
    }
  }
  return { postings, recordCount: records.length };
}

function searchDataset(records, index, query, options = {}) {
  const text = cleanText(query);
  const limit = Math.max(1, Math.min(Number(options.limit) || 8, 20));
  const intent = getIntent(text);
  if (!text || intent === 'guidance' || intent === 'conversation') {
    return { query: text, intent, regions: [], level: '', confidence: 0, lowConfidence: false, broad: false, needsClarification: false, count: 0, results: [] };
  }

  const regions = extractRegions(text);
  const requestedLevel = detectLevel(text);
  const mappedText = expandRegionalQuery(text);
  const profile = analyzeQuery(`${text} ${mappedText} ${regions.join(' ')} ${requestedLevel}`, text);
  const terms = weightedQueryTerms(profile);
  if (isGenericSchemeQuery(text)) {
    return {
      query: text,
      intent,
      regions,
      level: requestedLevel,
      confidence: MIN_CONFIDENCE,
      lowConfidence: false,
      broad: true,
      needsClarification: true,
      genericOverview: true,
      count: 0,
      results: []
    };
  }
  if (!isMeaningfulQuery(records, profile, terms) && !regions.length && !requestedLevel) {
    return { query: text, intent, regions, level: requestedLevel, confidence: 0, lowConfidence: true, broad: false, needsClarification: false, count: 0, results: [] };
  }
  const scores = new Map();

  for (const [term, queryWeight] of terms) {
    const matches = index.postings.get(term);
    if (!matches) continue;
    const idf = Math.log(1 + index.recordCount / (matches.size + 1));
    for (const [recordIndex, fieldScore] of matches) {
      scores.set(recordIndex, (scores.get(recordIndex) || 0) + idf * fieldScore * queryWeight);
    }
  }

  const phrase = normalizeText(text);
  const asksForCollege = /\b(?:college|university|higher education)\b|கல்லூரி|మహావిద్యాలయ|కళాశాల|ಕಾಲೇಜು|কলেজ|મહાવિદ્યાલય|ਕਾਲਜ|کالج|କଲେଜ|কলেজ|महाविद्यालय|कॉलेज|महाविद्यालयीन|महाविद्यालयात|महाविद्यालयीन/iu.test(text);
  const identifierTerms = [...new Set(tokenize(text)
    .filter(term => !IDENTIFIER_STOP_WORDS.has(term))
    .map(term => IDENTIFIER_ALIASES.get(term) || term))];
  const identifierNeedle = identifierTerms.join(' ');
  const useExactIdentifier = identifierNeedle
    && (!profile.topics.length && !profile.beneficiaries.length
      || hasSpecificIdentifierTerm(profile, regions, requestedLevel));
  const exactIdentifierRecords = new Set(useExactIdentifier ? [...scores.keys()].filter(recordIndex => {
    const record = records[recordIndex];
    return normalizeText(record.slug) === identifierNeedle
      || normalizeText(record.scheme_name).includes(identifierNeedle);
  }) : []);
  const hasExactIdentifier = exactIdentifierRecords.size > 0;
  const broad = isBroadQuery(profile, hasExactIdentifier, regions, requestedLevel);
  const ranked = [...scores.entries()].map(([recordIndex, score]) => {
    const record = records[recordIndex];
    const normalizedName = normalizeText(record.scheme_name);
    const identifiers = `${normalizedName} ${normalizeText(record.slug)}`;
    if (hasExactIdentifier && !exactIdentifierRecords.has(recordIndex)) return null;
    const primaryTokens = new Set(tokenize(primaryText(record)));
    const directPrimaryHits = profile.terms.filter(term => primaryTokens.has(term)).length;
    const matchedTopics = profile.topics.filter(topic => topicMatchesRecord(record, topic, profile));
    const matchedBeneficiaries = profile.beneficiaries.filter(group => beneficiaryMatchesRecord(record, group));

    if (profile.topics.length && matchedTopics.length !== profile.topics.length) return null;
    if (profile.beneficiaries.length && matchedBeneficiaries.length !== profile.beneficiaries.length) return null;
    if (profile.topics.some(topic => topic.id === 'housing') && !isHousingCandidate(record, profile)) return null;
    if (!profile.topics.length && !directPrimaryHits && !profile.beneficiaries.length && !regions.length && !requestedLevel) return null;

    if (asksForCollege) {
      const educationText = normalizeText(allRecordText(record));
      const collegeSignals = /\b(?:college|university|higher education|postgraduate|undergraduate|degree|technical education|skill training|vocational|iti|polytechnic)\b/.test(educationText);
      const schoolOnly = /\b(?:school|class\s*(?:[1-9]|1[0-2])|standard\s*(?:[1-9]|1[0-2]))\b/.test(educationText)
        && !collegeSignals;
      if (collegeSignals) score += 100;
      if (schoolOnly) score -= 100;
    }

    if (requestedLevel && record.level !== requestedLevel) return null;
    if (regions.length) {
      if (record.level === 'Central') {
        score += 0;
      } else if ((record.regions || []).some(region => regions.includes(region))) {
        score += 80;
      } else {
        return null;
      }
    }
    for (const topic of matchedTopics) {
      if (hasCategory(record, topic)) score += 10;
    }
    if (matchedBeneficiaries.length) score += matchedBeneficiaries.length * 8;

    if (profile.housingSubintent) {
      const subtypeAliases = HOUSING_SUBINTENTS[profile.housingSubintent];
      const subtypeMatch = subtypeAliases.some(alias => phraseIn(allRecordText(record), alias));
      score += subtypeMatch ? 18 : -12;
    }

    if (phrase.length >= 4 && (normalizedName.includes(phrase) || normalizeText(record.slug).includes(phrase))) score += 30;
    if (identifierTerms.length && identifierTerms.every(term => identifiers.split(' ').includes(term))) score += 180;
    const confidence = confidenceForRecord(record, profile, terms);
    return score > 0 && confidence >= MIN_CONFIDENCE ? { record, score, confidence } : null;
  }).filter(Boolean);

  ranked.sort((left, right) => right.score - left.score || right.confidence - left.confidence || left.record.scheme_name.localeCompare(right.record.scheme_name));
  const results = ranked.slice(0, broad ? Math.min(limit, 3) : limit).map(({ record, score, confidence }) => ({
    ...record,
    score: Number(score.toFixed(2)),
    confidence
  }));
  const confidence = results.length ? results[0].confidence : 0;
  return {
    query: text,
    intent,
    regions,
    level: requestedLevel,
    confidence,
    lowConfidence: results.length === 0,
    broad,
    needsClarification: broad && results.length > 0,
    count: results.length,
    results
  };
}

module.exports = {
  FIELD_WEIGHTS,
  MIN_CONFIDENCE,
  TERM_GROUPS,
  buildSearchIndex,
  detectLevel,
  expandQuery,
  getIntent,
  searchDataset,
  tokenize
};

const fs = require('node:fs');
const { projectPath } = require('./paths');

const REGION_DEFINITIONS = [
  { name: 'Andhra Pradesh', aliases: ['Andhra', 'आंध्र प्रदेश', 'ఆంధ్రప్రదేశ్', 'ఆంధ్ర ప్రదేశ్', 'ஆந்திரப் பிரதேசம்', 'ಆಂಧ್ರ ಪ್ರದೇಶ', 'আন্ধ্রপ্রদেশ', 'આંધ્ર પ્રદેશ', 'ଆନ୍ଧ୍ର ପ୍ରଦେଶ'] },
  { name: 'Arunachal Pradesh', aliases: ['Arunachal', 'अरुणाचल प्रदेश', 'অরুণাচল প্রদেশ', 'அருணாச்சலப் பிரதேசம்', 'అరుణాచల్ ప్రదేశ్', 'ಅರುಣಾಚಲ ಪ್ರದೇಶ', 'અરુણાચલ પ્રદેશ', 'ଅରୁଣାଚଳ ପ୍ରଦେଶ'] },
  { name: 'Assam', aliases: ['অসম', 'আসাম', 'অসম', 'असम', 'அசாம்', 'అస్సాం', 'ಅಸ್ಸಾಂ', 'അസം', 'અસમ', 'ਅਸਾਮ', 'آسام', 'ଆସାମ'] },
  { name: 'Bihar', aliases: ['बिहार', 'বিহার', 'বিহাৰ', 'பீகார்', 'బీహార్', 'ಬಿಹಾರ', 'ബിഹാർ', 'બિહાર', 'ਬਿਹਾਰ', 'بہار', 'ବିହାର'] },
  { name: 'Chhattisgarh', aliases: ['छत्तीसगढ़', 'ছত্তিশগড়', 'சத்தீஸ்கர்', 'ఛత్తీస్‌గఢ్', 'ಛತ್ತೀಸ್‌ಗಢ', 'ഛത്തീസ്ഗഢ്', 'છત્તીસગઢ', 'ਛੱਤੀਸਗੜ੍ਹ', 'چھتیس گڑھ', 'ଛତିଶଗଡ଼'] },
  { name: 'Goa', aliases: ['गोवा', 'গোয়া', 'கோவா', 'గోవా', 'ಗೋವಾ', 'ഗോവ', 'ગોવા', 'ਗੋਆ', 'گوا', 'ଗୋଆ'] },
  { name: 'Gujarat', aliases: ['ગુજરાત', 'गुजरात', 'গুজরাট', 'குஜராத்', 'గుజరాత్', 'ಗುಜರಾತ್', 'ഗുജറാത്ത്', 'ਗੁਜਰਾਤ', 'گجرات', 'ଗୁଜରାଟ'] },
  { name: 'Haryana', aliases: ['हरियाणा', 'হরিয়ানা', 'ஹரியானா', 'హర్యానా', 'ಹರಿಯಾಣ', 'ഹരിയാന', 'હરિયાણા', 'ਹਰਿਆਣਾ', 'ہریانہ', 'ହରିୟାଣା'] },
  { name: 'Himachal Pradesh', aliases: ['Himachal', 'हिमाचल प्रदेश', 'হিমাচল প্রদেশ', 'இமாச்சலப் பிரதேசம்', 'హిమాచల్ ప్రదేశ్', 'ಹಿಮಾಚಲ ಪ್ರದೇಶ', 'હિમાચલ પ્રદેશ', 'ਹਿਮਾਚਲ ਪ੍ਰਦੇਸ਼', 'ہماچل پردیش', 'ହିମାଚଳ ପ୍ରଦେଶ'] },
  { name: 'Jharkhand', aliases: ['झारखंड', 'ঝাড়খণ্ড', 'ஜார்கண்ட்', 'జార్ఖండ్', 'ಜಾರ್ಖಂಡ್', 'ജാർഖണ്ഡ്', 'ઝારખંડ', 'ਝਾਰਖੰਡ', 'جھارکھنڈ', 'ଝାଡ଼ଖଣ୍ଡ'] },
  { name: 'Karnataka', aliases: ['ಕರ್ನಾಟಕ', 'ಕರ್ನಾಟಕ ರಾಜ್ಯ', 'कर्नाटक', 'ಕರ್ನಾಟಕ', 'கர்நாடகா', 'కర్ణాటక', 'കർണാടക', 'કર્ણાટક', 'ਕਰਨਾਟਕ', 'کرناٹک', 'କର୍ଣ୍ଣାଟକ'] },
  { name: 'Kerala', aliases: ['കേരളം', 'കേരള', 'கேரளா', 'கேரளம்', 'కేరళ', 'ಕೇರಳ', 'केरल', 'কেরল', 'കേരളം', 'કેરળ', 'ਕੇਰਲ', 'کیرالا', 'കേരള'] },
  { name: 'Madhya Pradesh', aliases: ['MP', 'मध्य प्रदेश', 'মধ্যপ্রদেশ', 'மத்தியப் பிரதேசம்', 'మధ్యప్రదేశ్', 'ಮಧ್ಯ ಪ್ರದೇಶ', 'മധ്യപ്രദേശ്', 'મધ્ય પ્રદેશ', 'ਮੱਧ ਪ੍ਰਦੇਸ਼', 'مدھیہ پردیش', 'ମଧ୍ୟପ୍ରଦେଶ'] },
  { name: 'Maharashtra', aliases: ['महाराष्ट्र', 'महाराष्ट्र राज्य', 'মহারাষ্ট্র', 'மகாராஷ்டிரா', 'మహారాష్ట్ర', 'ಮಹಾರಾಷ್ಟ್ರ', 'മഹാരാഷ്ട്ര', 'મહારાષ્ટ્ર', 'ਮਹਾਰਾਸ਼ਟਰ', 'مہاراشٹر', 'ମହାରାଷ୍ଟ୍ର'] },
  { name: 'Manipur', aliases: ['মণিপুর', 'মণিপুৰ', 'ꯃꯅꯤꯄꯨꯔ', 'मणिपुर', 'மணிப்பூர்', 'మణిపూర్', 'ಮಣಿಪುರ', 'മണിപ്പൂർ', 'મણિપુર', 'ਮਣੀਪੁਰ', 'منی پور', 'ମଣିପୁର'] },
  { name: 'Meghalaya', aliases: ['मेघालय', 'মেঘালয়', 'மேகாலயா', 'మేఘాలయ', 'ಮೇಘಾಲಯ', 'മേഘാലയ', 'મેઘાલય', 'ਮੇਘਾਲਿਆ', 'میگھالیہ', 'ମେଘାଳୟ'] },
  { name: 'Mizoram', aliases: ['मिजोरम', 'মিজোরাম', 'மிசோரம்', 'మిజోరం', 'ಮಿಜೋರಾಂ', 'മിസോറം', 'મિઝોરમ', 'ਮਿਜ਼ੋਰਮ', 'میزورم', 'ମିଜୋରାମ'] },
  { name: 'Nagaland', aliases: ['नागालैंड', 'নাগাল্যান্ড', 'நாகாலாந்து', 'నాగాలాండ్', 'ನಾಗಾಲ್ಯಾಂಡ್', 'നാഗാലാൻഡ്', 'નાગાલેન્ડ', 'ਨਾਗਾਲੈਂਡ', 'ناگالینڈ', 'ନାଗାଲାଣ୍ଡ'] },
  { name: 'Odisha', aliases: ['Orissa', 'ଓଡ଼ିଶା', 'ଓଡ଼ିଶାର', 'ओडिशा', 'উড়িষ্যা', 'ஒடிசா', 'ఒడిశా', 'ಒಡಿಶಾ', 'ഒഡീഷ', 'ઓડિશા', 'ਓਡੀਸ਼ਾ', 'اڑیسہ'] },
  { name: 'Punjab', aliases: ['ਪੰਜਾਬ', 'पंजाब', 'ਪੰਜਾਬ ਰਾਜ', 'পাঞ্জাব', 'பஞ்சாப்', 'పంజాబ్', 'ಪಂಜಾಬ್', 'പഞ്ചാബ്', 'પંજાબ', 'پنجاب', 'ପଞ୍ଜାବ'] },
  { name: 'Rajasthan', aliases: ['राजस्थान', 'রাজস্থান', 'ராஜஸ்தான்', 'రాజస్థాన్', 'ರಾಜಸ್ಥಾನ', 'രാജസ്ഥാൻ', 'રાજસ્થાન', 'ਰਾਜਸਥਾਨ', 'راجستھان', 'ରାଜସ୍ଥାନ'] },
  { name: 'Sikkim', aliases: ['सिक्किम', 'সিকিম', 'சிக்கிம்', 'సిక్కిం', 'ಸಿಕ್ಕಿಂ', 'സിക്കിം', 'સિક્કિમ', 'ਸਿੱਕਮ', 'سکم', 'ସିକ୍କିମ'] },
  { name: 'Tamil Nadu', aliases: ['தமிழ்நாடு', 'தமிழ்நாட்டில்', 'तमिलनाडु', 'तमिल नाडु', 'তামিলনাড়ু', 'তামিলনাডু', 'తమిళనాడు', 'ತಮಿಳುನಾಡು', 'തമിഴ്നാട്', 'તમિલનાડુ', 'ਤਮਿਲਨਾਡੂ', 'تمل ناڈو', 'ତାମିଲନାଡୁ'] },
  { name: 'Telangana', aliases: ['తెలంగాణ', 'తెలంగాణ రాష్ట్రం', 'तेलंगाना', 'তেলেঙ্গানা', 'தெலங்கானா', 'ತೆಲಂಗಾಣ', 'തെലങ്കാന', 'તેલંગાણા', 'ਤੇਲੰਗਾਨਾ', 'تلنگانہ', 'ତେଲେଙ୍ଗାନା'] },
  { name: 'Tripura', aliases: ['ত্রিপুরা', 'ত্রিপুরা রাজ্য', 'त्रिपुरा', 'திரிபுரா', 'త్రిపుర', 'ತ್ರಿಪುರ', 'ത്രിപുര', 'ત્રિપુરા', 'ਤ੍ਰਿਪੁਰਾ', 'تریپورہ', 'ତ୍ରିପୁରା'] },
  { name: 'Uttar Pradesh', aliases: ['UP', 'उत्तर प्रदेश', 'उत्तरप्रदेश', 'উত্তরপ্রদেশ', 'உத்தரப் பிரதேசம்', 'ఉత్తరప్రదేశ్', 'ಉತ್ತರ ಪ್ರದೇಶ', 'ഉത്തർപ്രദേശ്', 'ઉત્તર પ્રદેશ', 'ਉੱਤਰ ਪ੍ਰਦੇਸ਼', 'اتر پردیش', 'ଉତ୍ତର ପ୍ରଦେଶ'] },
  { name: 'Uttarakhand', aliases: ['उत्तराखंड', 'Uttaranchal', 'উত্তরাখণ্ড', 'உத்தரகாண்ட்', 'ఉత్తరాఖండ్', 'ಉತ್ತರಾಖಂಡ', 'ഉത്തരാഖണ്ഡ്', 'ઉત્તરાખંડ', 'ਉੱਤਰਾਖੰਡ', 'اتراکھنڈ', 'ଉତ୍ତରାଖଣ୍ଡ'] },
  { name: 'West Bengal', aliases: ['Bengal', 'পশ্চিমবঙ্গ', 'পশ্চিম বাংলা', 'पश्चिम बंगाल', 'மேற்கு வங்காளம்', 'పశ్చిమ బెంగాల్', 'ಪಶ್ಚಿಮ ಬಂಗಾಳ', 'പശ്ചിമ ബംഗാൾ', 'પશ્ચિમ બંગાળ', 'ਪੱਛਮੀ ਬੰਗਾਲ', 'مغربی بنگال', 'ପଶ୍ଚିମବଙ୍ଗ'] },
  { name: 'Delhi', aliases: ['New Delhi', 'दिल्ली', 'দিল্লি', 'டெல்லி', 'ఢిల్లీ', 'ದೆಹಲಿ', 'ഡൽഹി', 'દિલ્હી', 'ਦਿੱਲੀ', 'دہلی', 'ଦିଲ୍ଲୀ'] },
  { name: 'Jammu and Kashmir', aliases: ['Jammu & Kashmir', 'J&K', 'जम्मू और कश्मीर', 'جموں و کشمیر', 'জম্মু ও কাশ্মীর', 'ஜம்மு காஷ்மீர்', 'జమ్మూ కాశ్మీర్', 'ಜಮ್ಮು ಮತ್ತು ಕಾಶ್ಮೀರ', 'ജമ്മു കശ്മീർ', 'જમ્મુ અને કાશ્મીર', 'ਜੰਮੂ ਅਤੇ ਕਸ਼ਮੀਰ', 'ଜମ୍ମୁ ଓ କାଶ୍ମୀର'] },
  { name: 'Ladakh', aliases: ['लद्दाख', 'লাদাখ', 'லடாக்', 'లడఖ్', 'ಲಡಾಖ್', 'ലഡാക്ക്', 'લદ્દાખ', 'ਲੱਦਾਖ', 'لداخ', 'ଲଦାଖ'] },
  { name: 'Puducherry', aliases: ['Pondicherry', 'புதுச்சேரி', 'पुदुच्चेरी', 'পুদুচেরি', 'పుదుచ్చేరి', 'ಪುದುಚೇರಿ', 'പുതുച്ചേരി', 'પુડુચેરી', 'ਪੁਡுச்சੇરી', 'پڈوچیری', 'ପୁଡୁଚେରୀ'] },
  { name: 'Chandigarh', aliases: ['चंडीगढ़', 'চণ্ডীগড়', 'சண்டிகர்', 'చండీగఢ్', 'ಚಂಡೀಗಢ', 'ചണ്ഡീഗഡ്', 'ચંડીગઢ', 'ਚੰਡੀਗੜ੍ਹ', 'چندی گڑھ', 'ଚଣ୍ଡୀଗଡ଼'] },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', aliases: ['Dadra and Nagar Haveli', 'Daman and Diu', 'दादरा और नगर हवेली', 'दमन और दीव', 'দাদরা ও নগর হাভেলি', 'દાદરા અને નગર હવેલી', 'ਦਾਦਰਾ ਅਤੇ ਨਗਰ ਹਵੇਲੀ'] },
  { name: 'Lakshadweep', aliases: ['लक्षद्वीप', 'লাক্ষাদ্বীপ', 'லட்சத்தீவு', 'లక్షద్వీప్', 'ಲಕ್ಷದ್ವೀಪ', 'ലക്ഷദ്വീപ്', 'લક્ષદ્વીપ', 'ਲਕਸ਼ਦੀਪ', 'لکشدیپ', 'ଲକ୍ଷଦ୍ୱୀପ'] },
  { name: 'Andaman and Nicobar Islands', aliases: ['Andaman', 'Nicobar', 'अंडमान और निकोबार', 'আন্দামান ও নিকোবর', 'அந்தமான் நிக்கோபார்', 'అండమాన్ నికోబార్', 'ಅಂಡಮಾನ್ ನಿಕೋಬಾರ್', 'ആൻഡമാൻ നിക്കോബാർ', 'આંદામાન અને નિકોબાર', 'ਅੰਡੇਮਾਨ ਅਤੇ ਨਿਕੋਬਾਰ', 'انڈمان نکوبار', 'ଆଣ୍ଡାମାନ ନିକୋବର'] }
];

function cleanText(value) {
  return String(value ?? '')
    .replace(/[\uFEFF\u200B-\u200F\u2060]/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeHeader(value) {
  return cleanText(value).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseCsv(source) {
  const text = String(source ?? '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const character = text[i];
    if (quoted) {
      if (character === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n' || character === '\r') {
      row.push(field);
      field = '';
      if (row.some(value => value.length > 0)) rows.push(row);
      row = [];
      if (character === '\r' && text[i + 1] === '\n') i++;
    } else {
      field += character;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some(value => value.length > 0)) rows.push(row);
  }
  return rows;
}

function normalizeLevel(value) {
  const level = cleanText(value);
  if (/^central$/i.test(level)) return 'Central';
  if (/^state$/i.test(level)) return 'State';
  return level.replace(/\b\w/g, letter => letter.toUpperCase());
}

function normalizeRegionText(value) {
  return cleanText(value).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}

function extractRegions(value) {
  const source = cleanText(value);
  const normalized = ` ${normalizeRegionText(source)} `;
  const regions = [];
  for (const definition of REGION_DEFINITIONS) {
    const names = [definition.name, ...definition.aliases];
    const found = names.some(alias => {
      const candidate = normalizeRegionText(alias);
      if (candidate.length <= 2 && /^[a-z]+$/i.test(candidate)) {
        return new RegExp(`\\b${candidate}\\b`).test(normalized);
      }
      return normalized.includes(` ${candidate} `);
    });
    if (found) regions.push(definition.name);
  }
  return regions;
}

function slugify(value) {
  return cleanText(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '') || 'scheme';
}

function loadDataset(filePath = projectPath('data', 'updated_data.csv')) {
  const source = fs.readFileSync(filePath, 'utf8');
  const rows = parseCsv(source);
  if (rows.length < 2) throw new Error(`Dataset contains no records: ${filePath}`);

  const headers = rows[0].map(cleanText);
  const columns = headers
    .map((header, index) => ({ header, index, key: normalizeHeader(header) }))
    .filter(column => column.key && !/^unnamed9?$/.test(column.key));
  const columnIndex = new Map(columns.map(column => [column.key, column.index]));

  function value(row, key) {
    const index = columnIndex.get(normalizeHeader(key));
    return index === undefined ? '' : cleanText(row[index]);
  }

  const records = rows.slice(1).map(row => {
    const schemeName = value(row, 'scheme_name');
    const textForRegions = [
      schemeName,
      value(row, 'details'),
      value(row, 'eligibility'),
      value(row, 'application')
    ].join(' ');
    const tagsText = value(row, 'tags');
    const category = value(row, 'schemeCategory');
    return {
      slug: value(row, 'slug') || slugify(schemeName),
      scheme_name: schemeName,
      level: normalizeLevel(value(row, 'level')),
      schemeCategory: category,
      details: value(row, 'details'),
      benefits: value(row, 'benefits'),
      eligibility: value(row, 'eligibility'),
      application: value(row, 'application'),
      documents: value(row, 'documents'),
      tags: tagsText ? tagsText.split(/[;,|]/).map(cleanText).filter(Boolean) : [],
      regions: extractRegions(textForRegions)
    };
  }).filter(record => record.scheme_name);

  if (records.length !== 3400) {
    throw new Error(`Expected 3400 dataset records; loaded ${records.length} from ${filePath}`);
  }
  return records;
}

module.exports = {
  REGION_DEFINITIONS,
  cleanText,
  extractRegions,
  loadDataset,
  normalizeLevel,
  parseCsv,
  slugify
};

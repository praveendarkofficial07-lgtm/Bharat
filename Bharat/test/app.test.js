const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { after, before, test } = require('node:test');
const { REGION_DEFINITIONS, loadDataset, parseCsv, cleanText, extractRegions } = require('../lib/dataset');
const { createLocalizedSummary, expandRegionalQuery } = require('../lib/localization');
const { projectPath } = require('../lib/paths');
const { buildSearchIndex, searchDataset, MIN_CONFIDENCE } = require('../lib/search');
const { createServer, dataset } = require('../server');
const serverlessHandler = require('../api');
const catchAllHandler = require('../api/[...path]');
const { LanguageDetector, SCHEDULED_INDIAN_LANGUAGES } = require('../public/js/language-detector');
const { I18N, getLocalized, KEYS } = require('../public/js/i18n');
const { ClientNLP } = require('../public/js/nlp-parser');
const { DialogEngine } = require('../public/js/dialog-engine');
const { SpeechController, VOICE_PROFILES, prepareTextForSpeech, resolveVoice, splitSpeechText } = require('../public/js/speech');
const { clearTranslationCache, translateLocally, translateQueryToEnglish, translateRecords, translateText } = require('../lib/translator');

const records = loadDataset();
const index = buildSearchIndex(records);
let server;
let origin;

before(async () => {
  server = createServer({ translationOptions: { apiKey: '' } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

test('CSV parser cleans BOM, quoted commas, newlines and optional empty values', () => {
  const rows = parseCsv('\uFEFFname,application,documents,tags\r\n"Scheme, A","Step 1\r\nStep 2",,\r\n');
  assert.deepEqual(rows, [
    ['name', 'application', 'documents', 'tags'],
    ['Scheme, A', 'Step 1\r\nStep 2', '', '']
  ]);
  assert.equal(cleanText('\uFEFF  one \n  two\t'), 'one two');
});

test('loads and normalizes all 3,400 dataset rows', () => {
  assert.equal(records.length, 3400);
  assert.equal(dataset.length, 3400);
  for (const record of records) {
    assert.ok(record.slug);
    assert.ok(record.scheme_name);
    assert.ok(['Central', 'State'].includes(record.level));
    assert.equal(typeof record.application, 'string');
    assert.equal(typeof record.documents, 'string');
    assert.ok(Array.isArray(record.tags));
    assert.ok(Array.isArray(record.regions));
    assert.ok(!Object.hasOwn(record, 'unnamed9'));
    assert.doesNotMatch(JSON.stringify(record), /\uFEFF/);
  }
});

test('resolves the dataset from the project root when the working directory differs', () => {
  const expectedDatasetPath = path.join(__dirname, '..', 'data', 'updated_data.csv');
  assert.equal(projectPath('data', 'updated_data.csv'), expectedDatasetPath);

  const datasetModule = path.join(__dirname, '..', 'lib', 'dataset.js');
  const result = spawnSync(process.execPath, [
    '-e',
    `process.chdir('/tmp'); process.stdout.write(String(require(${JSON.stringify(datasetModule)}).loadDataset().length));`
  ], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '3400');
});

test('exports a Vercel-compatible request handler', async () => {
  assert.equal(typeof serverlessHandler, 'function');
  assert.equal(typeof catchAllHandler, 'function');

  for (const handler of [serverlessHandler, catchAllHandler]) {
    let statusCode;
    let responseBody;
    await handler(
      { method: 'GET', url: '/api/health', headers: {} },
      {
        writeHead(status, headers) {
          statusCode = status;
          assert.match(headers['Content-Type'], /application\/json/);
        },
        end(body) {
          responseBody = body;
        }
      }
    );
    assert.equal(statusCode, 200);
    assert.deepEqual(JSON.parse(responseBody), { status: 'ok', records: 3400 });
  }

  let statusCode;
  let responseBody;
  await serverlessHandler(
    { method: 'GET', url: '/', headers: {} },
    {
      writeHead(status) {
        statusCode = status;
      },
      end(body) {
        responseBody = body;
      }
    }
  );
  assert.equal(statusCode, 200);
  assert.match(responseBody.toString(), /Swara/);

  await serverlessHandler(
    { method: 'GET', url: `/api/search?q=${encodeURIComponent('PM Kisan benefits')}`, headers: {} },
    {
      writeHead(status, headers) {
        statusCode = status;
        assert.match(headers['Content-Type'], /application\/json/);
      },
      end(body) {
        responseBody = body;
      }
    }
  );
  assert.equal(statusCode, 200);
  assert.ok(JSON.parse(responseBody).results.length > 0);
});

test('Vercel config uses a schema-valid include glob and routes requests to the handler', () => {
  const vercelConfig = require('../vercel.json');
  assert.deepEqual(vercelConfig.rewrites, [
    { source: '/(.*)', destination: '/api/index.js' }
  ]);
  assert.equal(vercelConfig.functions['api/index.js'].includeFiles, '{data,public}/**');
});

test('extracts state cues in source text and supported scripts', () => {
  assert.deepEqual(extractRegions('Applicant must be a resident of Tamil Nadu.'), ['Tamil Nadu']);
  assert.deepEqual(extractRegions('பயனாளி தமிழ்நாட்டில் வசிக்க வேண்டும்'), ['Tamil Nadu']);
  assert.deepEqual(extractRegions('आवेदक बिहार का निवासी होना चाहिए'), ['Bihar']);
  assert.deepEqual(extractRegions('ಮಹಾರಾಷ್ಟ್ರ ರೈತರಿಗೆ ಸಹಾಯ'), ['Maharashtra']);
  assert.deepEqual(extractRegions('കേരളം പദ്ധതി'), ['Kerala']);
  assert.deepEqual(extractRegions('ਪੰਜਾਬ ਵਿੱਚ ਯੋਜਨਾ'), ['Punjab']);
  assert.equal(REGION_DEFINITIONS.length, 36);
  for (const region of REGION_DEFINITIONS) {
    assert.ok(extractRegions(region.aliases[0]).includes(region.name), region.name);
  }
});

test('maps welfare search terms in every Scheduled Indian Language', () => {
  const examples = {
    as: 'কৃষক', bn: 'কৃষক', brx: 'कृषक', doi: 'किसान', gu: 'ખેડૂત', hi: 'किसान',
    kn: 'ರೈತ', ks: 'کسان', gom: 'शेतकार', mai: 'किसान', ml: 'കർഷകൻ',
    mni: 'ꯂꯧꯃꯤ', mr: 'शेतकरी', ne: 'किसान', or: 'କୃଷକ', pa: 'ਕਿਸਾਨ',
    sa: 'कृषक', sat: 'ᱪᱟᱥᱤ', sd: 'آبادگار', ta: 'விவசாயி', te: 'రైతు', ur: 'کسان'
  };
  assert.equal(Object.keys(SCHEDULED_INDIAN_LANGUAGES).length, 23);
  assert.equal(Object.keys(examples).length, 22);
  for (const [code, query] of Object.entries(examples)) {
    assert.match(expandRegionalQuery(query), /agriculture farmer/i, `${code}: ${query}`);
  }
});

test('maps regional queries across welfare categories and preserves state and Central scope', () => {
  const queries = [
    ['தமிழ்நாடு மாணவர் உதவித்தொகை', 'Tamil Nadu', /Education|Scholarship/i],
    ['प्रधानमंत्री आवास योजना', null, /Housing|Shelter/i],
    ['తెలంగాణ రైతు పథకం', 'Telangana', /Agriculture/i],
    ['ગુજરાતી મહિલા સહાય', null, /Women|Child/i],
    ['বৃদ্ধ পেনশন', null, /Pension|Social welfare/i],
    ['மருத்துவமனை உதவி', null, /Health/i]
  ];
  for (const [query, region, category] of queries) {
    const result = searchDataset(records, index, query, { limit: 12 });
    assert.ok(result.results.length > 0, query);
    assert.match(result.results[0].schemeCategory, category, query);
    if (region) {
      assert.deepEqual(result.regions, [region]);
      assert.ok(result.results.every(record => record.level === 'Central' || !record.regions.length || record.regions.includes(region)), query);
    }
  }

  const scopedRecords = [
    { slug: 'tn-farmer', scheme_name: 'Tamil Nadu Farmer Support', level: 'State', regions: ['Tamil Nadu'], schemeCategory: 'Agriculture', tags: ['farmer'] },
    { slug: 'mh-farmer', scheme_name: 'Maharashtra Farmer Support', level: 'State', regions: ['Maharashtra'], schemeCategory: 'Agriculture', tags: ['farmer'] },
    { slug: 'central-farmer', scheme_name: 'Central Farmer Support', level: 'Central', regions: [], schemeCategory: 'Agriculture', tags: ['farmer'] }
  ];
  const scopedIndex = buildSearchIndex(scopedRecords);
  const tamilNadu = searchDataset(scopedRecords, scopedIndex, 'தமிழ்நாடு விவசாயி');
  assert.deepEqual(tamilNadu.regions, ['Tamil Nadu']);
  assert.equal(tamilNadu.results[0].slug, 'tn-farmer');
  assert.ok(tamilNadu.results.every(record => record.level === 'Central' || record.regions.includes('Tamil Nadu')));
  const maharashtra = searchDataset(records, index, 'महाराष्ट्र शेतकरी योजना');
  assert.deepEqual(maharashtra.regions, ['Maharashtra']);
  assert.ok(maharashtra.results.length > 0);
  assert.ok(maharashtra.results.every(record => record.level === 'Central' || !record.regions.length || record.regions.includes('Maharashtra')));
  const central = searchDataset(scopedRecords, scopedIndex, 'மத்திய விவசாயி');
  assert.equal(central.level, 'Central');
  assert.deepEqual(central.results.map(record => record.slug), ['central-farmer']);
});

test('detects native scripts, Romanized phrases, and avoids English stopword pollution', () => {
  const examples = [
    ['অসমীয়া ভাষা', 'as'],
    ['আমি কৃষক ফসলের সাহায্য চাই', 'bn'],
    ['बड़ो भाषा', 'brx'],
    ['डोगरी भाषा', 'doi'],
    ['ગુજરાતી ભાષા', 'gu'],
    ['हिन्दी भाषा', 'hi'],
    ['ಕನ್ನಡ ಭಾಷೆ', 'kn'],
    ['کٲشُر چھِ', 'ks'],
    ['कोंकणी भाषा', 'gom'],
    ['मैथिली भाषा', 'mai'],
    ['മലയാളം ഭാഷ', 'ml'],
    ['నేను రైతును నాకు పంట సహాయం కావాలి', 'te'],
    ['நான் விவசாயி எனக்கு பயிர் உதவி வேண்டும்', 'ta'],
    ['ꯃꯩꯇꯩꯂꯣꯟ ꯂꯧꯃꯤ', 'mni'],
    ['मराठी भाषा', 'mr'],
    ['नेपाली भाषा', 'ne'],
    ['ଓଡ଼ିଆ ଭାଷା', 'or'],
    ['ਪੰਜਾਬੀ ਭਾਸ਼ਾ', 'pa'],
    ['संस्कृतम् भाषा', 'sa'],
    ['ᱥᱟᱱᱛᱟᱲᱤ ᱪᱟᱥᱤ', 'sat'],
    ['سنڌي ٻولي', 'sd'],
    ['اردو زبان', 'ur'],
    ['vivasayi naan enakku payir udhavi venum', 'ta'],
    ['rythu naku panta sahayam kavali', 'te'],
    ['raitha nanage bele sahaya beku', 'kn'],
    ['karshakan enikku krishi sahayam venam', 'ml'],
    ['krixok mok xohay lage', 'as'],
    ['krishak amar chas sahaye chai', 'bn'],
    ['mujhe kisan yojana chahiye', 'hi'],
    ['shetkari mala sheti madat pahije', 'mr'],
    ['khedut mane kheti sahay joie', 'gu'],
    ['kisan mainu kheti madad chahida', 'pa'],
    ['chasi mote chasa darkar', 'or'],
    ['aapki madad darkhwast kijiye', 'ur'],
    ['Mera naam Praveen', 'hi'],
    ['namaste', 'hi'],
    ['vanakkam', 'ta'],
    ['epdi', 'ta'],
    ['I am a small farmer seeking government scholarship and assistance', 'en'],
    ['i we my me am is are the', 'en']
  ];
  assert.equal(Object.keys(SCHEDULED_INDIAN_LANGUAGES).length, 23);
  for (const [phrase, expected] of examples) {
    assert.equal(LanguageDetector.detect(phrase).code, expected, phrase);
  }
});

test('localizes interface and speech error messages for every supported language', () => {
  for (const code of Object.keys(SCHEDULED_INDIAN_LANGUAGES)) {
    assert.equal(Object.keys(I18N[code]).length, KEYS.length);
    for (const key of ['idle', 'listening', 'thinking', 'speaking', 'error', 'retry', 'sourceNotice', 'conversation', 'identity', 'thanks', 'refine']) {
      assert.ok(getLocalized(code, key), `${code}.${key}`);
    }
    for (const key of ['noSpeech', 'permission', 'audio', 'unsupported', 'network', 'language', 'manualLock', 'autoDetect', 'voiceLimited', 'retryVoice', 'selectedLanguage', 'theme', 'lightMode', 'darkMode', 'interimTranscript', 'finalTranscript', 'searchHelp', 'clarifyScope']) {
      assert.ok(getLocalized(code, key), `${code}.${key}`);
    }
    assert.ok(getLocalized(code, 'stopSpeaking'), `${code}.stopSpeaking`);
    assert.ok(getLocalized(code, 'voiceUnavailable').includes('{language}'), `${code}.voiceUnavailable`);
    assert.ok(getLocalized(code, 'voiceFallback'), `${code}.voiceFallback`);
  }
});

test('offline translation preserves untranslated prose and never phonetic-transliterates English', async () => {
  const source = 'The following benefits are provided to students from standard 1 to 12, courses like BA, B.Com, B.Sc, MBBS and Engineering.';
  assert.equal(translateLocally(source, 'en'), source);
  for (const code of Object.keys(SCHEDULED_INDIAN_LANGUAGES).filter(language => language !== 'en')) {
    assert.equal(translateLocally(source, code), source, `${code} should preserve untranslated source prose`);
  }
  assert.equal(translateLocally('  \uFEFF**Dataset source: English** PM-KISAN  ', 'ta'), 'PM-KISAN');
  assert.equal(translateLocally('Agriculture', 'ta'), 'விவசாயம்');

  clearTranslationCache();
  const localized = await translateRecords([{
    scheme_name: 'PM Kisan Samman Nidhi',
    schemeCategory: 'Agriculture',
    details: 'Government scheme for farmers.',
    benefits: 'Financial assistance of ₹ 6,000 per year.',
    eligibility: 'Farmers with land.',
    documents: 'Identity document',
    application: 'Apply online.',
    level: 'Central',
    regions: ['Tamil Nadu'],
    tags: ['Farmer']
  }], 'ta', { apiKey: '' });
  assert.equal(localized[0].scheme_name, 'PM Kisan Samman Nidhi');
  assert.equal(localized[0].details, 'Government scheme for farmers.');
  assert.equal(localized[0].regions[0], 'Tamil Nadu');
  assert.match(localized[0].summary.text, /மத்திய அரசு/);
  assert.match(localized[0].summary.text, /விவசாயிகள்/);
  assert.match(localized[0].summary.text, /₹ 6,000/);
});

test('localized summary templates cover all 22 Indian languages', () => {
  const scripts = {
    as: '\\u0980-\\u09FF', bn: '\\u0980-\\u09FF', brx: '\\u0900-\\u097F', doi: '\\u0900-\\u097F',
    gu: '\\u0A80-\\u0AFF', hi: '\\u0900-\\u097F', kn: '\\u0C80-\\u0CFF', ks: '\\u0600-\\u06FF',
    gom: '\\u0900-\\u097F', mai: '\\u0900-\\u097F', ml: '\\u0D00-\\u0D7F', mni: '\\uABC0-\\uABFF',
    mr: '\\u0900-\\u097F', ne: '\\u0900-\\u097F', or: '\\u0B00-\\u0B7F', pa: '\\u0A00-\\u0A7F',
    sa: '\\u0900-\\u097F', sat: '\\u1C50-\\u1C7F', sd: '\\u0600-\\u06FF', ta: '\\u0B80-\\u0BFF',
    te: '\\u0C00-\\u0C7F', ur: '\\u0600-\\u06FF'
  };
  const record = {
    scheme_name: 'Student Support',
    level: 'State',
    regions: ['Tamil Nadu'],
    schemeCategory: 'Education & Learning',
    tags: ['College Students'],
    details: 'Support for college students.',
    benefits: 'Financial assistance of ₹ 1,800 – ₹ 2,00,000.',
    eligibility: 'College students are eligible.',
    documents: 'Aadhaar Card, Income Certificate, Bonafide Certificate, Marksheet, Bank Passbook',
    application: 'Apply online at https://example.gov.in/apply'
  };
  for (const language of Object.keys(SCHEDULED_INDIAN_LANGUAGES).filter(code => code !== 'en')) {
    const summary = createLocalizedSummary(record, language);
    assert.ok(summary.text, `${language} should have a summary template`);
    assert.match(summary.text, new RegExp(`[${scripts[language]}]`), `${language} summary should use its native script`);
    assert.match(summary.text, /₹ 1,800/);
    assert.equal(summary.documents.length, 5);
    assert.match(summary.application, /https:\/\/example\.gov\.in\/apply/);
    assert.doesNotMatch(summary.text, /(?:^|\s)(?:தெ|அரெ|பரொவிடெட|கெளரஸெஸ)(?:\s|$)/u);
  }
});

test('Tamil, Hindi, Telugu, Bengali and Marathi API responses use clean localized summaries', async () => {
  const cases = [
    ['ta', /\p{Script=Tamil}/u],
    ['hi', /\p{Script=Devanagari}/u],
    ['te', /\p{Script=Telugu}/u],
    ['bn', /\p{Script=Bengali}/u],
    ['mr', /\p{Script=Devanagari}/u]
  ];
  const phoneticFragments = /(?:^|\s)(?:தெ|அரெ|பரொவிடெட|கெளரஸெஸ|द फॉलोविंग|అరె|পরোভিদেদ)(?:\s|$)/iu;
  for (const [language, scriptPattern] of cases) {
    const response = await fetch(`${origin}/api/search?q=${encodeURIComponent('PM Kisan benefits')}&lang=${language}`);
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.ok(result.results.length, `${language} should return matched records`);
    const scheme = result.results[0];
    assert.ok(scheme.summary?.text, `${language} should include a localized structured summary`);
    assert.match(scheme.summary.text, scriptPattern, `${language} summary should use its native script`);
    assert.doesNotMatch(JSON.stringify(scheme), phoneticFragments, `${language} must not contain phonetic English transliteration`);
    assert.ok(scheme.scheme_name, 'scheme titles should remain readable');

    const engine = new DialogEngine({ endpoint: `${origin}/api/search` });
    engine.setLanguage(language);
    const reply = await engine.processTurn('PM Kisan benefits');
    assert.match(reply.answer, scriptPattern, `${language} spoken answer should use its native script`);
    assert.doesNotMatch(reply.answer, phoneticFragments, `${language} spoken answer must not contain phonetic English transliteration`);
  }
});

test('optional translation provider is cached and falls back cleanly when unavailable', async () => {
  clearTranslationCache();
  let calls = 0;
  const providerOptions = {
    apiKey: 'test-key',
    endpoint: 'https://translation.invalid',
    fetch: async (_url, request) => {
      calls++;
      const body = JSON.parse(request.body);
      assert.equal(body.target_language_code, 'ta-IN');
      return { ok: true, json: async () => ({ translated_text: 'வழங்குநர் மொழிபெயர்ப்பு' }) };
    }
  };
  assert.equal(await translateText('Unique provider test sentence', 'ta', providerOptions), 'வழங்குநர் மொழிபெயர்ப்பு');
  assert.equal(await translateText('Unique provider test sentence', 'ta', providerOptions), 'வழங்குநர் மொழிபெயர்ப்பு');
  assert.equal(calls, 1);

  clearTranslationCache();
  calls = 0;
  await translateText('Long translation chunk '.repeat(100), 'ta', providerOptions);
  assert.ok(calls > 1);

  clearTranslationCache();
  const warnings = [];
  const fallback = await translateText('A separate provider fallback sentence', 'ta', {
    apiKey: 'test-key',
    endpoint: 'https://translation.invalid',
    fetch: async () => { throw new Error('offline'); },
    logger: { warn: (...args) => warnings.push(args) }
  });
  assert.equal(fallback, 'A separate provider fallback sentence');
  assert.equal(warnings.length, 1);
});

test('speech recognition uses the selected locale and reports retryable network failures', () => {
  const previous = global.SpeechRecognition;
  const states = [];
  const errors = [];
  class MockRecognition {
    start() { this.onstart(); }
    stop() {}
    abort() {}
  }
  global.SpeechRecognition = MockRecognition;
  try {
    const speech = new SpeechController({ onState: state => states.push(state), onError: error => errors.push(error) });
    speech.setLanguage('ta', 'ta-IN');
    speech.startListening();
    assert.equal(speech.recognition.lang, 'ta-IN');
    assert.equal(speech.recognition.continuous, true);
    assert.equal(speech.recognition.interimResults, true);
    speech.recognition.onerror({ error: 'network' });
    assert.deepEqual(errors, ['network']);
    assert.ok(states.includes('listening'));
    assert.ok(states.includes('error'));
  } finally {
    if (previous === undefined) delete global.SpeechRecognition;
    else global.SpeechRecognition = previous;
  }
});

test('speech transcript separates interim text and enters processing on explicit send', () => {
  const previous = global.SpeechRecognition;
  const states = [];
  const transcripts = [];
  const turns = [];
  class MockRecognition {
    start() { this.onstart(); }
    stop() {}
    abort() {}
  }
  global.SpeechRecognition = MockRecognition;
  try {
    const speech = new SpeechController({
      onState: state => states.push(state),
      onTranscript: (text, metadata) => transcripts.push({ text, metadata }),
      onTurn: text => turns.push(text)
    });
    speech.setLanguage('hi', 'hi-IN');
    speech.startListening();
    speech.recognition.onresult({
      results: [
        { 0: { transcript: 'namaste' }, isFinal: true },
        { 0: { transcript: 'duniya' }, isFinal: false }
      ]
    });
    assert.deepEqual(transcripts.at(-1), {
      text: 'namaste duniya',
      metadata: { final: false, interim: 'duniya' }
    });
    speech.recognition.onresult({
      results: [
        { 0: { transcript: 'namaste' }, isFinal: true },
        { 0: { transcript: 'duniya' }, isFinal: true }
      ]
    });
    assert.equal(transcripts.at(-1).metadata.final, true);
    speech.stopListening();
    assert.deepEqual(turns, ['namaste duniya']);
    assert.ok(states.includes('processing'));
  } finally {
    if (previous === undefined) delete global.SpeechRecognition;
    else global.SpeechRecognition = previous;
  }
});

test('voice resolver matches canonical, regional, name-based and alias locales across all languages', () => {
  assert.equal(Object.keys(VOICE_PROFILES).length, Object.keys(SCHEDULED_INDIAN_LANGUAGES).length);
  for (const [code, profile] of Object.entries(VOICE_PROFILES)) {
    const voice = { name: profile.names[0], lang: profile.locale };
    assert.equal(resolveVoice([voice], code, profile.locale), voice, `${code} exact locale`);
    const prefixVoice = { name: `Local ${profile.names[0]} voice`, lang: `${profile.locale.split('-')[0]}-XX` };
    assert.equal(resolveVoice([prefixVoice], code, profile.locale), prefixVoice, `${code} primary-language match`);
  }
  const exactRemote = { name: 'Cloud Tamil', lang: 'ta-IN', localService: false };
  const exactLocal = { name: 'Tamil Local', lang: 'ta-IN', localService: true };
  assert.equal(resolveVoice([exactRemote, exactLocal], 'ta', 'ta-IN'), exactLocal);
  const nameMatched = { name: 'Tamil Speech', lang: 'und' };
  assert.equal(resolveVoice([nameMatched], 'ta', 'ta-IN'), nameMatched);
  assert.equal(resolveVoice([{ lang: 'en-US' }], 'ta', 'ta-IN'), null);
  assert.equal(resolveVoice([{ lang: 'kok-IN' }], 'gom', 'gom-IN').lang, 'kok-IN');
});

test('speech sanitizer removes awkward symbols and chunks long spoken text', () => {
  const sanitized = prepareTextForSpeech(
    'Read https://example.gov.in/path • ₹1,800 / *documents* | Rs. 2,000/-!!',
    'ta'
  );
  assert.doesNotMatch(sanitized, /https?:|example\.gov|[₹•*|/]/u);
  assert.match(sanitized, /1,800 ரூபாய்/u);
  assert.match(sanitized, /2,000 ரூபாய்/u);
  const chunks = splitSpeechText(`${'A useful sentence for speaking. '.repeat(30)}`);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every(chunk => chunk.length <= 220));
  assert.equal(chunks.join(' ').replace(/\s+/g, ' '), `${'A useful sentence for speaking. '.repeat(30)}`.trim());
});

test('speech synthesis discovers voices synchronously, on voiceschanged, and by polling', async () => {
  const previousSynthesis = global.speechSynthesis;
  const previousUtterance = global.SpeechSynthesisUtterance;
  const spoken = [];
  const voices = [];
  let voicesChanged;
  class MockUtterance {
    constructor(text) { this.text = text; }
  }
  global.SpeechSynthesisUtterance = MockUtterance;
  global.speechSynthesis = {
    cancel() {},
    getVoices: () => voices,
    addEventListener: (event, listener) => {
      if (event === 'voiceschanged') voicesChanged = listener;
    },
    speak: utterance => { spoken.push(utterance); }
  };
  try {
    const speech = new SpeechController({ voiceTimeoutMs: 80, voicePollMs: 5 });
    speech.setLanguage('ta', 'ta-IN');
    const changedPromise = speech.speak('தமிழ்');
    setTimeout(() => {
      voices.push({ name: 'Tamil local', lang: 'ta-IN', localService: true });
      voicesChanged();
    }, 5);
    assert.equal(await changedPromise, true);
    assert.equal(spoken[0].lang, 'ta-IN');
    assert.equal(spoken[0].voice.lang, 'ta-IN');
    assert.equal(spoken[0].rate, 0.94);
    assert.equal(spoken[0].pitch, 1);

    voices.splice(0, voices.length, { name: 'English', lang: 'en-US' });
    speech.setLanguage('en', 'en-IN');
    assert.equal(await speech.speak('English answer'), true);
    assert.equal(spoken[1].lang, 'en-US');
    assert.equal(spoken[1].rate, 1);

    voices.splice(0, voices.length);
    voices.push({ name: 'Hindi', lang: 'hi-IN' });
    speech.setLanguage('hi', 'hi-IN');
    assert.equal(await speech.speak('नमस्ते'), true);
    assert.equal(spoken[2].lang, 'hi-IN');

    voices.splice(0, voices.length);
    speech.setLanguage('brx', 'brx-IN');
    const unavailable = [];
    speech.onVoiceUnavailable = code => unavailable.push(code);
    assert.equal(await speech.speak('Bodo text'), false);
    assert.deepEqual(unavailable, ['brx']);

    voices.splice(0, voices.length);
    speech.setLanguage('te', 'te-IN');
    setTimeout(() => voices.push({ name: 'Telugu', lang: 'te-IN' }), 5);
    assert.equal(await speech.speak('తెలుగు'), true);
    assert.equal(spoken.at(-1).lang, 'te-IN');

    const firstChunkIndex = spoken.length;
    await speech.speak('First sentence. Second sentence.');
    spoken[firstChunkIndex].onend();
    assert.equal(spoken[firstChunkIndex + 1].text, 'Second sentence.');
    spoken[firstChunkIndex].onend();
    assert.equal(spoken.length, firstChunkIndex + 2, 'duplicate end events must not advance the queue');
    spoken[firstChunkIndex + 1].onend();
    assert.equal(speech.isSpeechActive(), false);
  } finally {
    if (previousSynthesis === undefined) delete global.speechSynthesis;
    else global.speechSynthesis = previousSynthesis;
    if (previousUtterance === undefined) delete global.SpeechSynthesisUtterance;
    else global.SpeechSynthesisUtterance = previousUtterance;
  }
});

test('Stop Speaking and listening invalidate pending chunks and stale synthesis events', async () => {
  const previousSynthesis = global.speechSynthesis;
  const previousUtterance = global.SpeechSynthesisUtterance;
  const previousRecognition = global.SpeechRecognition;
  let cancelCalls = 0;
  const utterances = [];
  class MockUtterance {
    constructor(text) { this.text = text; }
  }
  class MockRecognition {
    start() { this.onstart(); }
    stop() {}
    abort() {}
  }
  global.SpeechSynthesisUtterance = MockUtterance;
  global.SpeechRecognition = MockRecognition;
  global.speechSynthesis = {
    speaking: false,
    pending: false,
    cancel() {
      cancelCalls++;
      this.speaking = false;
      this.pending = false;
    },
    getVoices: () => [{ lang: 'en-IN' }],
    speak(utterance) { utterances.push(utterance); }
  };
  try {
    const states = [];
    const speech = new SpeechController({ onState: state => states.push(state) });
    speech.setLanguage('en', 'en-IN');
    await speech.speak('First sentence. Second sentence.');
    const staleUtterance = utterances[0];
    assert.equal(speech.isSpeechActive(), true);
    global.speechSynthesis.pending = true;
    assert.equal(speech.isSpeechActive(), true);

    const callsBeforeStop = cancelCalls;
    speech.cancelSpeech();
    assert.equal(speech.isSpeechActive(), false);
    assert.equal(speech.speaking, false);
    assert.equal(cancelCalls, callsBeforeStop + 1);
    assert.equal(states.at(-1), 'idle');
    staleUtterance.onend();
    assert.equal(utterances.length, 1, 'stale onend must not enqueue another chunk');

    await speech.speak('Another answer');
    const callsBeforeListening = cancelCalls;
    speech.startListening();
    assert.equal(speech.isSpeechActive(), false);
    assert.equal(speech.running, true);
    assert.equal(cancelCalls, callsBeforeListening + 1);
    speech.stopListening();
  } finally {
    if (previousSynthesis === undefined) delete global.speechSynthesis;
    else global.speechSynthesis = previousSynthesis;
    if (previousUtterance === undefined) delete global.SpeechSynthesisUtterance;
    else global.SpeechSynthesisUtterance = previousUtterance;
    if (previousRecognition === undefined) delete global.SpeechRecognition;
    else global.SpeechRecognition = previousRecognition;
  }
});

test('recognizes the asked intent and searches without inventing a default need', () => {
  assert.equal(ClientNLP.detectIntent('What documents do I need for PM Kisan?'), 'documents');
  assert.equal(ClientNLP.detectIntent('How do I apply for PM Kisan?'), 'application');
  assert.equal(ClientNLP.detectIntent('Am I eligible for this scheme?'), 'eligibility');
  assert.equal(ClientNLP.detectIntent('hello'), 'conversation');
  assert.equal(ClientNLP.detectIntent('hello there'), 'conversation');
  assert.equal(ClientNLP.detectIntent('how are you'), 'conversation');
  assert.equal(ClientNLP.detectIntent('what can you do'), 'conversation');
  assert.equal(ClientNLP.detectIntent('what can I ask'), 'conversation');
  assert.equal(ClientNLP.detectIntent('good morning'), 'conversation');
  assert.equal(ClientNLP.detectIntent('Mera naam Praveen'), 'conversation');
  assert.equal(ClientNLP.detectIntent('who are you'), 'conversation');
  assert.equal(ClientNLP.detectIntent('thank you'), 'conversation');
  assert.equal(ClientNLP.getConversationType('who are you'), 'identity');
  assert.equal(ClientNLP.getConversationType('thank you'), 'thanks');
  assert.equal(ClientNLP.parse('hello').role, undefined);

  const documentResults = searchDataset(records, index, 'What documents do I need for PM-KISAN?');
  assert.equal(documentResults.intent, 'documents');
  assert.equal(documentResults.results[0].slug, 'pm-kisan');
  const tamilResults = searchDataset(records, index, 'PM கிசான் நன்மைகள் என்ன');
  assert.equal(tamilResults.intent, 'benefits');
  assert.equal(tamilResults.results[0].slug, 'pm-kisan');
  const hindiResults = searchDataset(records, index, 'मुझे किसानों के लिए लाभ बताइए');
  assert.equal(hindiResults.intent, 'benefits');
  assert.equal(hindiResults.broad, true);
  assert.equal(hindiResults.needsClarification, true);
  assert.ok(hindiResults.results.length > 0);
  assert.ok(hindiResults.results.every(record => /Agriculture/i.test(record.schemeCategory)));
  const regionalResults = searchDataset(records, index, 'Tamil Nadu farmer benefits');
  assert.deepEqual(regionalResults.regions, ['Tamil Nadu']);
  assert.ok(regionalResults.results.every(record => record.level === 'Central' || !record.regions.length || record.regions.includes('Tamil Nadu')));

  const greeting = searchDataset(records, index, 'hello');
  assert.equal(greeting.intent, 'conversation');
  assert.equal(greeting.results.length, 0);
  const introduction = searchDataset(records, index, 'Mera naam Praveen');
  assert.equal(introduction.intent, 'conversation');
  assert.equal(introduction.results.length, 0);
  assert.equal(searchDataset(records, index, 'Praveen').results.length, 0);

  const housing = searchDataset(records, index, 'What government housing schemes help families build or get a home?', { limit: 20 });
  assert.ok(housing.results.length > 0);
  assert.ok(housing.confidence >= MIN_CONFIDENCE);
  assert.ok(housing.results.some(record => record.slug === 'pmay-g' || record.slug === 'pmay-u'));
  assert.ok(housing.results.every(record => /Housing|Shelter/i.test(record.schemeCategory)));
  assert.ok(housing.results.every(record => !/rehabilitation|homestays?|hostels?|shelter home/i.test(record.scheme_name)));

  const romanizedHindi = searchDataset(records, index, 'ghar banane ke liye yojana', { limit: 8 });
  assert.ok(romanizedHindi.results.length > 0);
  assert.ok(romanizedHindi.results.every(record => /Housing|Shelter/i.test(record.schemeCategory)));
  assert.ok(!romanizedHindi.results.some(record => record.slug === 'ghpklsy'));
  assert.equal(LanguageDetector.detect('ghar banane ke liye yojana').code, 'hi');

  const romanizedTamil = searchDataset(records, index, 'veedu kattuvatharku thittam', { limit: 8 });
  assert.ok(romanizedTamil.results.length > 0);
  assert.equal(LanguageDetector.detect('veedu kattuvatharku thittam').code, 'ta');
  const romanizedTelugu = searchDataset(records, index, 'illu nirmanam pathakam', { limit: 8 });
  assert.ok(romanizedTelugu.results.length > 0);
  assert.equal(LanguageDetector.detect('illu nirmanam pathakam').code, 'te');

  const loans = searchDataset(records, index, 'housing loan schemes', { limit: 8 });
  assert.ok(loans.results.length > 0);
  assert.ok(loans.results.every(record => /loan|credit|advance|mortgage/i.test(record.scheme_name)));
  const rent = searchDataset(records, index, 'house rent assistance', { limit: 8 });
  assert.ok(rent.results.length > 0);
  assert.ok(rent.results.every(record => /rent/i.test(record.scheme_name)));

  const widows = searchDataset(records, index, 'pension for widows', { limit: 8 });
  assert.ok(widows.results.length > 0);
  assert.ok(widows.results.some(record => /widow/i.test([record.scheme_name, record.details, record.eligibility].join(' '))));
  assert.ok(!widows.results.some(record => /vivah|nikah|marriage/i.test(record.scheme_name)));

  const unmatched = searchDataset(records, index, 'unicorn assistance for a moon colony');
  assert.equal(unmatched.results.length, 0);
  assert.equal(unmatched.lowConfidence, true);
  assert.equal(unmatched.confidence, 0);
  for (const query of ['pizza recipe', 'xkcd999']) {
    assert.deepEqual(searchDataset(records, index, query).results, []);
  }
});

test('college and training requests rank higher-education schemes above school-only schemes', () => {
  const educationRecords = [
    {
      slug: 'school-only',
      scheme_name: 'School Scholarship for Class 1 to 12',
      level: 'Central',
      schemeCategory: 'Education & Learning',
      tags: ['Student', 'School Scholarship'],
      details: 'Scholarship for school students from class 1 to 12.',
      benefits: 'Financial assistance for school education.',
      eligibility: 'Students studying in school.',
      documents: 'Aadhaar Card',
      application: 'Apply online.'
    },
    {
      slug: 'college-training',
      scheme_name: 'College Student Skill Training Support',
      level: 'Central',
      schemeCategory: 'Education & Learning, Skills & Employment',
      tags: ['College Students', 'Skill Training'],
      details: 'Support for college students attending skill training.',
      benefits: 'Financial assistance for higher education and training.',
      eligibility: 'College students.',
      documents: 'Aadhaar Card',
      application: 'Apply online.'
    }
  ];
  const query = 'கல்லூரி மாணவர்களுக்கு உதவி தொகை திட்டம் அல்லது பயிற்சி திட்டம்';
  const result = searchDataset(educationRecords, buildSearchIndex(educationRecords), query, { limit: 8 });
  assert.equal(result.results[0].slug, 'college-training');
  assert.ok(!result.results.some(record => record.slug === 'school-only'));
});

test('state and Central scope filters are strict and broad topics request clarification', () => {
  const stateNames = ['Tamil Nadu', 'Goa', 'Maharashtra', 'Uttar Pradesh'];
  const scopedRecords = [
    ...stateNames.map((state, index) => ({
      slug: `seasonal-crop-support-${index}`,
      scheme_name: `Seasonal Crop Support ${index}`,
      level: 'State',
      regions: [state],
      schemeCategory: 'Agriculture',
      tags: ['farmer'],
      details: 'Support for eligible cultivators.',
      benefits: 'Financial support.',
      eligibility: 'Farmers in the state.',
      documents: 'Identity proof.',
      application: 'Apply through the state portal.'
    })),
    {
      slug: 'national-crop-support',
      scheme_name: 'National Crop Support',
      level: 'Central',
      regions: [],
      schemeCategory: 'Agriculture',
      tags: ['farmer'],
      details: 'National support for eligible cultivators.',
      benefits: 'Financial support.',
      eligibility: 'Farmers across India.',
      documents: 'Identity proof.',
      application: 'Apply online.'
    }
  ];
  const scopedIndex = buildSearchIndex(scopedRecords);

  for (const [index, state] of stateNames.entries()) {
    const result = searchDataset(scopedRecords, scopedIndex, `${state} farmer schemes`, { limit: 8 });
    assert.deepEqual(result.regions, [state]);
    assert.equal(result.results[0].slug, `seasonal-crop-support-${index}`);
    assert.ok(result.results.every(record => record.level === 'Central' || record.regions.includes(state)));
  }

  const central = searchDataset(scopedRecords, scopedIndex, 'central farmer schemes');
  assert.ok(central.results.length > 0);
  assert.ok(central.results.every(record => record.level === 'Central'));

  const housingRecords = Array.from({ length: 5 }, (_, index) => ({
    slug: `family-home-support-${index}`,
    scheme_name: `Family Home Support ${index}`,
    level: 'Central',
    regions: [],
    schemeCategory: 'Housing & Shelter',
    tags: ['housing'],
    details: 'Assistance for families seeking a home.',
    benefits: 'Housing support.',
    eligibility: 'Eligible families.',
    documents: 'Identity proof.',
    application: 'Apply through the official portal.'
  }));
  const housingIndex = buildSearchIndex(housingRecords);
  const broadHousing = searchDataset(housingRecords, housingIndex, 'housing', { limit: 8 });
  assert.equal(broadHousing.broad, true);
  assert.equal(broadHousing.needsClarification, true);
  assert.equal(broadHousing.results.length, 3);
  assert.ok(broadHousing.results.every(record => /Housing/i.test(record.schemeCategory)));

  const unmatched = searchDataset(scopedRecords, scopedIndex, 'zzxqv blergh quantum');
  assert.deepEqual(unmatched.results, []);
  assert.equal(unmatched.lowConfidence, true);
  const genericScheme = searchDataset(records, index, 'scheme');
  assert.equal(genericScheme.genericOverview, true);
  assert.equal(genericScheme.needsClarification, true);
  assert.deepEqual(genericScheme.results, []);
});

test('conversation gets a localized reply without invoking scheme search', async () => {
  const engine = new DialogEngine();
  engine.setLanguage('hi');
  const previousFetch = global.fetch;
  global.fetch = async () => { throw new Error('conversation must not search schemes'); };
  try {
    const reply = await engine.processTurn('Mera naam Praveen');
    assert.equal(reply.intent, 'conversation');
    assert.equal(reply.results.length, 0);
    assert.match(reply.answer, /आपसे मिलकर अच्छा लगा/);
    assert.match(reply.answer, /किस सरकारी सेवा या योजना में मदद चाहिए/);

    const identity = await engine.processTurn('who are you');
    assert.match(identity.answer, /स्वरा/);
    const thanks = await engine.processTurn('thank you');
    assert.match(thanks.answer, /आपका स्वागत है/);
  } finally {
    global.fetch = previousFetch;
  }
});

test('dialog gives a concise localized summary and clarification for broad searches', async () => {
  const engine = new DialogEngine();
  engine.setLanguage('hi');
  const previousFetch = global.fetch;
  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      intent: 'lookup',
      confidence: 0.8,
      broad: true,
      needsClarification: true,
      results: Array.from({ length: 5 }, (_, index) => ({
        scheme_name: `आवास योजना ${index}`,
        details: 'ग्रामीण परिवारों के लिए आवास सहायता उपलब्ध है।',
        benefits: 'परिवार को आवास सहायता।'
      }))
    })
  });
  try {
    const reply = await engine.processTurn('housing');
    assert.equal(reply.needsClarification, true);
    assert.equal(reply.results.length, 3);
    assert.match(reply.answer, /आवास योजना 0/);
    assert.match(reply.answer, /किस राज्य, श्रेणी या लाभार्थी/);
    assert.ok(reply.answer.length < 280);
  } finally {
    global.fetch = previousFetch;
  }
});

test('dialog uses the detected language before requesting and directly answers benefits', async () => {
  const engine = new DialogEngine({ endpoint: `${origin}/api/search` });
  engine.setLanguage('ta');
  assert.throws(() => engine.setLanguage('not-a-language'), RangeError);
  const previousFetch = global.fetch;
  global.fetch = async () => {
    assert.equal(engine.languageCode, 'ta');
    return {
      ok: true,
      json: async () => ({
        intent: 'benefits',
        regions: [],
        level: '',
        results: [{ benefits: 'நேரடி நன்மை விளக்கம்', scheme_name: 'திட்டம்' }]
      })
    };
  };
  try {
    const reply = await engine.processTurn('benefits of a scheme');
    assert.equal(reply.intent, 'benefits');
    assert.match(reply.answer, /^பயன்கள்:/);
    assert.match(reply.answer, /நேரடி நன்மை விளக்கம்/);
    assert.doesNotMatch(reply.answer, /Dataset source|English/);

    global.fetch = async () => ({
      ok: true,
      json: async () => ({ intent: 'benefits', regions: [], level: '', results: [] })
    });
    const noMatch = await engine.processTurn('PM Kisan benefits');
    assert.equal(noMatch.results.length, 0);
    assert.match(noMatch.answer, /திட்டங்கள்/);
    assert.match(noMatch.answer, /எந்த மாநிலம்/);
  } finally {
    global.fetch = previousFetch;
  }
});

test('HTTP health, config, search, scheme, static and error routes work', async () => {
  const health = await fetch(`${origin}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok', records: 3400 });

  const config = await (await fetch(`${origin}/api/config`)).json();
  assert.equal(config.appName, 'Swara');
  assert.equal(config.records, 3400);
  assert.ok(Object.values(config.externalKeys).every(value => ['configured', 'key not set'].includes(value)));

  const response = await fetch(`${origin}/api/search?q=${encodeURIComponent('PM Kisan benefits')}`);
  assert.equal(response.status, 200);
  const search = await response.json();
  assert.equal(search.intent, 'benefits');
  assert.ok(search.results.length > 0);

  const englishSearch = await (await fetch(`${origin}/api/search?q=${encodeURIComponent('PM Kisan benefits')}&lang=en`)).json();
  assert.match(englishSearch.results[0].benefits, /[A-Za-z]/);
  const tamilSearch = await (await fetch(`${origin}/api/search?q=${encodeURIComponent('PM கிசான் நன்மைகள் என்ன')}&lang=ta`)).json();
  assert.equal(tamilSearch.results[0].slug, 'pm-kisan');
  for (const field of ['scheme_name', 'details', 'benefits', 'eligibility', 'documents', 'application', 'level']) {
    if (tamilSearch.results[0][field]) {
      assert.match(tamilSearch.results[0][field], /\p{Script=Tamil}/u, `${field} must be Tamil`);
      assert.doesNotMatch(tamilSearch.results[0][field], /Dataset source\s*:\s*English/i);
    }
  }
  assert.match(tamilSearch.results[0].benefits, /ஒவ்வொரு நான்கு மாதங்களுக்கும்/);
  assert.match(tamilSearch.results[0].details, /இந்தத் திட்டத்தின் நோக்கம்/);
  assert.match(tamilSearch.results[0].application, /படி 1/);

  const tamilHousing = await (await fetch(`${origin}/api/search?q=${encodeURIComponent('What government housing schemes help families build or get a home?')}&lang=ta&limit=6`)).json();
  assert.ok(tamilHousing.results.some(record => record.slug === 'pmay-g' || record.slug === 'pmay-u'));
  const localizedHousing = tamilHousing.results.find(record => record.slug === 'pmay-g' || record.slug === 'pmay-u');
  for (const field of ['scheme_name', 'details', 'benefits', 'eligibility', 'documents', 'application', 'level']) {
    if (localizedHousing[field]) assert.match(localizedHousing[field], /\p{Script=Tamil}/u, `${field} must be Tamil for housing schemes`);
  }
  const tamilPmayU = await (await fetch(`${origin}/api/schemes/pmay-u?lang=ta`)).json();
  assert.match(tamilPmayU.details, /நகர்ப்புற வீட்டு வசதி பற்றாக்குறையைக் குறைத்து/);
  assert.match(tamilPmayU.benefits, /ஆண்டு குடும்ப வருமான வரம்புகள்/);

  const tamilEngine = new DialogEngine({ endpoint: `${origin}/api/search` });
  tamilEngine.setLanguage('ta');
  const tamilReply = await tamilEngine.processTurn('PM கிசான் நன்மைகள் என்ன');
  assert.match(tamilReply.answer, /\p{Script=Tamil}/u);
  assert.doesNotMatch(tamilReply.answer, /Dataset source|English/i);
  const englishEngine = new DialogEngine({ endpoint: `${origin}/api/search` });
  const englishReply = await englishEngine.processTurn('PM Kisan benefits');
  assert.match(englishReply.answer, /[A-Za-z]/);

  const scheme = await fetch(`${origin}/api/schemes/${encodeURIComponent(search.results[0].slug)}`);
  assert.equal(scheme.status, 200);
  assert.equal((await scheme.json()).slug, search.results[0].slug);

  assert.equal((await fetch(`${origin}/`)).status, 200);
  assert.equal((await fetch(`${origin}/api/search`)).status, 400);
  assert.equal((await fetch(`${origin}/api/schemes/not-a-real-scheme`)).status, 404);
  assert.equal((await fetch(`${origin}/api/health`, { method: 'POST' })).status, 405);
});

'use strict';

const QUERY_TERM_GROUPS = [
  {
    english: 'agriculture farmer farmers farming crop crops irrigation seed fertilizer kisan',
    aliases: [
      'farmer farmers agriculture farming crop crops kisan kisaan fasal kheti krishi',
      'किसान किसानों कृषि खेती फसल सिंचाई बीज खाद',
      'শস্য কৃষক কৃষি চাষ ফসল সেচ বীজ সার',
      'খেতি কৃষক কৃষি শস্য সাৰ বীজ',
      'कृषक किसान कृषि खेती फसल',
      'کسان زمیندار کسانی کھیتی فصل آبپاشی',
      'शेतकरी शेती पीक सिंचन बियाणे खत',
      'शेतकार शेतकरी शेती पीक',
      'ખેડૂત ખેતી પાક સિંચાઈ બિયારણ ખાતર',
      'விவசாயி விவசாயம் உழவர் பயிர் பாசனம் விதை உரம்',
      'రైతు వ్యవసాయం పంట సాగు నీటిపారుదల విత్తనం ఎరువు',
      'ರೈತ ಕೃಷಿ ಬೆಳೆ ನೀರಾವರಿ ಬೀಜ ಗೊಬ್ಬರ',
      'കർഷകൻ കൃഷി വിള ജലസേചനം വിത്ത് വളം',
      'કৃষক চাষ কৃষি ফসল',
      'ਕਿਸਾਨ ਖੇਤੀ ਫ਼ਸਲ ਸਿੰਚਾਈ ਬੀਜ ਖਾਦ',
      'کسان زراعت فصل آبپاشی بیج کھاد',
      'କୃଷକ ଚାଷୀ କୃଷି ଫସଲ ଜଳସେଚନ ବିହନ',
      'ꯂꯧꯃꯤ ꯂꯩ ꯂꯧꯁꯤꯡ',
      'ᱪᱟᱥᱤ ᱪᱟᱥ ᱠᱤᱥᱟᱱ',
      'هاري آبادگار زراعت فصل',
      'விவசாயம்',
      'వివసాయం'
    ]
  },
  {
    english: 'education student students scholarship scholarships school college hostel fellowship books laptop tuition fee',
    aliases: [
      'student students scholarship education school college hostel fellowship book books laptop tuition fee waiver',
      'छात्र छात्रा विद्यार्थी शिक्षा छात्रवृत्ति पढ़ाई विद्यालय महाविद्यालय किताब लैपटॉप फीस',
      'ছাত্র ছাত্রী শিক্ষার্থী শিক্ষা বৃত্তি বিদ্যালয় কলেজ বই বৃত্তি',
      'ছাত্ৰ শিক্ষাৰ্থী শিক্ষা বৃত্তি বিদ্যালয় মহাবিদ্যালয়',
      'विद्यार्थी छात्र शिक्षा छात्रवृत्ति विद्यालय',
      'طلبہ طالب علم تعلیم وظیفہ مدرسہ کالج کتاب',
      'विद्यार्थी शिक्षण शिष्यवृत्ती शाळा महाविद्यालय वसतिगृह पुस्तके फी',
      'विद्यार्थी शिष्यवृत्ती शिक्षण',
      'વિદ્યાર્થી શિક્ષણ શિષ્યવૃત્તિ શાળા કોલેજ પુસ્તકો ફી',
      'மாணவர் மாணவி கல்வி படிப்பு உதவித்தொகை பள்ளி கல்லூரி விடுதி புத்தகம் மடிக்கணினி கட்டணம்',
      'విద్యార్థి విద్య చదువు ఉపకారవేతనం పాఠశాల కళాశాల వసతి పుస్తకం రుసుము',
      'ವಿದ್ಯಾರ್ಥಿ ಶಿಕ್ಷಣ ವಿದ್ಯಾರ್ಥಿವೇತನ ಶಾಲೆ ಕಾಲೇಜು ವಸತಿ ಪುಸ್ತಕ ಶುಲ್ಕ',
      'വിദ്യാർത്ഥി വിദ്യാഭ്യാസം സ്കോളർഷിപ്പ് സ്കൂൾ കോളേജ് ഹോസ്റ്റൽ പുസ്തകം ഫീസ്',
      'শিক্ষার্থী শিক্ষা বৃত্তি বিদ্যালয় কলেজ বই',
      'ਵਿਦਿਆਰਥੀ ਸਿੱਖਿਆ ਵਜ਼ੀਫ਼ਾ ਸਕੂਲ ਕਾਲਜ ਕਿਤਾਬ ਫੀਸ',
      'طالب علم طلبہ تعلیم وظیفہ اسکول کالج کتاب فیس',
      'ଛାତ୍ର ଛାତ୍ରୀ ଶିକ୍ଷା ବୃତ୍ତି ବିଦ୍ୟାଳୟ କଲେଜ ବହି',
      'ꯈꯨꯟꯅꯥꯏ ꯂꯝꯕꯤ ꯁꯤꯟꯐꯝ',
      'ᱪᱷᱟᱛᱨᱚ ᱥᱤᱠᱷᱟ ᱵᱨᱤᱛᱤ',
      'شاگرد تعليم وظيفو اسڪول ڪاليج ڪتاب',
      'किस्सा शिष्यवृत्ती विद्यालय'
    ]
  },
  {
    english: 'health healthcare hospital medical treatment medicine doctor',
    aliases: [
      'health healthcare hospital medical treatment medicine doctor',
      'स्वास्थ्य अस्पताल चिकित्सा इलाज दवा डॉक्टर',
      'স্বাস্থ্য হাসপাতাল চিকিৎসা ওষুধ ডাক্তার',
      'স্বাস্থ্য চিকিৎসা চিকিৎসালয় ঔষধ',
      'صحت ہسپتال علاج دوا ڈاکٹر',
      'आरोग्य रुग्णालय वैद्यकीय उपचार औषध डॉक्टर',
      'આરોગ્ય હોસ્પિટલ સારવાર દવા ડોક્ટર',
      'சுகாதாரம் உடல்நலம் மருத்துவமனை மருத்துவம் சிகிச்சை மருந்து மருத்துவர்',
      'ఆరోగ్యం ఆసుపత్రి వైద్యం చికిత్స మందు వైద్యుడు',
      'ಆರೋಗ್ಯ ಆಸ್ಪತ್ರೆ ವೈದ್ಯಕೀಯ ಚಿಕಿತ್ಸೆ ಔಷಧ ವೈದ್ಯರು',
      'ആരോഗ്യം ആശുപത്രി ചികിത്സ മരുന്ന് ഡോക്ടർ',
      'স্বাস্থ্য হাসপাতাল চিকিৎসা',
      'ਸਿਹਤ ਹਸਪਤਾਲ ਇਲਾਜ ਦਵਾਈ ਡਾਕਟਰ',
      'صحت ہسپتال علاج دوا',
      'ସ୍ୱାସ୍ଥ୍ୟ ଡାକ୍ତରଖାନା ଚିକିତ୍ସା ଔଷଧ',
      'ꯁꯥꯏꯈꯟ ꯑꯁꯤꯕ ꯃꯦꯗꯤꯀꯦꯜ',
      'ᱥᱟᱹᱭᱠᱤ ᱦᱚᱥᱯᱤᱴᱟᱞ ᱫᱟᱣᱟ',
      'صحت اسپتال علاج دوا'
    ]
  },
  {
    english: 'housing house home shelter awas construction toilet sanitation',
    aliases: [
      'housing house home shelter awas ghar makaan makan niwas veedu illu mane',
      'आवास घर मकान आश्रय घर बनाना शौचालय स्वच्छता',
      'আবাসন বাড়ি ঘর আশ্রয় শৌচাগার',
      'আৱাস ঘৰ আশ্ৰয় শৌচাগাৰ',
      'گھر مکان رہائش پناہ بیت الخلا',
      'घर निवास बांधकाम शौचालय',
      'ઘર મકાન આવાસ આશ્રય શૌચાલય',
      'வீடு வீட்டுவசதி வீடு கட்ட வீட்டு வசதி கழிப்பறை சுகாதாரம்',
      'ఇల్లు గృహం నివాసం ఆశ్రయం మరుగుదొడ్డి పారిశుధ్యం',
      'ಮನೆ ವಸತಿ ಆಶ್ರಯ ಶೌಚಾಲಯ ನೈರ್ಮಲ್ಯ',
      'വീട് ഭവനം താമസം അഭയം ശൗചാലയം ശുചിത്വം',
      'বাড়ি ঘর আবাসন আশ্রয় শৌচাগার',
      'ਘਰ ਮਕਾਨ ਰਿਹਾਇਸ਼ ਆਸਰਾ ਪਖਾਨਾ',
      'گھر رہائش پناہ بیت الخلا',
      'ଘର ଆବାସ ଆଶ୍ରୟ ଶୌଚାଳୟ',
      'ꯌꯨꯝ ꯂꯩꯐꯝ ꯑꯁ꯭ꯔꯌ',
      'ᱚᱲᱟᱜ ᱟᱵᱟᱥ ᱟᱥᱨᱚᱭ'
    ]
  },
  {
    english: 'pension senior citizen old age elderly widow social security',
    aliases: [
      'pension senior citizen old age elderly widow widows vridha vriddha vidhwa',
      'पेंशन वृद्धावस्था बुजुर्ग वरिष्ठ नागरिक विधवा',
      'পেনশন বার্ধক্য বৃদ্ধ বিধবা ভাতা',
      'পেঞ্চন বৃদ্ধ বিধৱা',
      'پنشن ضعیف بزرگ بیوہ سماجی تحفظ',
      'निवृत्तीवेतन ज्येष्ठ नागरिक वृद्ध विधवा',
      'પેન્શન વૃદ્ધ વરિષ્ઠ નાગરિક વિધવા',
      'ஓய்வூதியம் முதியோர் மூத்த குடிமக்கள் விதவை',
      'పెన్షన్ వృద్ధాప్యం వృద్ధులు సీనియర్ సిటిజన్ వితంతువు',
      'ಪಿಂಚಣಿ ವೃದ್ಧಾಪ್ಯ ಹಿರಿಯ ನಾಗರಿಕ ವಿಧವೆ',
      'പെൻഷൻ വാർധക്യം വയോജന വിധവ',
      'পেনশন বৃদ্ধ বয়স্ক বিধবা',
      'ਪੈਨਸ਼ਨ ਬੁਢਾਪਾ ਬਜ਼ੁਰਗ ਵਿਧਵਾ',
      'پنشن بڑھاپا بزرگ بیوہ',
      'ଭତ୍ତା ପେନସନ ବାର୍ଦ୍ଧକ୍ୟ ବିଧବା',
      'ꯃꯊꯧ ꯇꯥꯕ ꯑꯣꯏꯕ ꯃꯤ ꯋꯤꯗꯣꯋ',
      'ᱯᱮᱱᱥᱚᱱ ᱵᱩᱲᱦᱤ ᱵᱤᱫᱷᱚᱵᱟ'
    ]
  },
  {
    english: 'women woman girl child maternity pregnancy anganwadi marriage self help group',
    aliases: [
      'women woman girl child maternity pregnancy widow marriage self help group anganwadi',
      'महिला औरत लड़की बालिका बच्चा मातृत्व गर्भावस्था विवाह आंगनवाड़ी',
      'নারী মহিলা মেয়ে শিশু মাতৃত্ব গর্ভাবস্থা বিবাহ অঙ্গনওয়াড়ি',
      'মহিলা নাৰী শিশু মাতৃত্ব গৰ্ভাৱস্থা',
      'خواتین عورت لڑکی بچہ زچگی حمل شادی',
      'महिला स्त्री मुलगी बालक गर्भवती विवाह बचत गट',
      'મહિલા સ્ત્રી દીકરી બાળકી બાળક માતૃત્વ લગ્ન સખી મંડળ',
      'பெண் பெண்கள் மகளிர் குழந்தை சிறுமி கர்ப்பம் மகப்பேறு திருமணம் சுய உதவி குழு அங்கன்வாடி',
      'మహిళ స్త్రీ బాలిక పిల్లలు గర్భం ప్రసూతి వివాహం అంగన్వాడీ',
      'ಮಹಿಳೆ ಹೆಣ್ಣು ಮಗು ಮಕ್ಕಳು ಗರ್ಭಧಾರಣೆ ಮಾತೃತ್ವ ಮದುವೆ ಅಂಗನವಾಡಿ',
      'സ്ത്രീ വനിത പെൺകുട്ടി കുട്ടി ഗർഭധാരണം മാതൃത്വ വിവാഹം അങ്കണവാടി',
      'নারী মহিলা মেয়ে শিশু গর্ভাবস্থা বিবাহ',
      'ਔਰਤ ਮਹਿਲਾ ਕੁੜੀ ਬੱਚਾ ਗਰਭਵਤੀ ਵਿਆਹ ਆਂਗਣਵਾੜੀ',
      'خواتین عورت لڑکی بچہ حمل شادی',
      'ମହିଳା ନାରୀ ଝିଅ ଶିଶୁ ମାତୃତ୍ୱ ବିବାହ ଅଙ୍ଗନବାଡ଼ି',
      'ꯅꯨꯄꯤ ꯅꯨꯄꯥ ꯃꯆꯥ ꯃꯥꯇꯔꯅꯤꯇꯤ',
      'ᱠᱩᱲᱤ ᱟᱹᱭᱳ ᱦᱚᱲᱢᱚ ᱵᱤᱵᱟᱦ'
    ]
  },
  {
    english: 'business entrepreneur enterprise loan credit mudra startup msme',
    aliases: [
      'business entrepreneur enterprise loan loans credit mudra startup msme businesswoman',
      'व्यवसाय उद्यमी कारोबार ऋण कर्ज मुद्रा स्टार्टअप',
      'ব্যবসা উদ্যোক্তা ঋণ মুদ্রা স্টার্টআপ',
      'ব্যৱসায় উদ্যোগী ঋণ',
      'کاروبار کاروباری قرض مدرا',
      'व्यवसाय उद्योजक कर्ज मुद्रा उद्योग',
      'વ્યવસાય ઉદ્યોગસાહસિક લોન ધિરાણ મુદ્રા',
      'தொழில் வணிகம் தொழில்முனைவோர் கடன் முத்ரா தொடக்கம் சிறுதொழில்',
      'వ్యాపారం వ్యాపారవేత్త రుణం ముద్రా స్టార్టప్',
      'ವ್ಯಾಪಾರ ಉದ್ಯಮಿ ಸಾಲ ಮುದ್ರಾ ಸ್ಟಾರ್ಟಪ್',
      'ബിസിനസ് സംരംഭം സംരംഭകൻ വായ്പ മുദ്ര സ്റ്റാർട്ടപ്പ്',
      'ব্যবসা উদ্যোক্তা ঋণ',
      'ਕਾਰੋਬਾਰ ਉਦਯੋਗਪਤੀ ਕਰਜ਼ਾ ਮੁਦਰਾ ਸਟਾਰਟਅੱਪ',
      'کاروبار کاروباری قرض',
      'ବ୍ୟବସାୟ ଉଦ୍ୟୋଗୀ ଋଣ ମୁଦ୍ରା',
      'ꯊꯧꯗꯥꯡ ꯂꯣꯟ ꯃꯨꯗ꯭ꯔꯥ',
      'ᱵᱮᱯᱟᱨ ᱠᱷᱟᱴᱤ ᱨᱤᱱ'
    ]
  },
  {
    english: 'employment worker labour labor job skill training unemployment self employment artisan weaver',
    aliases: [
      'employment worker labour labor job skill training unemployment self employment artisan weaver',
      'रोजगार नौकरी काम कौशल प्रशिक्षण बेरोजगारी स्वरोजगार कारीगर बुनकर',
      'কর্মসংস্থান কাজ চাকরি দক্ষতা প্রশিক্ষণ বেকারত্ব স্বনিযুক্ত তাঁতি',
      'নিযুক্তি কাম দক্ষতা প্ৰশিক্ষণ',
      'روزگار نوکری کام ہنر تربیت بے روزگاری خود روزگار کاریگر',
      'रोजगार नोकरी काम कौशल्य प्रशिक्षण बेरोजगारी स्वयंरोजगार कारागीर विणकर',
      'રોજગાર નોકરી કામ કૌશલ્ય તાલીમ બેરોજગારી સ્વરોજગાર કારીગર વણકર',
      'வேலை வேலைவாய்ப்பு தொழில் திறன் பயிற்சி வேலையின்மை சுயதொழில் கைவினைஞர் நெசவாளர்',
      'ఉద్యోగం పని నైపుణ్యం శిక్షణ నిరుద్యోగం స్వయం ఉపాధి చేతివృత్తి నేత',
      'ಉದ್ಯೋಗ ಕೆಲಸ ಕೌಶಲ್ಯ ತರಬೇತಿ ನಿರುದ್ಯೋಗ ಸ್ವಯಂ ಉದ್ಯೋಗ ಕುಶಲಕರ್ಮಿ ನೇಕಾರ',
      'തൊഴിൽ ജോലി നൈപുണ്യ പരിശീലനം തൊഴിലില്ലായ്മ സ്വയംതൊഴിൽ കൈത്തൊഴിലാളി നെയ്ത്തുകാരൻ',
      'কর্মসংস্থান কাজ চাকরি দক্ষতা প্রশিক্ষণ',
      'ਰੁਜ਼ਗਾਰ ਨੌਕਰੀ ਕੰਮ ਹੁਨਰ ਸਿਖਲਾਈ ਬੇਰੁਜ਼ਗਾਰੀ ਸਵੈ ਰੁਜ਼ਗਾਰ ਕਾਰੀਗਰ',
      'روزگار ملازمت کام ہنر تربیت بے روزگاری خود روزگار',
      'ନିଯୁକ୍ତି କାମ ଦକ୍ଷତା ତାଲିମ ବେରୋଜଗାର ସ୍ୱରୋଜଗାର',
      'ꯊꯧꯗꯥꯡ ꯀꯥꯝ ꯁ꯭ꯀꯤꯜ ꯇ꯭ꯔꯦꯅꯤꯡ',
      'ᱠᱟᱹᱢᱤ ᱠᱟᱹᱢᱤᱡ ᱥᱤᱠᱷᱟ ᱛᱟᱹᱞᱤᱢ'
    ]
  },
  {
    english: 'food ration nutrition gas electricity water solar toilet sanitation',
    aliases: [
      'food ration nutrition gas electricity electric power water drinking water solar toilet sanitation',
      'खाद्य भोजन राशन पोषण गैस बिजली पानी सौर शौचालय स्वच्छता',
      'খাদ্য রেশন পুষ্টি গ্যাস বিদ্যুৎ পানি জল সৌর শৌচাগার',
      'খাদ্য ৰেচন পুষ্টি গেছ বিদ্যুৎ পানী',
      'خوراک راشن غذائیت گیس بجلی پانی شمسی بیت الخلا',
      'अन्न रेशन पोषण गॅस वीज पाणी सौर शौचालय स्वच्छता',
      'અનાજ રેશન પોષણ ગેસ વીજળી પાણી સૌર શૌચાલય સ્વચ્છતા',
      'உணவு ரேஷன் ஊட்டச்சத்து எரிவாயு மின்சாரம் தண்ணீர் குடிநீர் சூரிய கழிப்பறை சுகாதாரம்',
      'ఆహారం రేషన్ పోషణ గ్యాస్ విద్యుత్ నీరు తాగునీరు సౌర మరుగుదొడ్డి పారిశుధ్యం',
      'ಆಹಾರ ಪಡಿತರ ಪೌಷ್ಟಿಕತೆ ಅನಿಲ ವಿದ್ಯುತ್ ನೀರು ಸೌರ ಶೌಚಾಲಯ ನೈರ್ಮಲ್ಯ',
      'ഭക്ഷണം റേഷൻ പോഷണം ഗ്യാസ് വൈദ്യുതി വെള്ളം സൗര ശൗചാലയം ശുചിത്വം',
      'খাদ্য রেশন পুষ্টি গ্যাস বিদ্যুৎ জল শৌচাগার',
      'ਭੋਜਨ ਰਾਸ਼ਨ ਪੋਸ਼ਣ ਗੈਸ ਬਿਜਲੀ ਪਾਣੀ ਸੂਰਜੀ ਪਖਾਨਾ',
      'خوراک راشن بجلی پانی گیس شمسی بیت الخلا',
      'ଖାଦ୍ୟ ରାସନ ପୋଷଣ ଗ୍ୟାସ ବିଦ୍ୟୁତ ପାଣି ସୌର ଶୌଚାଳୟ',
      'ꯆꯥꯛ ꯔꯦꯁꯟ ꯃꯤꯌꯥꯝ ꯏꯂꯦꯛꯇ꯭ꯔꯤꯛ ꯏꯁꯤꯡ',
      'ᱡᱚᱢ ᱨᱮᱥᱚᱱ ᱵᱤᱡᱤᱞᱤ ᱫᱟᱜ'
    ]
  },
  {
    english: 'insurance crop insurance premium bima beema',
    aliases: [
      'insurance crop insurance premium bima beema vima',
      'बीमा फसल बीमा',
      'বীমা ফসল বীমা',
      'انشورنس بیمہ فصل',
      'विमा पीक विमा',
      'વીમો પાક વીમો',
      'காப்பீடு பயிர் காப்பீடு',
      'భీమా పంట బీమా',
      'ವಿಮೆ ಬೆಳೆ ವಿಮೆ',
      'ഇൻഷുറൻസ് വിള ഇൻഷുറൻസ്',
      'ਬੀਮਾ ਫਸਲ ਬੀਮਾ',
      'بیمہ فصل بیمہ',
      'ବୀମା ଫସଲ ବୀମା'
    ]
  },
  {
    english: 'disability disabled divyang',
    aliases: [
      'disability disabled divyang विकलांग दिव्यांग معذور',
      'திறன்குறை மாற்றுத்திறனாளி',
      'వైకల్యం వికలాంగులు',
      'ಅಂಗವೈಕಲ್ಯ ಅಂಗವಿಕಲ',
      'ഭിന്നശേഷി ഭിന്നശേഷിക്കാർ',
      'প্রতিবন্ধী প্রতিবন্ধকতা',
      'દિવ્યાંગ અપંગ',
      'ਅਪੰਗ ਦਿਵਿਆਂਗ',
      'معذور معذوری',
      'ଦିବ୍ୟାଙ୍ଗ ଭିନ୍ନକ୍ଷମ',
      'ꯑꯁꯤꯕ',
      'ᱵᱷᱤᱱᱟᱹᱜᱟ'
    ]
  },
  {
    english: 'tribal scheduled caste scheduled tribe caste sc st obc minority bpl',
    aliases: [
      'tribal scheduled caste scheduled tribe caste minority sc st obc bpl',
      'आदिवासी अनुसूचित जाति अनुसूचित जनजाति पिछड़ा वर्ग अल्पसंख्यक',
      'আদিবাসী তফসিলি জাতি উপজাতি সংখ্যালঘু',
      'قبائلی درج فہرست ذات اقلیت',
      'आदिवासी अनुसूचित जाती जमात अल्पसंख्याक',
      'આદિવાસી અનુસૂચિત જાતિ જનજાતિ લઘુમતી',
      'பழங்குடி பட்டியல் சாதி பட்டியல் பழங்குடியினர் பிற்படுத்தப்பட்டோர் சிறுபான்மை',
      'గిరిజనులు షెడ్యూల్డ్ కులం షెడ్యూల్డ్ తెగ వెనుకబడిన తరగతి మైనారిటీ',
      'ಬುಡಕಟ್ಟು ಪರಿಶಿಷ್ಟ ಜಾತಿ ಪರಿಶಿಷ್ಟ ಪಂಗಡ ಹಿಂದುಳಿದ ವರ್ಗ ಅಲ್ಪಸಂಖ್ಯಾತ',
      'ആദിവാസി പട്ടികജാതി പട്ടികവർഗ്ഗ പിന്നാക്ക വിഭാഗം ന്യൂനപക്ഷം',
      'ਆਦਿਵਾਸੀ ਅਨੁਸੂਚਿਤ ਜਾਤੀ ਕਬੀਲਾ ਘੱਟ ਗਿਣਤੀ',
      'قبائلی ذات پسماندہ اقلیت',
      'ଆଦିବାସୀ ଅନୁସୂଚିତ ଜାତି ଜନଜାତି ପଛୁଆ ବର୍ଗ ସଂଖ୍ୟାଲଘୁ',
      'ꯃꯤꯌꯥꯝ ꯃꯦꯖꯣꯔꯤꯇꯤ',
      'ᱟᱹᱫᱤᱵᱟᱥᱤ ᱠᱟᱹᱛᱤ'
    ]
  },
  {
    english: 'benefit benefits assistance support',
    aliases: ['benefit benefits assistance support entitlement लाभ फायदा உதவி நன்மை நன்மைகள் ప్రయోజనం సహాయం ಲಾಭ ಪ್ರಯೋಜನ সুবিধা લાભ ਫਾਇਦਾ فائدہ فائدے'],
  },
  {
    english: 'eligible eligibility qualify qualification',
    aliases: ['eligible eligibility qualify qualification पात्रता योग्यता தகுதி అర్హత ಅರ್ಹತೆ യോഗ്യത যোগ্যতা પાત્રતા ਯੋਗਤਾ اہلیت'],
  },
  {
    english: 'document documents certificate proof',
    aliases: ['document documents certificate proof कागजात दस्तावेज़ ஆவணங்கள் சான்றிதழ் పత్రాలు ದಾಖಲೆಗಳು രേഖകൾ নথি নথিপত্র દસ્તાવેજ દਸਤાવੇਜ਼ دستاویزات'],
  },
  {
    english: 'apply application register portal',
    aliases: ['apply application register portal आवेदन अर्ज விண்ணப்பம் விண்ணப்பிக்கவும் దరఖాస్తు అర్జಿ അപേക്ഷ അപേക്ഷിക്കുക আবেদন અરજી ਅਰਜ਼ੀ درخواست'],
  },
  {
    english: 'amount subsidy',
    aliases: ['amount subsidy राशि अनुदान தொகை மானியம் మొత్తం సబ్సిడీ ಮೊತ್ತ ಅನುದಾನ തുക സബ്സിഡി পরিমাণ ভর্তুকি રકમ સબસિડી ਰਕਮ سبسڈی'],
  }
];

const SCOPE_TERM_GROUPS = [
  {
    english: 'central',
    aliases: [
      'central national union government central government union government all india',
      'केंद्र केंद्रीय केंद्र सरकार राष्ट्रीय भारत सरकार',
      'কেন্দ্র কেন্দ্রীয় কেন্দ্রীয় সরকার জাতীয় ভারত সরকার',
      'কেন্দ্ৰ কেন্দ্ৰীয় কেন্দ্ৰীয় চৰকাৰ ৰাষ্ট্ৰীয়',
      'مرکزی مرکزی حکومت قومی وفاقی حکومت',
      'ಕೇಂದ್ರ ಕೇಂದ್ರ ಸರ್ಕಾರ ರಾಷ್ಟ್ರೀಯ ಭಾರತ ಸರ್ಕಾರ',
      'மத்திய மத்திய அரசு தேசிய இந்திய அரசு',
      'కేంద్ర కేంద్ర ప్రభుత్వం జాతీయ భారత ప్రభుత్వం',
      'കേന്ദ്ര കേന്ദ്ര സർക്കാർ ദേശീയ ഇന്ത്യൻ സർക്കാർ',
      'કેન્દ્ર કેન્દ્રીય કેન્દ્ર સરકાર રાષ્ટ્રીય ભારત સરકાર',
      'ਕੇਂਦਰ ਕੇਂਦਰੀ ਕੇਂਦਰ ਸਰਕਾਰ ਰਾਸ਼ਟਰੀ',
      'କେନ୍ଦ୍ର କେନ୍ଦ୍ରୀୟ କେନ୍ଦ୍ର ସରକାର ଜାତୀୟ',
      'ꯈꯦꯟꯗ꯭ꯔ ꯈꯦꯟꯗ꯭ꯔꯤꯌ ꯏꯟꯗꯤꯌꯥ ꯁꯔꯀꯥꯔ',
      'ᱠᱮᱱᱫᱨ ᱡᱟᱹᱛᱤᱭ'
    ]
  },
  {
    english: 'state',
    aliases: [
      'state state government state-level state level',
      'राज्य राज्य सरकार प्रदेश',
      'রাজ্য রাজ্য সরকার',
      'ৰাজ্য ৰাজ্য চৰকাৰ',
      'ریاست صوبائی سرکار',
      'ರಾಜ್ಯ ರಾಜ್ಯ ಸರ್ಕಾರ',
      'மாநில மாநில அரசு',
      'రాష్ట్ర రాష్ట్ర ప్రభుత్వం',
      'സംസ്ഥാനം സംസ്ഥാന സർക്കാർ',
      'રાજ્ય રાજ્ય સરકાર',
      'ਰਾਜ ਸੂਬਾ ਰਾਜ ਸਰਕਾਰ',
      'ରାଜ୍ୟ ରାଜ୍ୟ ସରକାର',
      'ꯂꯩꯄꯥꯛ ꯁꯔꯀꯥꯔ',
      'ᱨᱟᱡᱽᱭᱚ'
    ]
  }
];

const LOCALIZED_WORDS = {
  as: {
    government: 'চৰকাৰী', scheme: 'আঁচনি', benefits: 'সুবিধা', eligibility: 'যোগ্যতা',
    documents: 'নথি', application: 'আবেদন', apply: 'আবেদন কৰক', assistance: 'সহায়',
    amount: 'পৰিমাণ', income: 'আয়', farmer: 'কৃষক', student: 'ছাত্ৰ',
    scholarship: 'বৃত্তি', health: 'স্বাস্থ্য', housing: 'আবাসন', pension: 'পেঞ্চন',
    women: 'মহিলা', child: 'শিশু', employment: 'নিয়োগ', loan: 'ঋণ',
    central: 'কেন্দ্ৰীয়', state: 'ৰাজ্য', required: 'প্ৰয়োজনীয়'
  },
  brx: {
    government: 'सरकारी', scheme: 'आचो', benefits: 'सुबिदा', eligibility: 'जोग्यता',
    documents: 'फोरमान', application: 'आवेदन', apply: 'आवेदन माव', assistance: 'मदद',
    amount: 'बेसाद', income: 'आय', farmer: 'कृषक', student: 'फोरोंगिरि',
    scholarship: 'वृत्ति', health: 'सुस्रांथि', housing: 'आवास', pension: 'पेन्सन',
    women: 'महिला', child: 'गथ', employment: 'रोजगार', loan: 'रिन',
    central: 'केन्द्रिय', state: 'राज्य', required: 'गोनांथि'
  },
  doi: {
    government: 'सरकारी', scheme: 'योजना', benefits: 'फायदे', eligibility: 'पात्रता',
    documents: 'दस्तावेज़', application: 'आवेदन', apply: 'आवेदन करो', assistance: 'मदद',
    amount: 'रकम', income: 'आमदन', farmer: 'किसान', student: 'विद्यार्थी',
    scholarship: 'छात्रवृत्ति', health: 'सेहत', housing: 'आवास', pension: 'पेंशन',
    women: 'जनानियां', child: 'बच्चा', employment: 'रोजगार', loan: 'कर्ज',
    central: 'केंद्रीय', state: 'राज्य', required: 'लोड़चंदा'
  },
  ks: {
    government: 'سرکاری', scheme: 'سکیم', benefits: 'فاٮ۪دٕ', eligibility: 'اہلیت',
    documents: 'کاغذ', application: 'درخواست', apply: 'درخواست دِیو', assistance: 'مدد',
    amount: 'رقم', income: 'آمدنی', farmer: 'کسان', student: 'طالب علم',
    scholarship: 'وظیفہ', health: 'صحت', housing: 'رہائش', pension: 'پنشن',
    women: 'خواتین', child: 'بچہ', employment: 'روزگار', loan: 'قرض',
    central: 'مرکزی', state: 'ریاست', required: 'ضروری'
  },
  gom: {
    government: 'सरकारी', scheme: 'येजण', benefits: 'फायदे', eligibility: 'पात्रताय',
    documents: 'कागदपत्रां', application: 'अर्ज', apply: 'अर्ज करात', assistance: 'मदत',
    amount: 'रक्कम', income: 'उत्पन्न', farmer: 'शेतकार', student: 'विद्यार्थी',
    scholarship: 'शिष्यवृत्ती', health: 'आरोग्य', housing: 'घर', pension: 'पेन्शन',
    women: 'बायलो', child: 'भुरगो', employment: 'रोजगार', loan: 'कर्ज',
    central: 'केंद्र', state: 'राज्य', required: 'गरजेचें'
  },
  mai: {
    government: 'सरकारी', scheme: 'योजना', benefits: 'लाभ', eligibility: 'पात्रता',
    documents: 'कागजात', application: 'आवेदन', apply: 'आवेदन करू', assistance: 'सहायता',
    amount: 'राशि', income: 'आय', farmer: 'किसान', student: 'विद्यार्थी',
    scholarship: 'छात्रवृत्ति', health: 'स्वास्थ्य', housing: 'आवास', pension: 'पेंशन',
    women: 'महिला', child: 'बच्चा', employment: 'रोजगार', loan: 'ऋण',
    central: 'केंद्र', state: 'राज्य', required: 'आवश्यक'
  },
  mni: {
    government: 'ꯁꯔꯀꯥꯔꯒꯤ', scheme: 'ꯁ꯭ꯀꯤꯝ', benefits: 'ꯀꯥꯟꯕ', eligibility: 'ꯑꯔꯍꯤꯂꯤꯇꯤ',
    documents: 'ꯗꯣꯀꯨꯃꯦꯟꯇ', application: 'ꯑꯦꯞꯂꯥꯏ', apply: 'ꯑꯦꯞꯂꯥꯏ ꯇꯧ',
    assistance: 'ꯃꯇꯦꯡ', amount: 'ꯃꯁꯤꯡ', income: 'ꯂꯧꯁꯤꯡ', farmer: 'ꯂꯧꯃꯤ',
    student: 'ꯈꯨꯟꯅꯥꯏ', scholarship: 'ꯁꯤꯟꯐꯝ', health: 'ꯁꯥꯏꯈꯟ',
    housing: 'ꯌꯨꯝ', pension: 'ꯄꯦꯟꯁꯟ', women: 'ꯅꯨꯄꯤ', child: 'ꯃꯆꯥ',
    employment: 'ꯀꯥꯝ', loan: 'ꯂꯣꯟ', central: 'ꯈꯦꯟꯗ꯭ꯔꯤꯌ', state: 'ꯂꯩꯄꯥꯛ',
    required: 'ꯃꯊꯧ ꯇꯥꯕ'
  },
  ne: {
    government: 'सरकारी', scheme: 'योजना', benefits: 'लाभ', eligibility: 'योग्यता',
    documents: 'कागजात', application: 'आवेदन', apply: 'आवेदन गर्नुहोस्', assistance: 'सहायता',
    amount: 'रकम', income: 'आय', farmer: 'किसान', student: 'विद्यार्थी',
    scholarship: 'छात्रवृत्ति', health: 'स्वास्थ्य', housing: 'आवास', pension: 'पेन्सन',
    women: 'महिला', child: 'बालबालिका', employment: 'रोजगार', loan: 'ऋण',
    central: 'केन्द्रीय', state: 'राज्य', required: 'आवश्यक'
  },
  sa: {
    government: 'राजकीय', scheme: 'योजना', benefits: 'लाभाः', eligibility: 'योग्यता',
    documents: 'प्रमाणपत्राणि', application: 'आवेदनम्', apply: 'आवेदनं कुरुत',
    assistance: 'सहायता', amount: 'राशिः', income: 'आयः', farmer: 'कृषकः',
    student: 'छात्रः', scholarship: 'छात्रवृत्तिः', health: 'स्वास्थ्यं',
    housing: 'आवासः', pension: 'वृत्तिः', women: 'महिलाः', child: 'बालः',
    employment: 'रोजगारः', loan: 'ऋणम्', central: 'केन्द्रीयम्', state: 'राज्यम्',
    required: 'आवश्यकम्'
  },
  sat: {
    government: 'ᱥᱚᱨᱠᱟᱨᱤ', scheme: 'ᱥᱠᱤᱢ', benefits: 'ᱞᱟᱵᱷ', eligibility: 'ᱡᱚᱜᱽᱭᱚᱛᱟ',
    documents: 'ᱠᱟᱜᱚᱡ', application: 'ᱟᱨᱡᱤ', apply: 'ᱟᱨᱡᱤ ᱢᱮ',
    assistance: 'ᱜᱚᱲᱚ', amount: 'ᱴᱟᱠᱟ', income: 'ᱟᱹᱭ', farmer: 'ᱪᱟᱥᱤ',
    student: 'ᱪᱷᱟᱛᱨᱚ', scholarship: 'ᱵᱨᱤᱛᱤ', health: 'ᱥᱟᱹᱭᱠᱤ',
    housing: 'ᱚᱲᱟᱜ', pension: 'ᱯᱮᱱᱥᱚᱱ', women: 'ᱠᱩᱲᱤ', child: 'ᱦᱚᱯᱚᱱ',
    employment: 'ᱠᱟᱹᱢᱤ', loan: 'ᱨᱤᱱ', central: 'ᱠᱮᱱᱫᱨᱤᱭ', state: 'ᱨᱟᱡᱽᱭᱚ',
    required: 'ᱞᱟᱹᱠᱛᱤ'
  },
  sd: {
    government: 'سرڪاري', scheme: 'اسڪيم', benefits: 'فائدا', eligibility: 'اهليت',
    documents: 'دستاويز', application: 'درخواست', apply: 'درخواست ڏيو', assistance: 'مدد',
    amount: 'رقم', income: 'آمدني', farmer: 'هاري', student: 'شاگرد',
    scholarship: 'وظيفو', health: 'صحت', housing: 'رهائش', pension: 'پينشن',
    women: 'عورتون', child: 'ٻار', employment: 'روزگار', loan: 'قرض',
    central: 'مرڪزي', state: 'رياست', required: 'گهربل'
  }
};

const SUMMARY_COPY = {
  as: { central: 'কেন্দ্ৰীয় চৰকাৰ', state: 'ৰাজ্য চৰকাৰ', student: 'শিক্ষাৰ্থী', collegeStudent: 'মহাবিদ্যালয়ৰ শিক্ষাৰ্থী', schoolStudent: 'বিদ্যালয়ৰ শিক্ষাৰ্থী', farmer: 'কৃষক', woman: 'মহিলা', entrepreneur: 'উদ্যোগী', worker: 'শ্ৰমিক', fisherman: 'মাছমৰীয়া', family: 'পৰিয়াল', beneficiary: 'যোগ্য হিতাধিকাৰী', aid: 'আৰ্থিক সাহায্য', online: 'অনলাইন', offline: 'অফলাইন', docs: 'প্ৰয়োজনীয় নথি', apply: 'আবেদনৰ পদ্ধতি', template: '{scope}ৰ আঁচনি। হিতাধিকাৰী: {audience}। সাহায্য: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  bn: { central: 'কেন্দ্রীয় সরকার', state: 'রাজ্য সরকার', student: 'শিক্ষার্থী', collegeStudent: 'কলেজের শিক্ষার্থী', schoolStudent: 'স্কুলের শিক্ষার্থী', farmer: 'কৃষক', woman: 'নারী', entrepreneur: 'উদ্যোক্তা', worker: 'শ্রমিক', fisherman: 'জেলে', family: 'পরিবার', beneficiary: 'যোগ্য উপভোক্তা', aid: 'আর্থিক সহায়তা', online: 'অনলাইনে', offline: 'অফলাইনে', docs: 'প্রয়োজনীয় নথি', apply: 'আবেদনের পদ্ধতি', template: '{scope}র প্রকল্প। উপভোক্তা: {audience}। সহায়তা: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  brx: { central: 'केन्द्रिय सरकार', state: 'राज्य सरकार', student: 'फोरोंगिरि', collegeStudent: 'कलेजनि फोरोंगिरि', schoolStudent: 'स्कुलनि फोरोंगिरि', farmer: 'कृषक', woman: 'महिला', entrepreneur: 'उद्यमी', worker: 'कामला', fisherman: 'मैजोंगिरि', family: 'नखर', beneficiary: 'जोग्य लाभग्राही', aid: 'आर्थिक मदद', online: 'अनलाइन', offline: 'अफलाइन', docs: 'गोनांथि फोरमान', apply: 'आवेदननि राहा', template: '{scope}नि आचो। लाभग्राही: {audience}। मदद: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  doi: { central: 'केंद्रीय सरकार', state: 'राज्य सरकार', student: 'विद्यार्थी', collegeStudent: 'कॉलेज दे विद्यार्थी', schoolStudent: 'स्कूल दे विद्यार्थी', farmer: 'किसान', woman: 'जनानी', entrepreneur: 'उद्यमी', worker: 'मजदूर', fisherman: 'मछुआरे', family: 'परिवार', beneficiary: 'योग्य लाभार्थी', aid: 'वित्तीय सहायता', online: 'ऑनलाइन', offline: 'ऑफलाइन', docs: 'ज़रूरी दस्तावेज़', apply: 'आवेदन दा तरीका', template: '{scope} दी योजना। लाभार्थी: {audience}। सहायता: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  gu: { central: 'કેન્દ્ર સરકાર', state: 'રાજ્ય સરકાર', student: 'વિદ્યાર્થી', collegeStudent: 'કૉલેજના વિદ્યાર્થી', schoolStudent: 'શાળાના વિદ્યાર્થી', farmer: 'ખેડૂત', woman: 'મહિલા', entrepreneur: 'ઉદ્યોગસાહસિક', worker: 'કામદાર', fisherman: 'માછીમાર', family: 'પરિવાર', beneficiary: 'લાયક લાભાર્થી', aid: 'નાણાકીય સહાય', online: 'ઑનલાઇન', offline: 'ઑફલાઇન', docs: 'જરૂરી દસ્તાવેજો', apply: 'અરજીની રીત', template: '{scope}ની યોજના. લાભાર્થી: {audience}. સહાય: {benefit}. {docs}: {documents}. {apply}: {application}.' },
  hi: { central: 'केंद्र सरकार', state: 'राज्य सरकार', student: 'विद्यार्थी', collegeStudent: 'कॉलेज के विद्यार्थी', schoolStudent: 'स्कूल के विद्यार्थी', farmer: 'किसान', woman: 'महिला', entrepreneur: 'उद्यमी', worker: 'श्रमिक', fisherman: 'मछुआरे', family: 'परिवार', beneficiary: 'योग्य लाभार्थी', aid: 'वित्तीय सहायता', online: 'ऑनलाइन', offline: 'ऑफलाइन', docs: 'ज़रूरी दस्तावेज़', apply: 'आवेदन का तरीका', template: '{scope} की योजना। लाभार्थी: {audience}। सहायता: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  kn: { central: 'ಕೇಂದ್ರ ಸರ್ಕಾರ', state: 'ರಾಜ್ಯ ಸರ್ಕಾರ', student: 'ವಿದ್ಯಾರ್ಥಿ', collegeStudent: 'ಕಾಲೇಜು ವಿದ್ಯಾರ್ಥಿ', schoolStudent: 'ಶಾಲಾ ವಿದ್ಯಾರ್ಥಿ', farmer: 'ರೈತ', woman: 'ಮಹಿಳೆ', entrepreneur: 'ಉದ್ಯಮಿ', worker: 'ಕಾರ್ಮಿಕ', fisherman: 'ಮೀನುಗಾರ', family: 'ಕುಟುಂಬ', beneficiary: 'ಅರ್ಹ ಫಲಾನುಭವಿ', aid: 'ಆರ್ಥಿಕ ನೆರವು', online: 'ಆನ್‌ಲೈನ್', offline: 'ಆಫ್‌ಲೈನ್', docs: 'ಅಗತ್ಯ ದಾಖಲೆಗಳು', apply: 'ಅರ್ಜಿ ವಿಧಾನ', template: '{scope}ದ ಯೋಜನೆ. ಫಲಾನುಭವಿ: {audience}. ನೆರವು: {benefit}. {docs}: {documents}. {apply}: {application}.' },
  ks: { central: 'مرکزی حکومت', state: 'ریاستی حکومت', student: 'طالب علم', collegeStudent: 'کالج دے طالب علم', schoolStudent: 'سکول دے طالب علم', farmer: 'کسان', woman: 'خاتون', entrepreneur: 'کاروباری', worker: 'مزدور', fisherman: 'ماہی گیر', family: 'خاندان', beneficiary: 'اہل مستفید', aid: 'مالی مدد', online: 'آن لائن', offline: 'آف لائن', docs: 'ضروری دستاویزات', apply: 'درخواست دا طریقہ', template: '{scope} ہُند سکیم۔ مستفید: {audience}۔ مدد: {benefit}۔ {docs}: {documents}۔ {apply}: {application}۔' },
  gom: { central: 'केंद्र सरकार', state: 'राज्य सरकार', student: 'विद्यार्थी', collegeStudent: 'कॉलेज विद्यार्थी', schoolStudent: 'शाळेचे विद्यार्थी', farmer: 'शेतकार', woman: 'बायल', entrepreneur: 'उद्योजक', worker: 'कामगार', fisherman: 'मासेमार', family: 'कुटुंब', beneficiary: 'पात्र लाभार्थी', aid: 'आर्थिक मदत', online: 'ऑनलाइन', offline: 'ऑफलाइन', docs: 'गरजेचीं कागदपत्रां', apply: 'अर्जाची पद्धत', template: '{scope}ची येजण। लाभार्थी: {audience}. मदत: {benefit}. {docs}: {documents}. {apply}: {application}.' },
  mai: { central: 'केंद्र सरकार', state: 'राज्य सरकार', student: 'विद्यार्थी', collegeStudent: 'कॉलेजक विद्यार्थी', schoolStudent: 'विद्यालयक विद्यार्थी', farmer: 'किसान', woman: 'महिला', entrepreneur: 'उद्यमी', worker: 'श्रमिक', fisherman: 'मछुआरा', family: 'परिवार', beneficiary: 'योग्य लाभार्थी', aid: 'वित्तीय सहायता', online: 'ऑनलाइन', offline: 'ऑफलाइन', docs: 'आवश्यक कागजात', apply: 'आवेदनक तरीका', template: '{scope}क योजना। लाभार्थी: {audience}। सहायता: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  ml: { central: 'കേന്ദ്ര സർക്കാർ', state: 'സംസ്ഥാന സർക്കാർ', student: 'വിദ്യാർത്ഥികൾ', collegeStudent: 'കോളേജ് വിദ്യാർത്ഥികൾ', schoolStudent: 'സ്കൂൾ വിദ്യാർത്ഥികൾ', farmer: 'കർഷകർ', woman: 'സ്ത്രീകൾ', entrepreneur: 'സംരംഭകർ', worker: 'തൊഴിലാളികൾ', fisherman: 'മത്സ്യത്തൊഴിലാളികൾ', family: 'കുടുംബങ്ങൾ', beneficiary: 'അർഹരായ ഗുണഭോക്താക്കൾ', aid: 'സാമ്പത്തിക സഹായം', online: 'ഓൺലൈനായി', offline: 'നേരിട്ട്', docs: 'ആവശ്യമായ രേഖകൾ', apply: 'അപേക്ഷാ രീതി', template: '{scope} പദ്ധതി. ഗുണഭോക്താക്കൾ: {audience}. സഹായം: {benefit}. {docs}: {documents}. {apply}: {application}.' },
  mni: { central: 'ꯈꯦꯟꯗ꯭ꯔꯤꯌ ꯁꯔꯀꯥꯔ', state: 'ꯂꯩꯄꯥꯛꯀꯤ ꯁꯔꯀꯥꯔ', student: 'ꯈꯨꯟꯅꯥꯏ', collegeStudent: 'ꯀꯣꯂꯦꯖꯒꯤ ꯈꯨꯟꯅꯥꯏ', schoolStudent: 'ꯁ꯭ꯀꯨꯜꯒꯤ ꯈꯨꯟꯅꯥꯏ', farmer: 'ꯂꯧꯃꯤ', woman: 'ꯅꯨꯄꯤ', entrepreneur: 'ꯊꯧꯃꯤ', worker: 'ꯀꯥꯝꯃꯤ', fisherman: 'ꯉꯥꯁꯣꯝ ꯂꯧꯃꯤ', family: 'ꯃꯔꯨꯞ', beneficiary: 'ꯃꯊꯧ ꯇꯥꯕ ꯐꯪꯕ', aid: 'ꯂꯩꯄꯥꯛꯀꯤ ꯃꯇꯦꯡ', online: 'ꯑꯣꯅꯂꯥꯏꯟ', offline: 'ꯑꯣꯐꯂꯥꯏꯟ', docs: 'ꯃꯊꯧ ꯇꯥꯕ ꯗꯣꯀꯨꯃꯦꯟꯇ', apply: 'ꯑꯦꯞꯂꯥꯏ ꯇꯧꯕꯒꯤ ꯃꯑꯣꯡ', template: '{scope}ꯒꯤ ꯁ꯭ꯀꯤꯝ। ꯐꯪꯕ: {audience}। ꯃꯇꯦꯡ: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  mr: { central: 'केंद्र सरकार', state: 'राज्य सरकार', student: 'विद्यार्थी', collegeStudent: 'महाविद्यालयीन विद्यार्थी', schoolStudent: 'शालेय विद्यार्थी', farmer: 'शेतकरी', woman: 'महिला', entrepreneur: 'उद्योजक', worker: 'कामगार', fisherman: 'मच्छीमार', family: 'कुटुंब', beneficiary: 'पात्र लाभार्थी', aid: 'आर्थिक मदत', online: 'ऑनलाइन', offline: 'ऑफलाइन', docs: 'आवश्यक कागदपत्रे', apply: 'अर्ज करण्याची पद्धत', template: '{scope}ची योजना. लाभार्थी: {audience}. मदत: {benefit}. {docs}: {documents}. {apply}: {application}.' },
  ne: { central: 'केन्द्र सरकार', state: 'राज्य सरकार', student: 'विद्यार्थी', collegeStudent: 'कलेजका विद्यार्थी', schoolStudent: 'विद्यालयका विद्यार्थी', farmer: 'किसान', woman: 'महिला', entrepreneur: 'उद्यमी', worker: 'श्रमिक', fisherman: 'माछापालक', family: 'परिवार', beneficiary: 'योग्य लाभग्राही', aid: 'आर्थिक सहायता', online: 'अनलाइन', offline: 'अफलाइन', docs: 'आवश्यक कागजात', apply: 'आवेदन गर्ने तरिका', template: '{scope}को योजना। लाभग्राही: {audience}। सहायता: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  or: { central: 'କେନ୍ଦ୍ର ସରକାର', state: 'ରାଜ୍ୟ ସରକାର', student: 'ଛାତ୍ରଛାତ୍ରୀ', collegeStudent: 'କଲେଜ ଛାତ୍ରଛାତ୍ରୀ', schoolStudent: 'ବିଦ୍ୟାଳୟ ଛାତ୍ରଛାତ୍ରୀ', farmer: 'କୃଷକ', woman: 'ମହିଳା', entrepreneur: 'ଉଦ୍ୟୋଗୀ', worker: 'ଶ୍ରମିକ', fisherman: 'ମତ୍ସ୍ୟଜୀବୀ', family: 'ପରିବାର', beneficiary: 'ଯୋଗ୍ୟ ହିତାଧିକାରୀ', aid: 'ଆର୍ଥିକ ସହାୟତା', online: 'ଅନଲାଇନ୍', offline: 'ଅଫଲାଇନ୍', docs: 'ଆବଶ୍ୟକୀୟ ଦଲିଲପତ୍ର', apply: 'ଆବେଦନ ପଦ୍ଧତି', template: '{scope}ର ଯୋଜନା। ହିତାଧିକାରୀ: {audience}। ସହାୟତା: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  pa: { central: 'ਕੇਂਦਰ ਸਰਕਾਰ', state: 'ਰਾਜ ਸਰਕਾਰ', student: 'ਵਿਦਿਆਰਥੀ', collegeStudent: 'ਕਾਲਜ ਦੇ ਵਿਦਿਆਰਥੀ', schoolStudent: 'ਸਕੂਲ ਦੇ ਵਿਦਿਆਰਥੀ', farmer: 'ਕਿਸਾਨ', woman: 'ਔਰਤ', entrepreneur: 'ਉੱਦਮੀ', worker: 'ਮਜ਼ਦੂਰ', fisherman: 'ਮਛੇਰੇ', family: 'ਪਰਿਵਾਰ', beneficiary: 'ਯੋਗ ਲਾਭਪਾਤਰੀ', aid: 'ਵਿੱਤੀ ਸਹਾਇਤਾ', online: 'ਆਨਲਾਈਨ', offline: 'ਆਫਲਾਈਨ', docs: 'ਲੋੜੀਂਦੇ ਦਸਤਾਵੇਜ਼', apply: 'ਅਰਜ਼ੀ ਦਾ ਤਰੀਕਾ', template: '{scope} ਦੀ ਯੋਜਨਾ। ਲਾਭਪਾਤਰੀ: {audience}। ਸਹਾਇਤਾ: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  sa: { central: 'केन्द्रीयशासनम्', state: 'राज्यशासनम्', student: 'छात्राः', collegeStudent: 'महाविद्यालयस्य छात्राः', schoolStudent: 'विद्यालयस्य छात्राः', farmer: 'कृषकाः', woman: 'महिलाः', entrepreneur: 'उद्यमिनः', worker: 'श्रमिकाः', fisherman: 'मत्स्यजीविनः', family: 'परिवारः', beneficiary: 'योग्याः लाभार्थिनः', aid: 'आर्थिकसहायता', online: 'अन्तर्जाले', offline: 'प्रत्यक्षम्', docs: 'आवश्यकानि प्रमाणपत्राणि', apply: 'आवेदनविधिः', template: '{scope}स्य योजना। लाभार्थिनः: {audience}। सहायता: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  sat: { central: 'ᱠᱮᱱᱫᱨᱤᱭ ᱥᱚᱨᱠᱟᱨ', state: 'ᱨᱟᱡᱽᱭᱚ ᱥᱚᱨᱠᱟᱨ', student: 'ᱪᱷᱟᱛᱨᱚ', collegeStudent: 'ᱠᱚᱞᱮᱡᱽ ᱪᱷᱟᱛᱨᱚ', schoolStudent: 'ᱥᱠᱩᱞ ᱪᱷᱟᱛᱨᱚ', farmer: 'ᱪᱟᱥᱤ', woman: 'ᱠᱩᱲᱤ', entrepreneur: 'ᱵᱮᱯᱟᱨᱤ', worker: 'ᱠᱟᱹᱢᱤᱡ', fisherman: 'ᱡᱟᱞᱤᱭᱟ', family: 'ᱯᱟᱨᱤᱵᱟᱨ', beneficiary: 'ᱡᱚᱜᱽᱭᱚᱛᱟᱱᱟᱜ ᱞᱟᱵᱷᱟᱨᱛᱷᱤ', aid: 'ᱟᱹᱨᱛᱷᱤᱠ ᱜᱚᱲᱚ', online: 'ᱚᱱᱞᱟᱭᱤᱱ', offline: 'ᱚᱯᱷᱞᱟᱭᱤᱱ', docs: 'ᱞᱟᱹᱠᱛᱤ ᱠᱟᱜᱚᱡ', apply: 'ᱟᱨᱡᱤ ᱨᱮᱭᱟᱜ ᱛᱟᱹᱨᱤᱠᱟ', template: '{scope} ᱨᱮᱭᱟᱜ ᱥᱠᱤᱢ। ᱞᱟᱵᱷᱟᱨᱛᱷᱤ: {audience}। ᱜᱚᱲᱚ: {benefit}। {docs}: {documents}। {apply}: {application}।' },
  sd: { central: 'مرڪزي حڪومت', state: 'رياستي حڪومت', student: 'شاگرد', collegeStudent: 'ڪاليج جا شاگرد', schoolStudent: 'اسڪول جا شاگرد', farmer: 'هاري', woman: 'عورت', entrepreneur: 'ڪاروباري', worker: 'مزدور', fisherman: 'مهاڻا', family: 'خاندان', beneficiary: 'لائق فائدو وٺندڙ', aid: 'مالي مدد', online: 'آن لائين', offline: 'آف لائين', docs: 'ضروري دستاويز', apply: 'درخواست جو طريقو', template: '{scope} جي اسڪيم۔ فائدو وٺندڙ: {audience}۔ مدد: {benefit}۔ {docs}: {documents}۔ {apply}: {application}۔' },
  ta: { central: 'மத்திய அரசு', state: 'மாநில அரசு', student: 'மாணவர்கள்', collegeStudent: 'கல்லூரி மாணவர்கள்', schoolStudent: 'பள்ளி மாணவர்கள்', farmer: 'விவசாயிகள்', woman: 'பெண்கள்', entrepreneur: 'தொழில்முனைவோர்', worker: 'தொழிலாளர்கள்', fisherman: 'மீனவர்கள்', family: 'குடும்பங்கள்', beneficiary: 'தகுதியுள்ள பயனாளிகள்', aid: 'நிதி உதவி', online: 'இணையவழியில்', offline: 'நேரடியாக', docs: 'தேவையான ஆவணங்கள்', apply: 'விண்ணப்ப முறை', template: '{scope} திட்டம். பயனாளிகள்: {audience}. உதவி: {benefit}. {docs}: {documents}. {apply}: {application}.' },
  te: { central: 'కేంద్ర ప్రభుత్వం', state: 'రాష్ట్ర ప్రభుత్వం', student: 'విద్యార్థులు', collegeStudent: 'కళాశాల విద్యార్థులు', schoolStudent: 'పాఠశాల విద్యార్థులు', farmer: 'రైతులు', woman: 'మహిళలు', entrepreneur: 'వ్యాపారవేత్తలు', worker: 'కార్మికులు', fisherman: 'మత్స్యకారులు', family: 'కుటుంబాలు', beneficiary: 'అర్హులైన లబ్ధిదారులు', aid: 'ఆర్థిక సహాయం', online: 'ఆన్‌లైన్‌లో', offline: 'నేరుగా', docs: 'అవసరమైన పత్రాలు', apply: 'దరఖాస్తు విధానం', template: '{scope} పథకం. లబ్ధిదారులు: {audience}. సహాయం: {benefit}. {docs}: {documents}. {apply}: {application}.' },
  ur: { central: 'مرکزی حکومت', state: 'ریاستی حکومت', student: 'طلبہ', collegeStudent: 'کالج کے طلبہ', schoolStudent: 'اسکول کے طلبہ', farmer: 'کسان', woman: 'خواتین', entrepreneur: 'کاروباری افراد', worker: 'مزدور', fisherman: 'ماہی گیر', family: 'خاندان', beneficiary: 'اہل مستفیدین', aid: 'مالی مدد', online: 'آن لائن', offline: 'ذاتی طور پر', docs: 'ضروری دستاویزات', apply: 'درخواست کا طریقہ', template: '{scope} کی اسکیم۔ مستفیدین: {audience}۔ مدد: {benefit}۔ {docs}: {documents}۔ {apply}: {application}۔' }
};

const STATE_NAMES = {
  ta: { 'Tamil Nadu': 'தமிழ்நாடு' },
  hi: { 'Tamil Nadu': 'तमिलनाडु' },
  te: { 'Tamil Nadu': 'తమిళనాడు' },
  bn: { 'Tamil Nadu': 'তামিলনাড়ু' },
  mr: { 'Tamil Nadu': 'तामिळनाडू' }
};

const SUMMARY_DOCS_FALLBACK = {
  as: 'চৰকাৰী পৰ্টেলত পৰীক্ষা কৰক', bn: 'সরকারি পোর্টালে যাচাই করুন',
  brx: 'सरकारी पोर्टेलआव नाय', doi: 'सरकारी पोर्टल पर जांचो',
  gu: 'સરકારી પોર્ટલ પર તપાસો', hi: 'सरकारी पोर्टल पर जाँचें',
  kn: 'ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ', ks: 'سرکاری پورٹل پٮ۪ٹھ جانچو',
  gom: 'सरकारी पोर्टलाचेर तपासात', mai: 'सरकारी पोर्टल पर जाँचू',
  ml: 'ഔദ്യോഗിക പോർട്ടലിൽ പരിശോധിക്കുക', mni: 'ꯁꯔꯀꯥꯔꯒꯤ ꯄꯣꯔꯇꯦꯜꯗ ꯌꯦꯡꯕꯤꯌꯨ',
  mr: 'अधिकृत पोर्टलवर तपासा', ne: 'आधिकारिक पोर्टलमा जाँच्नुहोस्',
  or: 'ସରକାରୀ ପୋର୍ଟାଲରେ ଯାଞ୍ଚ କରନ୍ତୁ', pa: 'ਸਰਕਾਰੀ ਪੋਰਟਲ ਉੱਤੇ ਜਾਂਚੋ',
  sa: 'राजकीयजालस्थले परीक्ष्यताम्', sat: 'ᱥᱚᱨᱠᱟᱨᱤ ᱯᱚᱨᱴᱟᱞ ᱨᱮ ᱧᱮᱞ ᱢᱮ',
  sd: 'سرڪاري پورٽل تي چڪاس ڪريو', ta: 'அதிகாரப்பூர்வ இணையதளத்தில் சரிபார்க்கவும்',
  te: 'అధికారిక పోర్టల్‌లో తనిఖీ చేయండి', ur: 'سرکاری پورٹل پر تصدیق کریں'
};

const BENEFICIARY_PATTERNS = [
  ['collegeStudent', /\b(?:college|university|higher education|postgraduate|undergraduate|degree|technical education)\b/i],
  ['schoolStudent', /\b(?:school|class\s*(?:[1-9]|1[0-2])|standard\s*(?:[1-9]|1[0-2]))\b/i],
  ['student', /\b(?:student|students|scholarship|pupil|education|training|trainee)\b/i],
  ['farmer', /\b(?:farmer|farmers|agricultur|cultivator)\b/i],
  ['fisherman', /\b(?:fisher|fisherman|fishermen|fishing)\b/i],
  ['woman', /\b(?:women|woman|girl|maternity|female)\b/i],
  ['entrepreneur', /\b(?:entrepreneur|enterprise|business|startup|msme)\b/i],
  ['worker', /\b(?:worker|labou?rer|artisan|weaver|employment|skill training)\b/i],
  ['family', /\b(?:family|families|household|households)\b/i]
];

function extractSummaryAmounts(value) {
  const amountPattern = /(?:₹|Rs\.?|INR)\s*[\d,]+(?:\.\d+)?(?:\s*(?:to|–|—|-)\s*(?:₹|Rs\.?|INR)?\s*[\d,]+(?:\.\d+)?)?/gi;
  return [...new Set(String(value || '').match(amountPattern) || [])]
    .slice(0, 3)
    .map(amount => amount.replace(/Rs\.?|INR/ig, '₹').replace(/\s*\/-?/g, '').replace(/\s+/g, ' ').trim());
}

function createLocalizedSummary(record, languageCode) {
  const copy = SUMMARY_COPY[languageCode];
  if (!copy) throw new RangeError(`Unsupported summary language: ${languageCode}`);
  const source = [record.scheme_name, record.schemeCategory, record.tags?.join(' '), record.details, record.benefits, record.eligibility].join(' ');
  let audienceKeys = [...new Set(BENEFICIARY_PATTERNS
    .filter(([, pattern]) => pattern.test(source))
    .map(([key]) => key))];
  if (audienceKeys.includes('collegeStudent') || audienceKeys.includes('schoolStudent')) {
    audienceKeys = audienceKeys.filter(key => key !== 'student');
  }
  if (audienceKeys.includes('fisherman')) audienceKeys = audienceKeys.filter(key => key !== 'farmer');
  const audience = audienceKeys.length
    ? audienceKeys.map(key => copy[key]).join(', ')
    : copy.beneficiary;
  const scopeName = languageCode === 'en'
    ? (record.level === 'Central' ? 'Central Government' : `${record.regions?.[0] || 'State'} Government`)
    : (record.level === 'Central' ? copy.central : `${(STATE_NAMES[languageCode] || {})[record.regions?.[0]] || record.regions?.[0] || ''} ${copy.state}`.trim());
  const amountText = extractSummaryAmounts(record.benefits).length
    ? extractSummaryAmounts(record.benefits)
    : extractSummaryAmounts(record.details);
  const benefit = amountText.length ? amountText.join(', ') : copy.aid;
  const docsSource = String(record.documents || '');
  const documentNames = [
    [/aadhaar|aadhar/i, 'Aadhaar Card'],
    [/income certificate|income proof/i, 'Income Certificate'],
    [/(?:community|caste|tribe).*certificate|certificate.*(?:community|caste|tribe)/i, 'Community Certificate'],
    [/bonafide/i, 'Bonafide Certificate'],
    [/marksheet|mark sheet/i, 'Marksheet'],
    [/bank passbook|passbook|bank account/i, 'Bank Passbook'],
    [/ration card/i, 'Ration Card'],
    [/residence certificate|residential certificate|proof of residence/i, 'Residence Certificate'],
    [/photograph|passport.size photo/i, 'Photograph']
  ];
  const documents = documentNames
    .filter(([pattern]) => pattern.test(docsSource))
    .map(([, name]) => name)
    .slice(0, 5);
  const applicationText = String(record.application || '');
  const url = applicationText.match(/https?:\/\/[^\s),]+/i)?.[0] || '';
  const applicationMode = /\b(?:online|website|portal)\b|https?:\/\//i.test(applicationText)
    ? copy.online
    : /\boffline\b|hard copy|in person|visit (?:the )?(?:office|department|authority)/i.test(applicationText)
      ? copy.offline
      : '';
  const application = url
    ? `${applicationMode ? `${applicationMode}: ` : ''}${url}`
    : applicationMode || SUMMARY_DOCS_FALLBACK[languageCode];
  const scope = record.level === 'Central' ? copy.central : scopeName;
  const facts = {
    scope,
    audience,
    benefit,
    docs: copy.docs,
    documents: documents.length ? documents.join(', ') : SUMMARY_DOCS_FALLBACK[languageCode],
    apply: copy.apply,
    application
  };
  const text = copy.template.replace(/\{(\w+)\}/g, (_match, key) => facts[key] || '');
  return {
    scope,
    audience,
    benefit,
    documents,
    application,
    text
  };
}

function normalizeQueryText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function containsPhrase(normalizedText, phrase) {
  const normalizedPhrase = normalizeQueryText(phrase);
  return normalizedPhrase.length > 0 && ` ${normalizedText} `.includes(` ${normalizedPhrase} `);
}

const GENERIC_GOVERNMENT_TERMS = new Set([
  'government', 'governments', 'govt', 'सरकार', 'সরকার', 'সরকাৰ', 'حکومت',
  'સરકાર', 'அரசு', 'ప్రభుత్వం', 'ಸರ್ಕಾರ', 'സർക്കാർ', 'ਸਰਕਾਰ', 'ସରକାର',
  'ꯁꯔꯀꯥꯔ', 'ᱥᱚᱨᱠᱟᱨ',
  'help', 'assistance', 'support', 'aid', 'உதவி', 'सहायता', 'मदद',
  'সহায়তা', 'সহায়', 'સહાય', 'મદદ', 'ਮਦਦ', 'ਸਹਾਇਤਾ', 'مدد',
  'સહાયતા', 'സഹായം', 'സഹായ', 'సహాయం', 'సహాయ', 'ಸಹಾಯ', 'ಸಹಾಯತೆ',
  'ସହାୟତା', 'ꯃꯇꯦꯡ', 'ᱢᱚᱫᱚᱫ'
]);

function groupMatches(normalizedText, group) {
  return group.aliases.some(alias => {
    const normalizedAlias = normalizeQueryText(alias);
    if (containsPhrase(normalizedText, normalizedAlias)) return true;
    return normalizedAlias.split(' ').some(term =>
      term.length > 1
      && !GENERIC_GOVERNMENT_TERMS.has(term)
      && containsPhrase(normalizedText, term)
    );
  });
}

function expandRegionalQuery(query) {
  const normalized = normalizeQueryText(query);
  const expansions = [];
  for (const group of [...QUERY_TERM_GROUPS, ...SCOPE_TERM_GROUPS]) {
    if (groupMatches(normalized, group)) expansions.push(group.english);
  }
  return [...new Set(expansions)].join(' ');
}

module.exports = {
  createLocalizedSummary,
  LOCALIZED_WORDS,
  QUERY_TERM_GROUPS,
  SCOPE_TERM_GROUPS,
  expandRegionalQuery
};

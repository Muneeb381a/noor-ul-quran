// Islamic guides: Ayat al-Kursi, Jumu'ah, fasting, Eid.
// Block kinds: p (text), ul (list), note, dua {ar, tr, en, ur}, v (madhab variant: hanafi / other), ayah (live Quran text).
// Every text is {en, ur}. Only widely agreed rulings are stated plainly; differences are shown as variants.
// NEEDS SCHOLAR REVIEW before release (rulings, wording, Urdu, Arabic).
const p = (en, ur) => ({ k: 'p', en, ur });
const ul = (en, ur) => ({ k: 'ul', en, ur });
const note = (en, ur) => ({ k: 'note', en, ur });
const v = (hanafi, other) => ({ k: 'v', hanafi, other });
const dua = (ar, tr, en, ur) => ({ k: 'dua', ar, tr, en, ur });

export const GUIDES = [
  {
    id: 'kursi', icon: 'book', arabic: 'آية الكرسي', tone: '#7c3aed',
    title: { en: 'Ayat al-Kursi', ur: 'آیت الکرسی' },
    desc: { en: 'The greatest verse of the Quran: its text, meaning, virtues and when to recite it.', ur: 'قرآن کی عظیم ترین آیت: متن، ترجمہ، فضیلت اور پڑھنے کے اوقات۔' },
    sections: [
      { id: 'text', title: { en: 'The verse', ur: 'آیت' }, blocks: [{ k: 'ayah', ref: '2:255', surah: 2, ayah: 255, audio: 262 }] },
      { id: 'virtue', title: { en: 'Its virtue', ur: 'فضیلت' }, blocks: [
        p('The Prophet ﷺ told Ubayy ibn Ka‘b (may Allah be pleased with him) that Ayat al-Kursi is the greatest verse in the Book of Allah (Sahih Muslim).',
          'نبی کریم ﷺ نے ابی بن کعب رضی اللہ عنہ کو بتایا کہ آیت الکرسی کتاب اللہ کی سب سے عظیم آیت ہے (صحیح مسلم)۔'),
        p('Whoever recites it at night is given a guardian from Allah, and Shaytan will not come near him until morning (Sahih al-Bukhari).',
          'جو رات کو اسے پڑھے اس کے لیے اللہ کی طرف سے ایک نگہبان مقرر ہو جاتا ہے اور صبح تک شیطان اس کے قریب نہیں آتا (صحیح بخاری)۔'),
        p('It is reported that whoever recites it after every obligatory prayer, only death stands between him and Paradise (an-Nasa’i, ‘Amal al-Yawm wal-Laylah; graded sahih by a number of scholars).',
          'روایت ہے کہ جو ہر فرض نماز کے بعد اسے پڑھے اسے جنت میں داخل ہونے سے صرف موت روکتی ہے (نسائی، عمل الیوم واللیلہ؛ کئی علماء نے اسے صحیح کہا ہے)۔'),
      ] },
      { id: 'when', title: { en: 'When to recite it', ur: 'کب پڑھیں' }, blocks: [
        ul(['After every obligatory prayer', 'Before sleeping', 'In the morning and the evening azkaar', 'When leaving the house and when you feel afraid'],
           ['ہر فرض نماز کے بعد', 'سونے سے پہلے', 'صبح اور شام کے اذکار میں', 'گھر سے نکلتے وقت اور خوف محسوس ہونے پر']),
        note('Recite it with understanding and trust in Allah. It is a verse of remembrance and protection, not a charm.',
             'اسے سمجھ کر اور اللہ پر بھروسے کے ساتھ پڑھیں۔ یہ ذکر اور حفاظت کی آیت ہے، کوئی تعویذ یا منتر نہیں۔'),
      ] },
      { id: 'learn', title: { en: 'Memorise it', ur: 'یاد کرنے کا طریقہ' }, blocks: [
        ul(['Listen to the recitation above, one phrase at a time.', 'Repeat each phrase 5 times, then join two phrases.', 'Recite the whole verse after each prayer; most people know it within a week.', 'Test yourself in the Hifz Test.'],
           ['اوپر دی گئی تلاوت ایک ایک جملہ کر کے سنیں۔', 'ہر جملہ 5 بار دہرائیں، پھر دو جملے ملائیں۔', 'ہر نماز کے بعد پوری آیت پڑھیں؛ عموماً ایک ہفتے میں یاد ہو جاتی ہے۔', 'حفظ ٹیسٹ میں خود کو آزمائیں۔']),
      ] },
    ],
  },

  {
    id: 'jumuah', icon: 'calendar', arabic: 'يوم الجمعة', tone: '#0d9488',
    title: { en: 'Jumu‘ah (Friday)', ur: 'جمعہ کے احکام' },
    desc: { en: 'Preparing for Friday, the khutba, the prayer and the Sunnahs of the day.', ur: 'جمعہ کی تیاری، خطبہ، نماز اور اس دن کی سنتیں۔' },
    sections: [
      { id: 'merit', title: { en: 'The best day of the week', ur: 'ہفتے کا بہترین دن' }, blocks: [
        p('The Prophet ﷺ said that the best day on which the sun rises is Friday (Sahih Muslim). Adam (peace be upon him) was created on this day.',
          'نبی کریم ﷺ نے فرمایا کہ بہترین دن جس پر سورج طلوع ہوتا ہے جمعہ کا دن ہے (صحیح مسلم)۔ اسی دن آدم علیہ السلام کی تخلیق ہوئی۔'),
        p('Allah says: “O you who believe, when the call is made for prayer on Friday, hasten to the remembrance of Allah and leave trade.” (Quran 62:9)',
          'اللہ تعالیٰ فرماتا ہے: «اے ایمان والو! جب جمعہ کے دن نماز کے لیے اذان دی جائے تو اللہ کے ذکر کی طرف دوڑو اور خرید و فروخت چھوڑ دو» (سورۃ الجمعہ 9)۔'),
      ] },
      { id: 'prepare', title: { en: 'Preparing for Jumu‘ah', ur: 'جمعہ کی تیاری' }, blocks: [
        ul(['Take a ghusl (bath) on Friday; the Prophet ﷺ stressed it.', 'Clean your teeth with the miswak, trim nails, wear clean, good clothes.', 'Use perfume (men).', 'Go early to the mosque; the earlier, the greater the reward.', 'Walk calmly and do not step over people in the rows.'],
           ['جمعہ کے دن غسل کریں؛ نبی کریم ﷺ نے اس کی تاکید فرمائی۔', 'مسواک کریں، ناخن تراشیں اور صاف ستھرے اچھے کپڑے پہنیں۔', 'مرد خوشبو لگائیں۔', 'مسجد جلدی جائیں؛ جتنا جلدی اتنا زیادہ ثواب۔', 'سکون سے چلیں اور صفوں میں لوگوں کو پھلانگ کر نہ جائیں۔']),
      ] },
      { id: 'khutba', title: { en: 'The khutba', ur: 'خطبہ' }, blocks: [
        p('The imam gives two khutbas before the prayer. Listen to them in silence. The Prophet ﷺ said that if you tell your neighbour “be quiet” while the imam is speaking, you have spoken idly (Bukhari and Muslim).',
          'امام نماز سے پہلے دو خطبے دیتا ہے۔ انہیں خاموشی سے سنیں۔ نبی کریم ﷺ نے فرمایا کہ امام کے خطبے کے دوران تم نے اپنے ساتھی کو «چپ رہو» بھی کہا تو تم نے لغو بات کی (بخاری و مسلم)۔'),
        ul(['Do not play with your phone, the carpet or pebbles during the khutba.', 'Answering the azan and making dua in your heart is fine.'],
           ['خطبے کے دوران موبائل، قالین یا کنکریوں سے نہ کھیلیں۔', 'اذان کا جواب دینا اور دل میں دعا کرنا درست ہے۔']),
      ] },
      { id: 'prayer', title: { en: 'The prayer', ur: 'جمعہ کی نماز' }, blocks: [
        p('Jumu‘ah is two rak‘ahs, prayed aloud behind the imam after the khutba. It takes the place of Dhuhr. It is obligatory for adult, resident men; women and travellers are excused but may pray it, and a woman who prays it does not need to pray Dhuhr.',
          'جمعہ کی نماز دو رکعت ہے جو خطبے کے بعد امام کے پیچھے جہری پڑھی جاتی ہے اور ظہر کی جگہ ہے۔ یہ بالغ، مقیم مردوں پر فرض ہے؛ عورتوں اور مسافروں پر فرض نہیں مگر پڑھ لیں تو ظہر ادا کرنے کی ضرورت نہیں۔'),
        v({ en: 'Sunnah: 4 rak‘ahs before the fard, then 2 fard, then 4 sunnah, then 2 sunnah, and 2 nafl.', ur: 'سنت: فرض سے پہلے 4 رکعت سنت، پھر 2 رکعت فرض، پھر 4 سنت، پھر 2 سنت اور 2 نفل۔' },
          { en: 'Pray two rak‘ahs of Tahiyyat al-Masjid on entering, then the 2 fard, then 2 or 4 rak‘ahs of sunnah after the prayer.', ur: 'مسجد میں داخل ہو کر دو رکعت تحیۃ المسجد، پھر 2 رکعت فرض، پھر بعد میں 2 یا 4 رکعت سنت۔' }),
      ] },
      { id: 'sunnah', title: { en: 'Sunnahs of the day', ur: 'اس دن کی سنتیں' }, blocks: [
        ul(['Recite Surah al-Kahf. It is reported that it gives light between this Friday and the next (al-Hakim; graded hasan by a number of scholars).',
            'Send many salawat on the Prophet ﷺ (Abu Dawud).',
            'Make plenty of dua. There is an hour on Friday in which a Muslim who asks Allah for good is given it (Bukhari and Muslim). Scholars differ on when it is; the most mentioned times are between the imam sitting for the khutba until the prayer ends, and the last hour before Maghrib.',
            'Visit relatives and the sick, and give sadaqah.'],
           ['سورۃ الکہف پڑھیں۔ روایت ہے کہ یہ اس جمعہ سے اگلے جمعہ تک نور عطا کرتی ہے (حاکم؛ کئی علماء نے حسن کہا)۔',
            'نبی کریم ﷺ پر کثرت سے درود بھیجیں (ابو داود)۔',
            'بہت دعا کریں۔ جمعہ میں ایک گھڑی ہے جس میں مسلمان اللہ سے خیر مانگے تو اسے عطا ہوتی ہے (بخاری و مسلم)۔ اس کے وقت میں علماء کا اختلاف ہے؛ زیادہ ذکر ہونے والے وقت امام کے خطبے کے لیے بیٹھنے سے نماز ختم ہونے تک اور مغرب سے پہلے کی آخری گھڑی ہیں۔',
            'رشتہ داروں اور بیماروں سے ملیں اور صدقہ دیں۔']),
        note('Do not fast on Friday alone, unless it follows or is followed by another fast (Bukhari and Muslim).',
             'صرف جمعہ کا روزہ اکیلا نہ رکھیں، سوائے اس کے کہ اس سے پہلے یا بعد کا دن بھی روزے میں ہو (بخاری و مسلم)۔'),
      ] },
    ],
  },

  {
    id: 'fasting', icon: 'moon', arabic: 'أحكام الصيام', tone: '#0284c7',
    title: { en: 'Rulings of Fasting', ur: 'روزے کے احکام' },
    desc: { en: 'Intention, sehri and iftar, what breaks the fast, exemptions, qaza and voluntary fasts.', ur: 'نیت، سحری و افطار، روزہ توڑنے والی چیزیں، رخصتیں، قضا اور نفلی روزے۔' },
    sections: [
      { id: 'basics', title: { en: 'The basics', ur: 'بنیادی باتیں' }, blocks: [
        p('Fasting in Ramadan is one of the five pillars of Islam. The fast lasts from true dawn (Fajr) until sunset (Maghrib): no eating, drinking or marital relations.',
          'رمضان کے روزے اسلام کے پانچ ارکان میں سے ہیں۔ روزہ صبح صادق (فجر) سے غروبِ آفتاب (مغرب) تک ہوتا ہے: اس میں کھانا، پینا اور ازدواجی تعلق منع ہے۔'),
        p('The intention is in the heart; saying it aloud is not required. It is best to make the intention before Fajr each night.',
          'نیت دل کے ارادے کا نام ہے؛ زبان سے کہنا ضروری نہیں۔ بہتر ہے کہ ہر رات فجر سے پہلے نیت کر لیں۔'),
        dua('وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ', 'Wa bisawmi ghadin nawaytu min shahri Ramadan',
            'I intend to fast tomorrow in the month of Ramadan. (A wording commonly used; the intention itself is of the heart.)',
            'میں رمضان کے مہینے کے کل کے روزے کی نیت کرتا ہوں۔ (یہ الفاظ عام طور پر پڑھے جاتے ہیں؛ اصل نیت دل کی ہے۔)'),
      ] },
      { id: 'sehri', title: { en: 'Sehri and iftar', ur: 'سحری اور افطار' }, blocks: [
        ul(['Eat sehri; the Prophet ﷺ said there is blessing in it (Bukhari and Muslim).', 'Hasten to break the fast when the sun has set; do not delay it (Bukhari and Muslim).', 'Break it with fresh dates, or dates, or water (Abu Dawud and at-Tirmidhi).'],
           ['سحری کھائیں؛ نبی کریم ﷺ نے فرمایا اس میں برکت ہے (بخاری و مسلم)۔', 'سورج ڈوبتے ہی افطار میں جلدی کریں، تاخیر نہ کریں (بخاری و مسلم)۔', 'تازہ کھجور، نہ ہو تو کھجور، وہ بھی نہ ہو تو پانی سے افطار کریں (ابو داود، ترمذی)۔']),
        dua('ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', 'Dhahaba az-zama’u wabtallati al-‘urooqu wa thabata al-ajru in sha’ Allah',
            'The thirst has gone, the veins are moist, and the reward is confirmed, if Allah wills. (Abu Dawud)',
            'پیاس بجھ گئی، رگیں تر ہو گئیں اور ان شاء اللہ اجر ثابت ہو گیا۔ (ابو داود)'),
        dua('اللَّهُمَّ لَكَ صُمْتُ وَبِكَ آمَنْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ', 'Allahumma laka sumtu wa bika amantu wa ‘ala rizqika aftartu',
            'O Allah, for You I fasted, in You I believed, and with Your provision I broke my fast. (Widely recited; its chain of narration is weak, so the dua above is the stronger one.)',
            'اے اللہ! میں نے تیرے لیے روزہ رکھا، تجھ پر ایمان لایا اور تیرے رزق سے افطار کیا۔ (یہ عام طور پر پڑھی جاتی ہے؛ اس کی سند کمزور ہے، اس لیے اوپر والی دعا زیادہ مضبوط ہے۔)'),
      ] },
      { id: 'breaks', title: { en: 'What breaks the fast', ur: 'روزہ توڑنے والی چیزیں' }, blocks: [
        ul(['Eating or drinking on purpose', 'Marital relations', 'Vomiting on purpose', 'Menstruation or postnatal bleeding, even a moment before sunset'],
           ['جان بوجھ کر کھانا یا پینا', 'ازدواجی تعلق', 'جان بوجھ کر قے کرنا', 'حیض یا نفاس، چاہے غروب سے ذرا پہلے آئے']),
      ] },
      { id: 'notbreak', title: { en: 'What does not break it', ur: 'جن سے روزہ نہیں ٹوٹتا' }, blocks: [
        ul(['Eating or drinking by mistake: the Prophet ﷺ said that Allah fed him and gave him drink (Bukhari and Muslim)', 'Vomiting that was not on purpose', 'Using the miswak', 'Taking a bath, or a wet dream', 'A blood test or an injection that is not food'],
           ['بھول کر کھانا یا پینا: نبی کریم ﷺ نے فرمایا کہ اسے اللہ نے کھلایا اور پلایا ہے (بخاری و مسلم)', 'بغیر ارادے کے قے آ جانا', 'مسواک کرنا', 'نہانا یا احتلام ہونا', 'خون کا ٹیسٹ یا ایسا ٹیکہ جو غذا نہ ہو']),
        note('Scholars differ about eye and ear drops, inhalers and similar medicines. If you are unsure, ask a trusted scholar.',
             'آنکھ، کان کے قطرے، انہیلر اور اس طرح کی دواؤں کے بارے میں علماء کا اختلاف ہے۔ شک ہو تو کسی معتبر عالم سے پوچھ لیں۔'),
      ] },
      { id: 'exempt', title: { en: 'Exemptions, qaza and fidya', ur: 'رخصتیں، قضا اور فدیہ' }, blocks: [
        p('The ill, travellers, women in menstruation or postnatal bleeding may leave the fast and make up the missed days later (Quran 2:184). Make them up before the next Ramadan.',
          'بیمار، مسافر اور حیض یا نفاس والی خواتین روزہ چھوڑ سکتی ہیں اور بعد میں چھوٹے ہوئے روزے قضا کریں (البقرہ 184)۔ اگلے رمضان سے پہلے قضا پوری کر لیں۔'),
        p('Those who cannot fast and have no hope of being able to, such as the very old or the permanently ill, feed one poor person for each day missed (fidya).',
          'جو روزہ نہیں رکھ سکتے اور آئندہ بھی طاقت کی امید نہیں، جیسے بہت بوڑھے یا مستقل بیمار، وہ ہر روزے کے بدلے ایک مسکین کو کھانا کھلائیں (فدیہ)۔'),
        p('Pregnant and breastfeeding women who fear for themselves or the child may leave the fast. Scholars differ on whether they make up the days, or feed a poor person, or both.',
          'حاملہ اور دودھ پلانے والی خواتین اپنی یا بچے کی جان کے خوف سے روزہ چھوڑ سکتی ہیں۔ پھر قضا کرنی ہے یا فدیہ دینا ہے یا دونوں، اس میں علماء کا اختلاف ہے۔'),
        v({ en: 'Breaking a Ramadan fast on purpose by eating, drinking or marital relations requires qaza and also kaffara: fast 60 days in a row, or feed 60 poor people.', ur: 'رمضان کا روزہ جان بوجھ کر کھانے، پینے یا ازدواجی تعلق سے توڑا تو قضا کے ساتھ کفارہ بھی لازم ہے: لگاتار 60 روزے یا 60 مسکینوں کو کھانا۔' },
          { en: 'Kaffara is required in all schools for marital relations during the day in Ramadan: free a slave, or fast two months in a row, or feed 60 poor people. For deliberately eating or drinking, scholars differ, so ask a scholar.', ur: 'رمضان کے دن میں ازدواجی تعلق پر تمام مذاہب میں کفارہ لازم ہے: غلام آزاد کرنا، یا لگاتار دو ماہ کے روزے، یا 60 مسکینوں کو کھانا۔ جان بوجھ کر کھانے پینے میں علماء کا اختلاف ہے، کسی عالم سے پوچھیں۔' }),
      ] },
      { id: 'manners', title: { en: 'Manners of the fasting person', ur: 'روزے دار کے آداب' }, blocks: [
        p('The Prophet ﷺ said that whoever does not give up false speech and acting upon it, Allah has no need of his giving up food and drink (Sahih al-Bukhari).',
          'نبی کریم ﷺ نے فرمایا کہ جو جھوٹ بولنا اور اس پر عمل کرنا نہ چھوڑے تو اللہ کو اس کے کھانا پینا چھوڑنے کی کوئی ضرورت نہیں (صحیح بخاری)۔'),
        ul(['Guard your tongue and eyes; avoid arguing and backbiting.', 'Make dua at iftar; the fasting person’s dua is not turned away (Ibn Majah).', 'Recite the Quran, give sadaqah, pray taraweeh.', 'Look for Laylat al-Qadr in the odd nights of the last ten nights.'],
           ['زبان اور نگاہ کی حفاظت کریں؛ بحث اور غیبت سے بچیں۔', 'افطار کے وقت دعا کریں؛ روزے دار کی دعا رد نہیں ہوتی (ابن ماجہ)۔', 'قرآن پڑھیں، صدقہ دیں اور تراویح پڑھیں۔', 'آخری عشرے کی طاق راتوں میں لیلۃ القدر تلاش کریں۔']),
      ] },
      { id: 'nafl', title: { en: 'Voluntary fasts', ur: 'نفلی روزے' }, blocks: [
        ul(['Six days of Shawwal after Ramadan (Sahih Muslim)', 'Mondays and Thursdays (at-Tirmidhi)', 'The white days: 13th, 14th and 15th of each Hijri month (an-Nasa’i)', 'The Day of Arafah, 9 Dhul Hijjah, for those not on Hajj (Sahih Muslim)', 'Ashura, 10 Muharram, with the 9th or the 11th (Sahih Muslim)'],
           ['رمضان کے بعد شوال کے چھ روزے (صحیح مسلم)', 'پیر اور جمعرات کا روزہ (ترمذی)', 'ایامِ بیض: ہر ہجری مہینے کی 13، 14 اور 15 تاریخ (نسائی)', 'یومِ عرفہ، 9 ذوالحجہ، اس کے لیے جو حج پر نہ ہو (صحیح مسلم)', 'عاشورہ، 10 محرم، اس کے ساتھ 9 یا 11 محرم کا روزہ (صحیح مسلم)']),
        note('Fasting is forbidden on the two Eid days. Fasting is also not allowed on the days of Tashreeq (11th–13th Dhul Hijjah) for most scholars.',
             'دونوں عیدوں کے دن روزہ رکھنا حرام ہے۔ زیادہ تر علماء کے نزدیک ایامِ تشریق (11 تا 13 ذوالحجہ) میں بھی روزہ جائز نہیں۔'),
      ] },
    ],
  },

  {
    id: 'eid', icon: 'star', arabic: 'صلاة العيد', tone: '#b45309',
    title: { en: 'Eid Guide', ur: 'عید کی نماز اور آداب' },
    desc: { en: 'How to pray the Eid prayer, what to recite on the way and on return, and the Sunnahs of Eid.', ur: 'عید کی نماز کا طریقہ، آتے جاتے کیا پڑھیں، اور عید کی سنتیں۔' },
    sections: [
      { id: 'before', title: { en: 'Before going out', ur: 'گھر سے نکلنے سے پہلے' }, blocks: [
        ul(['Take a ghusl, wear your best clothes and use perfume (men).', 'Eid al-Fitr: eat some dates before going out, an odd number if you can (Bukhari).', 'Eid al-Adha: the Sunnah is to eat only after returning from the prayer (at-Tirmidhi and Ahmad).', 'Give Sadaqat al-Fitr before the Eid prayer (Bukhari). It is one sa‘ of staple food per person, or its value; ask your local scholars for the amount in your country.'],
           ['غسل کریں، بہترین کپڑے پہنیں اور مرد خوشبو لگائیں۔', 'عید الفطر: نکلنے سے پہلے کچھ کھجوریں کھائیں، ہو سکے تو طاق تعداد میں (بخاری)۔', 'عید الاضحیٰ: سنت یہ ہے کہ نماز سے واپسی کے بعد کھائیں (ترمذی، احمد)۔', 'صدقۂ فطر عید کی نماز سے پہلے ادا کریں (بخاری)۔ یہ فی کس ایک صاع غذا یا اس کی قیمت ہے؛ اپنے ملک میں مقدار علماء سے معلوم کریں۔']),
      ] },
      { id: 'going', title: { en: 'On the way to the prayer', ur: 'عید گاہ جاتے ہوئے' }, blocks: [
        p('Recite the takbeer on the way to the place of prayer, until the prayer begins.',
          'عید گاہ جاتے ہوئے نماز شروع ہونے تک تکبیر پڑھتے رہیں۔'),
        dua('اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ', 'Allahu akbar, Allahu akbar, la ilaha illa Allah, wallahu akbar, Allahu akbar, wa lillahil hamd',
            'Allah is the Greatest, Allah is the Greatest. There is no god but Allah. Allah is the Greatest, Allah is the Greatest, and all praise is for Allah.',
            'اللہ سب سے بڑا ہے، اللہ سب سے بڑا ہے۔ اللہ کے سوا کوئی معبود نہیں۔ اللہ سب سے بڑا ہے، اللہ سب سے بڑا ہے اور تمام تعریف اللہ ہی کے لیے ہے۔'),
        v({ en: 'On Eid al-Adha, say the takbeer aloud. On Eid al-Fitr, say it quietly on the way (the view of Abu Hanifa).', ur: 'عید الاضحیٰ میں تکبیر بلند آواز سے کہیں۔ عید الفطر میں راستے میں آہستہ کہیں (امام ابو حنیفہؒ کا قول)۔' },
          { en: 'Say the takbeer aloud on both Eids.', ur: 'دونوں عیدوں میں تکبیر بلند آواز سے کہیں۔' }),
        note('Go to the place of prayer by one road and return by another; this was the practice of the Prophet ﷺ (Sahih al-Bukhari).',
             'عید گاہ ایک راستے سے جائیں اور دوسرے راستے سے واپس آئیں؛ یہ نبی کریم ﷺ کا عمل تھا (صحیح بخاری)۔'),
      ] },
      { id: 'prayer', title: { en: 'How to pray the Eid prayer', ur: 'عید کی نماز کا طریقہ' }, blocks: [
        p('Eid prayer is two rak‘ahs, prayed aloud, in congregation, before the khutba. There is no azan and no iqamah for it (Bukhari and Muslim). Its time begins when the sun has risen about a spear’s length (roughly 15 to 20 minutes after sunrise) and ends before Dhuhr.',
          'عید کی نماز دو رکعت ہے، جماعت کے ساتھ بلند آواز سے، خطبے سے پہلے۔ اس کے لیے نہ اذان ہے نہ اقامت (بخاری و مسلم)۔ اس کا وقت سورج کے ایک نیزے کے برابر بلند ہونے (تقریباً طلوع کے 15 سے 20 منٹ بعد) سے شروع ہو کر زوال سے پہلے ختم ہوتا ہے۔'),
        ul(['Make the intention: “I pray two rak‘ahs of Eid, wajib, behind the imam.”', 'Say Allahu Akbar to begin.'],
           ['نیت کریں: «میں امام کے پیچھے دو رکعت نمازِ عید کی نیت کرتا ہوں»۔', 'اللہ اکبر کہہ کر نماز شروع کریں۔']),
        v({ en: 'First rak‘ah: after the opening takbeer and Thana, say 3 extra takbeers, raising the hands each time and letting them down after the first two, then folding them after the third. The imam recites Al-Fatiha and a surah. Second rak‘ah: the imam recites Al-Fatiha and a surah, then 3 extra takbeers, then a fourth takbeer for ruku‘. Total: 6 extra takbeers.', ur: 'پہلی رکعت: تکبیرِ تحریمہ اور ثنا کے بعد 3 زائد تکبیریں کہیں؛ ہر بار ہاتھ کانوں تک اٹھائیں، پہلی دو کے بعد ہاتھ چھوڑ دیں اور تیسری کے بعد باندھ لیں۔ پھر امام فاتحہ اور سورت پڑھتا ہے۔ دوسری رکعت: امام فاتحہ اور سورت پڑھتا ہے، پھر 3 زائد تکبیریں، پھر چوتھی تکبیر کہہ کر رکوع۔ کل 6 زائد تکبیریں۔' },
          { en: 'First rak‘ah: after the opening takbeer and the opening dua, 7 extra takbeers, then the imam recites. Second rak‘ah: after standing, 5 extra takbeers before the recitation. Total: 12 extra takbeers (Shafi‘i and Hanbali; the Maliki school says 6 and 5).', ur: 'پہلی رکعت: تکبیرِ تحریمہ اور دعائے استفتاح کے بعد 7 زائد تکبیریں، پھر امام قراءت کرتا ہے۔ دوسری رکعت: کھڑے ہو کر قراءت سے پہلے 5 زائد تکبیریں۔ کل 12 زائد تکبیریں (شافعی اور حنبلی؛ مالکی مذہب میں 6 اور 5)۔' }),
        p('Between the extra takbeers you may say: “SubhanAllah, walhamdulillah, wa la ilaha illa Allah, wallahu akbar.” The Prophet ﷺ usually recited Surah al-A‘la and Surah al-Ghashiyah, or Surah Qaf and Surah al-Qamar (Sahih Muslim).',
          'زائد تکبیروں کے درمیان کہہ سکتے ہیں: «سبحان اللہ والحمد للہ ولا الہ الا اللہ واللہ اکبر»۔ نبی کریم ﷺ عموماً سورۃ الاعلیٰ اور الغاشیہ، یا سورۃ ق اور القمر پڑھتے تھے (صحیح مسلم)۔'),
        p('Finish the prayer as usual with the salam. Then sit and listen to the khutba. It is a Sunnah to attend it.',
          'معمول کے مطابق سلام پھیر کر نماز ختم کریں۔ پھر بیٹھ کر خطبہ سنیں۔ خطبہ سننا سنت ہے۔'),
        note('If you miss the prayer with the imam, scholars differ on how to make it up. Ask a scholar.',
             'اگر امام کے ساتھ نماز رہ جائے تو اس کی قضا کے طریقے میں علماء کا اختلاف ہے؛ کسی عالم سے پوچھ لیں۔'),
      ] },
      { id: 'return', title: { en: 'After the prayer and on the way back', ur: 'نماز کے بعد اور واپسی پر' }, blocks: [
        p('No special dua for the way back from the Eid prayer has been established from the Prophet ﷺ. Do not attribute a wording to him that is not authentic. Instead, thank Allah, keep making dhikr, and greet people.',
          'نبی کریم ﷺ سے عید کی نماز سے واپسی کی کوئی خاص دعا ثابت نہیں۔ ایسے الفاظ ان کی طرف منسوب نہ کریں جو ثابت نہ ہوں۔ بس اللہ کا شکر ادا کریں، ذکر کرتے رہیں اور لوگوں سے ملیں۔'),
        p('The Companions used to greet each other on Eid with the words below (Ibn Hajar graded the narration hasan).',
          'صحابۂ کرام عید کے دن ایک دوسرے کو ان الفاظ سے مبارکباد دیتے تھے (ابن حجرؒ نے اس روایت کو حسن کہا)۔'),
        dua('تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ', 'Taqabbal Allahu minna wa minkum', 'May Allah accept it from us and from you.', 'اللہ ہم سے اور آپ سے قبول فرمائے۔'),
        p('On entering your home, say Bismillah and give salam. Visit relatives, forgive each other, and share food with the poor and neighbours.',
          'گھر میں داخل ہوتے وقت بسم اللہ کہیں اور سلام کریں۔ رشتہ داروں سے ملیں، ایک دوسرے کو معاف کریں اور غریبوں اور پڑوسیوں کو کھانے میں شریک کریں۔'),
      ] },
      { id: 'tashreeq', title: { en: 'Takbeer of Tashreeq (Eid al-Adha)', ur: 'تکبیرِ تشریق (عید الاضحیٰ)' }, blocks: [
        p('Say the takbeer after each obligatory prayer from Fajr of 9 Dhul Hijjah until Asr of 13 Dhul Hijjah, with the same words as the Eid takbeer. Scholars differ on a few details, for example whether it also applies to women or to those praying alone.',
          'ذوالحجہ کی 9 تاریخ کی فجر سے 13 تاریخ کی عصر تک ہر فرض نماز کے بعد تکبیر کہیں، وہی الفاظ جو عید کی تکبیر کے ہیں۔ چند تفصیلات میں علماء کا اختلاف ہے، مثلاً خواتین یا اکیلے نماز پڑھنے والوں کے لیے۔'),
        p('On Eid al-Adha, the sacrifice (Qurbani) is made after the prayer, on 10 to 12 Dhul Hijjah.',
          'عید الاضحیٰ میں قربانی نماز کے بعد 10 سے 12 ذوالحجہ تک کی جاتی ہے۔'),
      ] },
    ],
  },
];
export const guideById = (id) => GUIDES.find((g) => g.id === id);
export const hasVariants = (g) => g.sections.some((s) => s.blocks.some((b) => b.k === 'v'));

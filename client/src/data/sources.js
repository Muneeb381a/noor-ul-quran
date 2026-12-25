// Where each kind of content in the app comes from.
// Only facts that can be checked are written here. `status: 'compiled'` means the text was written for
// NoorulQuran and has not yet been checked by a scholar. Add the exact book and page to `books` when known.
export const SOURCES = [
  // ── The Quran ──
  { id: 'quran-text', group: 'Quran', status: 'verified',
    title: { en: 'Quran text', ur: 'قرآن کا متن' },
    by: { en: 'Tanzil Uthmani text (tanzil.net), served by alquran.cloud', ur: 'تنزیل کا عثمانی متن (tanzil.net)، alquran.cloud کے ذریعے' },
    note: { en: 'The Arabic text of the Madinah Mushaf. Not changed in any way.', ur: 'مدینہ مصحف کا عربی متن۔ اس میں کوئی تبدیلی نہیں کی گئی۔' } },
  { id: 'quran-font', group: 'Quran', status: 'verified',
    title: { en: 'Quran font', ur: 'قرآن کا فونٹ' },
    by: { en: 'KFGQPC Uthmanic Hafs, King Fahd Glorious Quran Printing Complex, Madinah', ur: 'KFGQPC عثمانی حفص، مجمع الملک فہد لطباعة المصحف الشریف، مدینہ' },
    note: { en: 'Hafs an Asim script of the Madinah Mushaf.', ur: 'مدینہ مصحف کا رسم الخط، روایت حفص عن عاصم۔' } },
  { id: 'tajweed-colours', group: 'Quran', status: 'verified',
    title: { en: 'Tajweed colours', ur: 'تجوید کے رنگ' },
    by: { en: 'Quran.com (Uthmani tajweed text)', ur: 'Quran.com (عثمانی تجویدی متن)' },
    note: { en: 'The colour marks come from Quran.com. The legend explains each one.', ur: 'رنگوں کی نشان دہی Quran.com سے لی گئی ہے۔ ہر رنگ کی وضاحت راہنما میں ہے۔' } },
  { id: 'tr-sahih', group: 'Quran', status: 'verified',
    title: { en: 'English translation', ur: 'انگریزی ترجمہ' },
    by: { en: 'Saheeh International', ur: 'صحیح انٹرنیشنل' },
    note: { en: 'Served by alquran.cloud (edition en.sahih).', ur: 'alquran.cloud کے ذریعے (ایڈیشن en.sahih)۔' } },
  { id: 'tr-jalandhry', group: 'Quran', status: 'verified',
    title: { en: 'Urdu translation', ur: 'اردو ترجمہ' },
    by: { en: 'Fateh Muhammad Jalandhry', ur: 'مولانا فتح محمد جالندھری' },
    note: { en: 'Served by alquran.cloud (edition ur.jalandhry).', ur: 'alquran.cloud کے ذریعے (ایڈیشن ur.jalandhry)۔' } },
  { id: 'tafsir', group: 'Quran', status: 'verified',
    title: { en: 'Tafsir (explanation)', ur: 'تفسیر' },
    by: { en: "Bayan ul Quran (Dr Israr Ahmad), Tafsir Ibn Kathir (Urdu, and abridged English), Tazkir ul Quran (Maulana Wahiduddin Khan), Ma'arif al-Qur'an (Mufti Muhammad Shafi)", ur: 'بیان القرآن (ڈاکٹر اسرار احمد)، تفسیر ابن کثیر (اردو اور مختصر انگریزی)، تذکیر القرآن (مولانا وحید الدین خان)، معارف القرآن (مفتی محمد شفیع)' },
    note: { en: 'Each text is shown as published by Quran.com. The name of the tafsir is shown above it.', ur: 'ہر تفسیر Quran.com کے مطابق جوں کی توں دکھائی جاتی ہے۔ تفسیر کا نام اس کے اوپر لکھا ہوتا ہے۔' } },
  { id: 'recitation', group: 'Quran', status: 'verified',
    title: { en: 'Recitation audio', ur: 'تلاوت کی آڈیو' },
    by: { en: 'Islamic Network (cdn.islamic.network). The reciter is named in the player.', ur: 'اسلامک نیٹ ورک (cdn.islamic.network)۔ قاری کا نام پلیئر میں لکھا ہوتا ہے۔' },
    note: { en: 'Audio is streamed or downloaded as published. Nothing is re-recorded.', ur: 'آڈیو جیسی شائع ہوئی ویسی ہی چلتی ہے۔ کچھ دوبارہ ریکارڈ نہیں کیا گیا۔' } },

  // ── Hadith ──
  { id: 'hadith-data', group: 'Hadith', status: 'verified',
    title: { en: 'Hadith collections', ur: 'احادیث کے مجموعے' },
    by: { en: 'Open data set "hadith-api" by fawazahmed0 (github.com/fawazahmed0/hadith-api)', ur: 'کھلا ڈیٹا "hadith-api" از fawazahmed0 (github.com/fawazahmed0/hadith-api)' },
    books: { en: 'Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud, Jami at-Tirmidhi, Sunan an-Nasai, Sunan Ibn Majah, Forty Hadith of Imam Nawawi, Forty Hadith Qudsi', ur: 'صحیح بخاری، صحیح مسلم، سنن ابو داود، جامع ترمذی، سنن نسائی، سنن ابن ماجہ، چہل حدیث امام نووی، چالیس احادیث قدسیہ' },
    note: { en: 'Arabic text, English and Urdu translations and the grading of each hadith come from this data set. The grader is named beside the grade.', ur: 'عربی متن، انگریزی اور اردو ترجمہ اور ہر حدیث کا درجہ اسی ڈیٹا سے آتا ہے۔ درجہ دینے والے عالم کا نام درجے کے ساتھ لکھا ہوتا ہے۔' } },
  { id: 'hadith-translators', group: 'Hadith', status: 'verified',
    title: { en: 'Hadith translators', ur: 'احادیث کے مترجم' },
    by: { en: 'Sahih al-Bukhari in English: Muhammad Muhsin Khan. Sahih Muslim in English: Abdul Hamid Siddiqui. Forty Hadith: Imam Nawawi.', ur: 'صحیح بخاری کا انگریزی ترجمہ: محمد محسن خان۔ صحیح مسلم کا انگریزی ترجمہ: عبد الحمید صدیقی۔ چہل حدیث: امام نووی۔' },
    note: { en: 'For the other English and Urdu translations the data set does not name the translator, so we do not guess.', ur: 'باقی انگریزی اور اردو تراجم کے مترجم کا نام ڈیٹا میں درج نہیں، اس لیے ہم اندازہ نہیں لگاتے۔' } },

  // ── Duas and remembrance ──
  { id: 'duas', group: 'Duas', status: 'partial',
    title: { en: 'Duas and azkaar', ur: 'دعائیں اور اذکار' },
    by: { en: 'The Arabic text of each dua is taken from the Quran or from the hadith book named under it (book and number).', ur: 'ہر دعا کا عربی متن قرآن یا اس حدیث کی کتاب سے ہے جس کا نام (کتاب اور نمبر) دعا کے نیچے لکھا ہے۔' },
    note: { en: 'The transliteration, the short English and Urdu translations and the explanation were written for NoorulQuran. They have not yet been checked by a scholar. Please compare with the book named under the dua.', ur: 'رومن تلفظ، مختصر انگریزی اور اردو ترجمہ اور وضاحت نورالقرآن کے لیے لکھی گئی ہے اور ابھی کسی عالم سے تصدیق نہیں ہوئی۔ براہ کرم دعا کے نیچے لکھی کتاب سے موازنہ کر لیں۔' } },

  // ── Prayer, Qibla, calendar ──
  { id: 'prayer-times', group: 'Worship', status: 'verified',
    title: { en: 'Prayer times and Qibla', ur: 'نماز کے اوقات اور قبلہ' },
    by: { en: 'Calculated on your device with the open "adhan" library, using the method you choose (the default is the University of Islamic Sciences, Karachi, with Hanafi Asr)', ur: 'آپ کے فون پر کھلی لائبریری "adhan" سے، آپ کے چنے ہوئے طریقے کے مطابق (طے شدہ: جامعہ علوم اسلامیہ کراچی اور عصر حنفی)' },
    note: { en: 'Times are a calculation, not a local announcement. Please follow your local mosque timetable if it differs.', ur: 'اوقات حساب سے نکالے جاتے ہیں، مقامی اعلان نہیں۔ اگر مقامی مسجد کے اوقات مختلف ہوں تو ان کی پیروی کریں۔' } },
  { id: 'hijri', group: 'Worship', status: 'partial',
    title: { en: 'Hijri date and Islamic events', ur: 'ہجری تاریخ اور اسلامی مواقع' },
    by: { en: 'Calculated by the app. You can shift the date by a day in the settings.', ur: 'ایپ حساب سے نکالتی ہے۔ ترتیبات میں تاریخ ایک دن آگے پیچھے کی جا سکتی ہے۔' },
    note: { en: 'The real start of a month depends on moon sighting in your country.', ur: 'مہینے کا اصل آغاز آپ کے ملک میں چاند نظر آنے پر منحصر ہے۔' } },

  // ── Written for the app ──
  { id: 'written', group: 'Learning', status: 'compiled',
    title: { en: 'Lessons and guides', ur: 'اسباق اور رہنما' },
    by: { en: 'Noorani Qaida, Tajweed rules, Namaz and Janaza guides, Islamic guides, Seerah timeline, 99 Names, stories for children and the Kids corner', ur: 'نورانی قاعدہ، تجوید کے احکام، نماز اور جنازہ کی رہنمائی، اسلامی رہنما، سیرت کی ٹائم لائن، اسمائے حسنیٰ، بچوں کی کہانیاں اور بچوں کا گوشہ' },
    note: { en: 'Written for NoorulQuran from commonly taught material. They are not copied from one book and have not yet been checked by a scholar. Where a hadith or a book is quoted, its name is shown beside it. Quranic stories point to the ayat they come from.', ur: 'یہ نورالقرآن کے لیے عام پڑھائے جانے والے مواد سے لکھے گئے ہیں۔ یہ کسی ایک کتاب سے نقل نہیں ہیں اور ابھی کسی عالم سے تصدیق نہیں ہوئی۔ جہاں حدیث یا کتاب کا حوالہ آیا ہے، اس کا نام ساتھ لکھا ہے۔ قرآنی قصوں کے ساتھ متعلقہ آیات کا حوالہ ہے۔' } },
];

export const GROUPS = [
  ['Quran', { en: 'The Quran', ur: 'قرآن' }],
  ['Hadith', { en: 'Hadith', ur: 'حدیث' }],
  ['Duas', { en: 'Duas', ur: 'دعائیں' }],
  ['Worship', { en: 'Prayer and calendar', ur: 'نماز اور کیلنڈر' }],
  ['Learning', { en: 'Learning material', ur: 'تعلیمی مواد' }],
];

export const STATUS = {
  verified: { en: 'Taken from a named source', ur: 'نامزد ماخذ سے لیا گیا' },
  partial: { en: 'Source named, translation written for the app', ur: 'ماخذ درج ہے، ترجمہ ایپ کے لیے لکھا گیا' },
  compiled: { en: 'Written for the app, not yet checked by a scholar', ur: 'ایپ کے لیے لکھا گیا، عالم سے تصدیق باقی' },
};

export const sourceById = (id) => SOURCES.find((s) => s.id === id);

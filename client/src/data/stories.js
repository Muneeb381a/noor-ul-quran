// Stories for children, told only from what the Quran says. Each one names the surah it comes from.
// Every story: id, emoji, ref (where to read it), en/ur text in short paragraphs, and a small quiz.
// These texts should be reviewed by a scholar before wide release.
export const STORIES = [
  {
    id: 'adam',
    emoji: '🌍',
    ref: { surah: 2, ayah: 30, label: 'Al-Baqarah 2:30-39' },
    title: { en: 'Adam and the Angels', ur: 'آدم علیہ السلام اور فرشتے' },
    en: [
      'Allah told the angels, "I am going to place a khalifah on the earth." The first human was Adam (peace be upon him).',
      'Allah taught Adam the names of everything. Then Allah asked the angels to tell those names, but they said, "Glory be to You! We know only what You have taught us."',
      'Adam told them the names. Then Allah commanded the angels to bow to Adam. All of them bowed, except Iblis. He was proud and refused.',
      'Allah let Adam and his wife live in Paradise and told them not to go near one tree. But Shaytan whispered to them, and they ate from it.',
      'Adam and his wife felt sorry and asked Allah to forgive them. Allah accepted their repentance. Allah is the Most Forgiving, the Most Merciful.',
    ],
    ur: [
      'اللہ تعالیٰ نے فرشتوں سے فرمایا: "میں زمین میں ایک خلیفہ بنانے والا ہوں۔" پہلے انسان آدم علیہ السلام تھے۔',
      'اللہ نے آدم کو سب چیزوں کے نام سکھائے۔ پھر فرشتوں سے فرمایا کہ یہ نام بتاؤ۔ انہوں نے کہا: "تو پاک ہے، ہم صرف وہی جانتے ہیں جو تو نے ہمیں سکھایا۔"',
      'آدم نے سب نام بتا دیے۔ پھر اللہ نے فرشتوں کو حکم دیا کہ آدم کو سجدہ کرو۔ سب نے سجدہ کیا مگر ابلیس نے نہیں کیا۔ اس نے تکبر کیا اور انکار کر دیا۔',
      'اللہ نے آدم اور ان کی بیوی کو جنت میں رہنے دیا اور ایک درخت کے پاس جانے سے منع کیا۔ مگر شیطان نے انہیں بہکایا اور انہوں نے اس میں سے کھا لیا۔',
      'آدم اور ان کی بیوی کو افسوس ہوا اور انہوں نے اللہ سے معافی مانگی۔ اللہ نے ان کی توبہ قبول کر لی۔ اللہ بہت معاف کرنے والا، نہایت مہربان ہے۔',
    ],
    quiz: [
      { q: { en: 'Who refused to bow to Adam?', ur: 'آدم کو سجدہ کرنے سے کس نے انکار کیا؟' }, options: [{ en: 'Iblis', ur: 'ابلیس' }, { en: 'Jibreel', ur: 'جبریل' }, { en: 'Mikael', ur: 'میکائیل' }], answer: 0 },
      { q: { en: 'What did Adam do after he made a mistake?', ur: 'غلطی کے بعد آدم نے کیا کیا؟' }, options: [{ en: 'He asked Allah to forgive him', ur: 'اللہ سے معافی مانگی' }, { en: 'He hid', ur: 'چھپ گئے' }, { en: 'He blamed others', ur: 'دوسروں پر الزام لگایا' }], answer: 0 },
    ],
  },
  {
    id: 'nuh',
    emoji: '🚢',
    ref: { surah: 11, ayah: 25, label: 'Hud 11:25-48' },
    title: { en: 'Nuh and the Ark', ur: 'نوح علیہ السلام اور کشتی' },
    en: [
      'Allah sent Nuh (peace be upon him) to his people. He told them, "Worship Allah alone. You have no other god."',
      'Nuh called his people to Allah for a very long time, day and night. Only a few believed. Most of them laughed at him.',
      'Allah told Nuh to build a ship. Nuh built it, and the people passing by made fun of him.',
      'Then the command of Allah came. Water poured from the sky and sprang from the earth. Nuh took the believers and a pair of every kind of animal onto the ship.',
      'The ship sailed on the waves like mountains, and the believers were safe. Allah saves those who trust in Him.',
    ],
    ur: [
      'اللہ تعالیٰ نے نوح علیہ السلام کو ان کی قوم کی طرف بھیجا۔ انہوں نے کہا: "صرف اللہ کی عبادت کرو، اس کے سوا تمہارا کوئی معبود نہیں۔"',
      'نوح نے بہت لمبے عرصے تک رات اور دن اپنی قوم کو اللہ کی طرف بلایا۔ بہت کم لوگ ایمان لائے۔ زیادہ تر لوگ ان کا مذاق اڑاتے رہے۔',
      'اللہ نے نوح کو کشتی بنانے کا حکم دیا۔ نوح کشتی بناتے رہے اور گزرنے والے لوگ ان کا مذاق اڑاتے تھے۔',
      'پھر اللہ کا حکم آ گیا۔ آسمان سے پانی برسا اور زمین سے چشمے پھوٹ پڑے۔ نوح نے مومنوں کو اور ہر قسم کے جانور کا ایک جوڑا کشتی میں سوار کر لیا۔',
      'کشتی پہاڑ جیسی لہروں میں چلتی رہی اور مومن محفوظ رہے۔ اللہ ان کو بچاتا ہے جو اس پر بھروسہ کرتے ہیں۔',
    ],
    quiz: [
      { q: { en: 'What did Allah tell Nuh to build?', ur: 'اللہ نے نوح کو کیا بنانے کا حکم دیا؟' }, options: [{ en: 'A ship', ur: 'کشتی' }, { en: 'A house', ur: 'گھر' }, { en: 'A wall', ur: 'دیوار' }], answer: 0 },
      { q: { en: 'Who was saved?', ur: 'کون بچایا گیا؟' }, options: [{ en: 'The believers', ur: 'مومن' }, { en: 'Everyone', ur: 'سب لوگ' }, { en: 'Nobody', ur: 'کوئی نہیں' }], answer: 0 },
    ],
  },
  {
    id: 'ibrahim',
    emoji: '🔥',
    ref: { surah: 21, ayah: 51, label: 'Al-Anbiya 21:51-70' },
    title: { en: 'Ibrahim and the Idols', ur: 'ابراہیم علیہ السلام اور بت' },
    en: [
      'Ibrahim (peace be upon him) asked his father and his people, "What are these statues you worship?" They said, "Our fathers worshipped them."',
      'Ibrahim told them, "You and your fathers were clearly wrong. Worship the One who created the heavens and the earth."',
      'One day, when the people were away, Ibrahim broke the idols, but he left the biggest one. When the people came back, they were angry and asked who did it.',
      'Ibrahim said, "Ask the idols, if they can speak." The people knew that the idols could not speak, but they still would not believe.',
      'They lit a great fire and threw Ibrahim into it. Allah said, "O fire, be cool and safe for Ibrahim." And the fire did not hurt him.',
    ],
    ur: [
      'ابراہیم علیہ السلام نے اپنے باپ اور اپنی قوم سے پوچھا: "یہ مورتیاں کیا ہیں جن کی تم عبادت کرتے ہو؟" انہوں نے کہا: "ہم نے اپنے باپ دادا کو ان کی عبادت کرتے پایا ہے۔"',
      'ابراہیم نے کہا: "تم اور تمہارے باپ دادا کھلی گمراہی میں تھے۔ اس کی عبادت کرو جس نے آسمانوں اور زمین کو پیدا کیا۔"',
      'ایک دن جب لوگ باہر گئے ہوئے تھے تو ابراہیم نے بتوں کو توڑ دیا، سوائے سب سے بڑے بت کے۔ لوگ واپس آئے تو غصے میں پوچھا کہ یہ کس نے کیا ہے۔',
      'ابراہیم نے کہا: "ان سے پوچھ لو، اگر یہ بول سکتے ہیں۔" لوگ جانتے تھے کہ بت بول نہیں سکتے، پھر بھی وہ ایمان نہ لائے۔',
      'انہوں نے بہت بڑی آگ جلائی اور ابراہیم کو اس میں ڈال دیا۔ اللہ نے فرمایا: "اے آگ! ابراہیم پر ٹھنڈی اور سلامتی والی ہو جا۔" اور آگ نے انہیں کوئی نقصان نہ پہنچایا۔',
    ],
    quiz: [
      { q: { en: 'What did Allah tell the fire?', ur: 'اللہ نے آگ سے کیا فرمایا؟' }, options: [{ en: 'Be cool and safe for Ibrahim', ur: 'ابراہیم پر ٹھنڈی اور سلامتی والی ہو جا' }, { en: 'Burn more', ur: 'اور تیز جل' }, { en: 'Go out', ur: 'بجھ جا' }], answer: 0 },
      { q: { en: 'Could the idols speak?', ur: 'کیا بت بول سکتے تھے؟' }, options: [{ en: 'No', ur: 'نہیں' }, { en: 'Yes', ur: 'ہاں' }, { en: 'Only at night', ur: 'صرف رات کو' }], answer: 0 },
    ],
  },
  {
    id: 'yusuf',
    emoji: '⭐',
    ref: { surah: 12, ayah: 4, label: 'Yusuf 12' },
    title: { en: 'Yusuf and His Brothers', ur: 'یوسف علیہ السلام اور ان کے بھائی' },
    en: [
      'Yusuf (peace be upon him) told his father Yaqub, "I saw eleven stars, the sun and the moon, bowing down to me in a dream." His father said, "Do not tell your brothers."',
      'But his brothers were jealous of him. They took Yusuf with them and threw him into a well. Then they told their father that a wolf had eaten him.',
      'Yaqub was very sad, but he was patient. He said, "Patience is beautiful."',
      'A caravan found Yusuf and he was taken to Egypt. Later he was put in prison, although he had done nothing wrong. In prison he kept calling people to Allah.',
      'In the end Allah made Yusuf an honoured man in Egypt. His brothers came to him, and he forgave them. His dream came true.',
    ],
    ur: [
      'یوسف علیہ السلام نے اپنے والد یعقوب سے کہا: "میں نے خواب میں گیارہ ستارے، سورج اور چاند دیکھے کہ وہ مجھے سجدہ کر رہے ہیں۔" والد نے کہا: "یہ خواب اپنے بھائیوں کو نہ بتانا۔"',
      'مگر ان کے بھائی ان سے حسد کرتے تھے۔ وہ یوسف کو ساتھ لے گئے اور کنویں میں ڈال دیا۔ پھر والد سے کہا کہ اسے بھیڑیا کھا گیا۔',
      'یعقوب بہت غمگین ہوئے لیکن انہوں نے صبر کیا۔ انہوں نے کہا: "اچھا صبر ہی بہتر ہے۔"',
      'ایک قافلے نے یوسف کو پایا اور وہ مصر پہنچ گئے۔ بعد میں انہیں قید میں ڈال دیا گیا، حالانکہ انہوں نے کوئی برائی نہ کی تھی۔ قید میں بھی وہ لوگوں کو اللہ کی طرف بلاتے رہے۔',
      'آخر اللہ نے یوسف کو مصر میں عزت والا بنا دیا۔ ان کے بھائی ان کے پاس آئے تو انہوں نے انہیں معاف کر دیا۔ ان کا خواب سچا ہو گیا۔',
    ],
    quiz: [
      { q: { en: 'What did Yaqub say when he was sad?', ur: 'غم کے وقت یعقوب نے کیا کہا؟' }, options: [{ en: 'Patience is beautiful', ur: 'اچھا صبر ہی بہتر ہے' }, { en: 'I give up', ur: 'میں ہار گیا' }, { en: 'Go away', ur: 'چلے جاؤ' }], answer: 0 },
      { q: { en: 'What did Yusuf do when his brothers came to him?', ur: 'بھائی آئے تو یوسف نے کیا کیا؟' }, options: [{ en: 'He forgave them', ur: 'انہیں معاف کر دیا' }, { en: 'He sent them away', ur: 'انہیں بھگا دیا' }, { en: 'He punished them', ur: 'انہیں سزا دی' }], answer: 0 },
    ],
  },
  {
    id: 'musa-baby',
    emoji: '🧺',
    ref: { surah: 28, ayah: 7, label: 'Al-Qasas 28:7-13' },
    title: { en: 'Baby Musa', ur: 'ننھے موسیٰ علیہ السلام' },
    en: [
      'Firawn was a cruel king. He was afraid of the baby boys of the Bani Israil, and he ordered that they be harmed.',
      'Allah inspired the mother of Musa (peace be upon him): "Feed him. When you fear for him, put him in the river. Do not be afraid or sad. We will return him to you and make him a messenger."',
      'She put baby Musa in a basket and placed him in the river. The family of Firawn found him and took him in.',
      'Musa\'s mother\'s heart became empty with worry. But Allah made her heart firm so that she would believe His promise.',
      'Musa\'s sister followed the basket from far away. Allah brought Musa back to his mother, so that her eyes would be cool and she would not grieve. Allah\'s promise is true.',
    ],
    ur: [
      'فرعون ایک ظالم بادشاہ تھا۔ وہ بنی اسرائیل کے لڑکوں سے ڈرتا تھا اور اس نے ان کو نقصان پہنچانے کا حکم دیا تھا۔',
      'اللہ نے موسیٰ علیہ السلام کی والدہ کے دل میں بات ڈالی: "اسے دودھ پلاؤ۔ جب اس کے بارے میں ڈر ہو تو اسے دریا میں ڈال دو۔ نہ ڈرو اور نہ غم کرو۔ ہم اسے تمہارے پاس لوٹا دیں گے اور اسے رسولوں میں سے بنائیں گے۔"',
      'انہوں نے ننھے موسیٰ کو ایک ٹوکری میں رکھ کر دریا میں ڈال دیا۔ فرعون کے گھر والوں نے انہیں پا لیا اور اپنے پاس رکھ لیا۔',
      'موسیٰ کی والدہ کا دل فکر سے خالی ہو گیا۔ مگر اللہ نے ان کے دل کو مضبوط کر دیا تاکہ وہ اللہ کے وعدے پر یقین رکھیں۔',
      'موسیٰ کی بہن دور سے ٹوکری کے پیچھے پیچھے گئیں۔ اللہ نے موسیٰ کو ان کی ماں کے پاس لوٹا دیا تاکہ ان کی آنکھیں ٹھنڈی ہوں اور وہ غم نہ کریں۔ اللہ کا وعدہ سچا ہے۔',
    ],
    quiz: [
      { q: { en: 'Where did Musa\'s mother put him?', ur: 'موسیٰ کی والدہ نے انہیں کہاں رکھا؟' }, options: [{ en: 'In the river, in a basket', ur: 'ٹوکری میں دریا میں' }, { en: 'In the desert', ur: 'صحرا میں' }, { en: 'On a mountain', ur: 'پہاڑ پر' }], answer: 0 },
      { q: { en: 'Was Allah\'s promise true?', ur: 'کیا اللہ کا وعدہ سچا تھا؟' }, options: [{ en: 'Yes, Musa came back to his mother', ur: 'ہاں، موسیٰ ماں کے پاس لوٹ آئے' }, { en: 'No', ur: 'نہیں' }, { en: 'We do not know', ur: 'ہمیں نہیں معلوم' }], answer: 0 },
    ],
  },
  {
    id: 'yunus',
    emoji: '🐋',
    ref: { surah: 37, ayah: 139, label: 'As-Saffat 37:139-148, Al-Anbiya 21:87-88' },
    title: { en: 'Yunus and the Whale', ur: 'یونس علیہ السلام اور مچھلی' },
    en: [
      'Yunus (peace be upon him) was a messenger of Allah. He left his people in anger, before Allah gave him permission.',
      'He boarded a ship. The ship was full, and lots were drawn. Yunus was thrown into the sea, and a great fish swallowed him.',
      'In the darkness of the night, the sea and the fish, Yunus called out: "There is no god but You. Glory be to You! I was one of the wrongdoers."',
      'Allah heard his call and saved him from the distress. Allah says: "This is how We save the believers."',
      'Allah sent Yunus to a hundred thousand people or more, and they believed. We should always ask Allah for help, even in the hardest moments.',
    ],
    ur: [
      'یونس علیہ السلام اللہ کے رسول تھے۔ وہ اللہ کی اجازت سے پہلے ہی غصے میں اپنی قوم کو چھوڑ کر چلے گئے۔',
      'وہ ایک کشتی میں سوار ہوئے۔ کشتی بھری ہوئی تھی اور قرعہ ڈالا گیا۔ یونس سمندر میں ڈال دیے گئے اور ایک بڑی مچھلی نے انہیں نگل لیا۔',
      'رات، سمندر اور مچھلی کے پیٹ کے اندھیروں میں یونس نے پکارا: "تیرے سوا کوئی معبود نہیں، تو پاک ہے، بے شک میں ظالموں میں سے تھا۔"',
      'اللہ نے ان کی پکار سنی اور انہیں غم سے نجات دی۔ اللہ فرماتا ہے: "اسی طرح ہم مومنوں کو نجات دیتے ہیں۔"',
      'اللہ نے یونس کو ایک لاکھ یا اس سے زیادہ لوگوں کی طرف بھیجا اور وہ ایمان لے آئے۔ ہمیں مشکل سے مشکل وقت میں بھی اللہ سے مدد مانگنی چاہیے۔',
    ],
    quiz: [
      { q: { en: 'Who swallowed Yunus?', ur: 'یونس کو کس نے نگلا؟' }, options: [{ en: 'A great fish', ur: 'ایک بڑی مچھلی' }, { en: 'A bird', ur: 'ایک پرندے نے' }, { en: 'A wave', ur: 'ایک لہر نے' }], answer: 0 },
      { q: { en: 'What did Yunus do in the darkness?', ur: 'اندھیروں میں یونس نے کیا کیا؟' }, options: [{ en: 'He called on Allah', ur: 'اللہ کو پکارا' }, { en: 'He was silent', ur: 'خاموش رہے' }, { en: 'He gave up', ur: 'ہمت ہار دی' }], answer: 0 },
    ],
  },
  {
    id: 'kahf',
    emoji: '⛰️',
    ref: { surah: 18, ayah: 9, label: 'Al-Kahf 18:9-26' },
    title: { en: 'The People of the Cave', ur: 'اصحابِ کہف' },
    en: [
      'There were some young men who believed in their Lord. Their people worshipped others besides Allah.',
      'The young men said, "Our Lord is the Lord of the heavens and the earth. We will never call on any god besides Him."',
      'They left their people and went to a cave. They said, "Our Lord, give us mercy from You and make our affair right."',
      'Allah made them sleep in the cave for many years. When they woke up, they thought they had slept for a day or part of a day.',
      'Allah made their story known to the people, to show that His promise is true. Only Allah knows how long they stayed.',
    ],
    ur: [
      'کچھ نوجوان اپنے رب پر ایمان لائے۔ ان کی قوم اللہ کے سوا دوسروں کی عبادت کرتی تھی۔',
      'ان نوجوانوں نے کہا: "ہمارا رب آسمانوں اور زمین کا رب ہے۔ ہم اس کے سوا کسی کو معبود نہیں پکاریں گے۔"',
      'وہ اپنی قوم کو چھوڑ کر ایک غار میں چلے گئے۔ انہوں نے دعا کی: "اے ہمارے رب! ہمیں اپنی طرف سے رحمت دے اور ہمارے کام میں ہمارے لیے بھلائی کا سامان کر دے۔"',
      'اللہ نے انہیں کئی سال تک غار میں سلائے رکھا۔ جب وہ جاگے تو سمجھے کہ وہ ایک دن یا دن کا کچھ حصہ سوئے ہوں گے۔',
      'اللہ نے ان کا حال لوگوں کو بتا دیا تاکہ لوگ جان لیں کہ اللہ کا وعدہ سچا ہے۔ وہ کتنی دیر رہے، یہ اللہ ہی بہتر جانتا ہے۔',
    ],
    quiz: [
      { q: { en: 'Where did the young men go?', ur: 'نوجوان کہاں گئے؟' }, options: [{ en: 'To a cave', ur: 'ایک غار میں' }, { en: 'To the sea', ur: 'سمندر پر' }, { en: 'To a city', ur: 'ایک شہر میں' }], answer: 0 },
      { q: { en: 'Who knows how long they stayed?', ur: 'وہ کتنی دیر رہے، یہ کون بہتر جانتا ہے؟' }, options: [{ en: 'Allah', ur: 'اللہ' }, { en: 'The king', ur: 'بادشاہ' }, { en: 'Nobody', ur: 'کوئی نہیں' }], answer: 0 },
    ],
  },
  {
    id: 'sulaiman-ant',
    emoji: '🐜',
    ref: { surah: 27, ayah: 17, label: 'An-Naml 27:17-19' },
    title: { en: 'Sulaiman and the Ant', ur: 'سلیمان علیہ السلام اور چیونٹی' },
    en: [
      'Allah gave Sulaiman (peace be upon him) a great kingdom. His army was made of jinn, men and birds, and they all marched in lines.',
      'One day they came to a valley of ants. One ant said, "O ants, go into your homes, so that Sulaiman and his army do not crush you without knowing it."',
      'Sulaiman smiled and laughed at her words.',
      'He said, "My Lord, inspire me to thank You for the favours You have given me and my parents, to do good deeds that please You, and to enter by Your mercy among Your righteous servants."',
      'We learn to be thankful to Allah, to be kind to every creature, and not to be proud, even when we have much.',
    ],
    ur: [
      'اللہ نے سلیمان علیہ السلام کو بہت بڑی بادشاہی دی۔ ان کا لشکر جنوں، انسانوں اور پرندوں پر مشتمل تھا اور سب قطاروں میں چلتے تھے۔',
      'ایک دن وہ چیونٹیوں کی وادی میں پہنچے۔ ایک چیونٹی نے کہا: "اے چیونٹیو! اپنے گھروں میں گھس جاؤ، کہیں سلیمان اور ان کا لشکر تمہیں بے خبری میں کچل نہ ڈالے۔"',
      'سلیمان اس کی بات سن کر مسکرائے اور ہنس پڑے۔',
      'انہوں نے دعا کی: "اے میرے رب! مجھے توفیق دے کہ میں تیری اس نعمت کا شکر کروں جو تو نے مجھ پر اور میرے والدین پر کی، اور ایسے نیک کام کروں جن سے تو راضی ہو، اور مجھے اپنی رحمت سے اپنے نیک بندوں میں شامل کر۔"',
      'ہم سیکھتے ہیں کہ اللہ کا شکر ادا کریں، ہر مخلوق کے ساتھ نرمی کریں اور بہت کچھ ہونے پر بھی تکبر نہ کریں۔',
    ],
    quiz: [
      { q: { en: 'What did the ant tell the other ants?', ur: 'چیونٹی نے دوسری چیونٹیوں سے کیا کہا؟' }, options: [{ en: 'Go into your homes', ur: 'اپنے گھروں میں گھس جاؤ' }, { en: 'Run to the river', ur: 'دریا کی طرف بھاگو' }, { en: 'Fight the army', ur: 'لشکر سے لڑو' }], answer: 0 },
      { q: { en: 'What did Sulaiman ask Allah for?', ur: 'سلیمان نے اللہ سے کیا مانگا؟' }, options: [{ en: 'To be thankful and do good deeds', ur: 'شکر اور نیک عمل کی توفیق' }, { en: 'More gold', ur: 'مزید سونا' }, { en: 'To be a king forever', ur: 'ہمیشہ بادشاہ رہنا' }], answer: 0 },
    ],
  },
];

export const storyById = (id) => STORIES.find((s) => s.id === id);

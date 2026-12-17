// The Arabic is taken from the app's own dua and namaz data, never retyped here
import duas from './duas.json';
import namaz from './namaz.json';

const dua = (id) => duas.find((d) => d.id === id);
const withoutCount = (text) => text.replace(/\s*\([^)]*\)/g, '').trim();
const after = namaz.after_prayer.duas;
const threeArabic = after[2].arabic.split('۝').slice(0, 3).map(withoutCount);
const threeNames = after[2].transliteration.split(',').map(withoutCount);

export const DHIKR = [
  ...threeArabic.map((arabic, i) => ({ id: `tasbeeh-${i}`, arabic, name: threeNames[i], target: 33 })),
  { id: 'istighfar', arabic: withoutCount(after[0].arabic), name: withoutCount(after[0].transliteration), target: 100 },
  ...[['dua_subhanallah', 100], ['dua_kalima_tayyiba', 100], ['dua_salawat_ibrahimiyya', 10]].map(([id, target]) => ({
    id, arabic: dua(id).arabic, name: dua(id).title.split(' — ')[0], target,
  })),
];

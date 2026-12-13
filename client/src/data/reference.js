export const NOON_RULES = [
  {
    "name": "Izhar",
    "ar": "إظهار",
    "trigger": "ء ه ع غ ح خ",
    "what": "Pronounce clearly — no nasal",
    "counts": "No extra",
    "color": "#E57373"
  },
  {
    "name": "Idgham (w/ Ghunnah)",
    "ar": "إدغام بغنة",
    "trigger": "ي ن م و",
    "what": "Merge noon + nasal hum",
    "counts": "2 counts",
    "color": "#64B5F6"
  },
  {
    "name": "Idgham (no Ghunnah)",
    "ar": "إدغام بلا غنة",
    "trigger": "ل ر",
    "what": "Merge noon completely",
    "counts": "No extra",
    "color": "#7986CB"
  },
  {
    "name": "Iqlab",
    "ar": "إقلاب",
    "trigger": "ب only",
    "what": "Change to meem + nasal",
    "counts": "2 counts",
    "color": "#BA68C8"
  },
  {
    "name": "Ikhfa",
    "ar": "إخفاء",
    "trigger": "15 letters",
    "what": "Hide noon — between clear & merged",
    "counts": "2 counts",
    "color": "#FFB74D"
  }
];

// Where each juz begins: [surah, ayah] (alquran.cloud meta)
export const JUZ_STARTS = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];

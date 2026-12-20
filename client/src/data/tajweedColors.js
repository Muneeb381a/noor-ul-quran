// Colour key for the tajweed-coloured Quran text. The class names are the ones the Quran.com text uses.
// The wording is a short summary for readers, so have a qualified teacher review it before release.
export const TAJWEED_RULES = [
  { id: 'ham_wasl', color: '#8a949b', name: 'Hamzat al-wasl', body: 'The connecting alif. It is not pronounced when you join it to the word before.' },
  { id: 'laam_shamsiyah', color: '#8a949b', name: 'Lam shamsiyyah', body: 'The lam of "al" is not pronounced. The letter after it is doubled.' },
  { id: 'slnt', color: '#8a949b', name: 'Silent letter', body: 'A letter that is written but not pronounced.' },
  { id: 'madda_normal', color: '#e0791a', name: 'Natural madd', body: 'Stretch the vowel for 2 counts.' },
  { id: 'madda_permissible', color: '#c79100', name: 'Permissible madd', body: 'Stretch for 2, 4 or 6 counts, as the reciter chooses.' },
  { id: 'madda_obligatory', color: '#d9480f', name: 'Obligatory madd', body: 'The madd letter is followed by a hamzah in the same word. Stretch for 4 to 5 counts.' },
  { id: 'madda_necessary', color: '#b3261e', name: 'Necessary madd', body: 'The madd letter is followed by a sukun or shaddah. Stretch for 6 counts.' },
  { id: 'qalaqah', color: '#c2185b', name: 'Qalqalah', body: 'An echoing bounce on the letters ق ط ب ج د when they carry a sukun.' },
  { id: 'ghunnah', color: '#1f9d55', name: 'Ghunnah', body: 'A nasal sound held for 2 counts on a noon or meem with a shaddah.' },
  { id: 'ikhafa', color: '#2e6fd6', name: 'Ikhfa', body: 'Noon sakinah or tanween is hidden with a nasal sound before certain letters.' },
  { id: 'ikhafa_shafawi', color: '#5b8def', name: 'Ikhfa shafawi', body: 'Meem sakinah before ba is hidden with a nasal sound.' },
  { id: 'iqlab', color: '#8e44ad', name: 'Iqlab', body: 'Noon sakinah or tanween before ba turns into a meem sound with ghunnah.' },
  { id: 'idgham_ghunnah', color: '#0e9f8a', name: 'Idgham with ghunnah', body: 'Noon sakinah or tanween merges into ي ن م و with a nasal sound.' },
  { id: 'idgham_wo_ghunnah', color: '#6b8e23', name: 'Idgham without ghunnah', body: 'Noon sakinah or tanween merges into ل or ر with no nasal sound.' },
  { id: 'idgham_shafawi', color: '#12a8c4', name: 'Idgham shafawi', body: 'Meem sakinah merges into the meem that follows it.' },
  { id: 'idgham_mutajanisayn', color: '#7a8f3a', name: 'Idgham mutajanisayn', body: 'Two letters from the same place of the mouth merge, as in the first letter being a sukun.' },
  { id: 'idgham_mutaqaribayn', color: '#7a8f3a', name: 'Idgham mutaqaribayn', body: 'Two letters with close places of the mouth merge.' },
];

export const TAJWEED_IDS = new Set(TAJWEED_RULES.map((r) => r.id));

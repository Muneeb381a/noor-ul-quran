// Well-known ayat, one a day in turn. The text itself comes from the Quran service.
export const AYAH_REFS = [
  '2:255', '2:286', '2:152', '2:153', '2:186', '2:45', '2:177', '2:201', '3:139', '3:159',
  '3:173', '3:185', '3:190', '4:36', '5:8', '7:56', '8:2', '9:51', '13:28', '14:7',
  '15:9', '16:90', '16:97', '17:23', '17:80', '18:10', '20:114', '20:25', '21:87', '23:1',
  '24:35', '25:63', '29:69', '30:21', '31:17', '33:56', '39:53', '3:8', '42:11', '49:10',
  '49:13', '55:13', '57:4', '59:22', '59:23', '65:2', '65:3', '67:2', '73:4', '94:5',
  '94:6', '93:3', '103:1', '103:2', '103:3', '112:1', '112:2', '113:1', '114:1',
];

const DAY = 86400000;
// The same ayah all day, wherever the device is
export function refOfDay(date = new Date()) {
  const days = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY);
  return AYAH_REFS[days % AYAH_REFS.length];
}

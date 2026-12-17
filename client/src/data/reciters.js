// Ayah-by-ayah recitations available on cdn.islamic.network, with the bitrate each is published in
export const RECITERS = [
  { id: 'ar.alafasy', name: 'Mishary Alafasy', bitrate: 128 },
  { id: 'ar.abdulbasitmurattal', name: 'Abdul Basit (Murattal)', bitrate: 64 },
  { id: 'ar.husary', name: 'Mahmoud Al-Husary', bitrate: 128 },
  { id: 'ar.minshawi', name: 'Al-Minshawi', bitrate: 128 },
  { id: 'ar.abdurrahmaansudais', name: 'Abdurrahman As-Sudais', bitrate: 64 },
  { id: 'ar.shaatree', name: 'Abu Bakr Ash-Shaatree', bitrate: 128 },
  { id: 'ar.mahermuaiqly', name: 'Maher Al-Muaiqly', bitrate: 128 },
];

export const getReciter = () => RECITERS.find((r) => r.id === localStorage.getItem('nq_reciter')) || RECITERS[0];

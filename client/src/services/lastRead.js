// Where the reader stopped, for the "Continue reading" card on the home page
const KEY = 'nq_last';

export function getLastRead() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export const saveLastRead = (position) => localStorage.setItem(KEY, JSON.stringify(position));

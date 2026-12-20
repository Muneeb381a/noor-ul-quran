import { TAJWEED_IDS } from '../data/tajweedColors';

// The Quran.com tajweed text wraps letters in <tajweed class="rule">. Turn that into plain
// <i class="tj tj-rule"> tags, keep only the rules we know and drop everything else, so the
// result is safe to put in the page.
export function tajweedHtml(raw) {
  return String(raw)
    // the Quran.com font draws its small alef from U+0672; the Hafs font uses the standard U+0670
    .replace(/\u0672/g, '\u0670')
    .replace(/<span class=end>[^<]*<\/span>/g, '')
    .replace(/<tajweed class=([a-z_]+)>/g, (_, id) => (TAJWEED_IDS.has(id) ? `<i class="tj tj-${id}">` : '<i>'))
    .replace(/<\/tajweed>/g, '</i>')
    .replace(/<(?!\/?i[ >])[^>]*>/g, '')
    .trim();
}

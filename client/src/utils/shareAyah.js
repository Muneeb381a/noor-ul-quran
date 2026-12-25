import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { isNative } from '../services/platform';

const W = 1080;
const NAVY = '#0b1f33';
const GOLD = '#c8a35a';
const PARCHMENT = '#f7f0df';

// Breaks text into lines no wider than `max`, measured with the current font
function wrap(ctx, text, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > max) { lines.push(line); line = word; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// Draws the ayah on a parchment card and returns a PNG blob
export async function ayahImage({ arabic, translation, reference, rtlTranslation }) {
  await Promise.all([
    document.fonts.load('48px "Amiri Quran"', arabic),
    document.fonts.load('30px "Hanken Grotesk"'),
    document.fonts.load('32px "Noto Nastaliq Urdu"', translation || ''),
  ]).catch(() => {});

  const canvas = document.createElement('canvas');
  const draw = (height) => {
    canvas.width = W;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, W, height);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, W - 72, height - 72);
    ctx.lineWidth = 1;
    ctx.strokeRect(52, 52, W - 104, height - 104);
    ctx.textAlign = 'center';
    ctx.fillStyle = PARCHMENT;

    let y = 150;
    ctx.direction = 'rtl';
    ctx.font = '54px "Amiri Quran", "Amiri", serif';
    for (const line of wrap(ctx, arabic, W - 220)) { ctx.fillText(line, W / 2, y); y += 112; }

    if (translation) {
      y += 24;
      ctx.fillStyle = GOLD;
      ctx.fillRect(W / 2 - 40, y - 40, 80, 3);
      ctx.fillStyle = '#e9dfc6';
      ctx.direction = rtlTranslation ? 'rtl' : 'ltr';
      ctx.font = rtlTranslation ? '32px "Noto Nastaliq Urdu", serif' : '32px "Hanken Grotesk", sans-serif';
      for (const line of wrap(ctx, translation, W - 240)) { ctx.fillText(line, W / 2, y + 20); y += rtlTranslation ? 72 : 48; }
    }

    y += 50;
    ctx.direction = 'ltr';
    ctx.fillStyle = GOLD;
    ctx.font = '600 30px "Hanken Grotesk", sans-serif';
    ctx.fillText(reference, W / 2, y);
    ctx.fillStyle = '#8fa3b5';
    ctx.font = '24px "Hanken Grotesk", sans-serif';
    ctx.fillText('Noor ul Quran', W / 2, y + 48);
    return y + 48;
  };
  // Measure with a tall canvas, then crop to the content
  const used = draw(3000);
  const height = Math.max(W, used + 110);
  draw(height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1]);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

// Shares the card as an image; returns how it was delivered
export async function shareAyah(info) {
  const blob = await ayahImage(info);
  const name = `ayah-${info.reference.replace(/[^\w]+/g, '-')}.png`;
  const text = `${info.arabic}\n\n${info.reference}`;

  if (isNative) {
    const { uri } = await Filesystem.writeFile({ path: name, data: await toBase64(blob), directory: Directory.Cache });
    await Share.share({ title: info.reference, text, files: [uri], dialogTitle: info.reference });
    return 'shared';
  }
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: info.reference, text });
    return 'shared';
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
  return 'saved';
}

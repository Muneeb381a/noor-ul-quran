// Installs azan audio you have the right to use.
//   node scripts/install-azan.js <azan.mp3> [<fajr-azan.mp3>] [--credit "Recording by ..."]
// The files are copied to the web app and to the Android app, then `npm run build:android` picks them up.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const creditAt = args.indexOf('--credit');
const credit = creditAt >= 0 ? args.splice(creditAt, 2)[1] : null;
const [azan, fajr] = args;
if (!azan) {
  console.error('Usage: node scripts/install-azan.js <azan.mp3|ogg|wav> [<fajr.mp3>] [--credit "text"]');
  process.exit(1);
}

const root = path.join(__dirname, '..');
const web = path.join(root, 'public', 'azan');
const raw = path.join(root, 'android', 'app', 'src', 'main', 'res', 'raw');
fs.mkdirSync(web, { recursive: true });
fs.mkdirSync(raw, { recursive: true });

const ext = (file) => path.extname(file).toLowerCase();
const ALLOWED = ['.mp3', '.ogg', '.wav'];
const install = (source, webName, rawName) => {
  if (!fs.existsSync(source)) throw new Error(`File not found: ${source}`);
  if (!ALLOWED.includes(ext(source))) throw new Error(`Use mp3, ogg or wav: ${source}`);
  fs.copyFileSync(source, path.join(web, webName + ext(source)));
  fs.copyFileSync(source, path.join(raw, rawName + ext(source)));
  return webName + ext(source);
};

// Android resource names are lower case letters, digits and underscores
const info = {
  azan: install(azan, 'azan', 'azan'),
  fajr: fajr ? install(fajr, 'azan-fajr', 'azan_fajr') : null,
  credit,
};
fs.writeFileSync(path.join(web, 'azan.json'), JSON.stringify(info, null, 2) + '\n');
console.log('Installed:', info);
console.log('Next: npm run build:android (the website needs a new deploy as well).');

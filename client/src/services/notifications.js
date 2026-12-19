// Android reminders. The system fires them, so they work while the app is closed.
// Only a limited stretch can be queued, so it is refilled every time the app is opened.
import { LocalNotifications } from '@capacitor/local-notifications';
import i18n from 'i18next';
import { dailyDua } from '../utils/dailyDua';
import { PRAYERS, timesFor } from './prayer';
import { eventAlerts, eventText } from './events';
import { ramadanAlerts } from './ramadan';
import { makruhAlerts, MAKRUH } from './makruh';
import { formatTime } from '../utils/time';
import { morningAyahs, ensureAyahTexts, loadTexts, missingCount, morningAyahOn } from './morningAyah';
import { getNight, nightAlerts } from './night';
import { loadAzanInfo, AZAN_CHANNELS, rawName, azanOn } from './azan';

const DAYS = 30;
const TEST_ID = 3998;
let queue = Promise.resolve();

export const requestNativePermission = async () => (await LocalNotifications.requestPermissions()).display === 'granted';

// Android 12+ delays alarms by several minutes unless the user allows exact ones
export const exactAlarmsAllowed = async () => (await LocalNotifications.checkExactNotificationSetting()).exact_alarm === 'granted';
export const openExactAlarmSetting = () => LocalNotifications.changeExactNotificationSetting();

export const notificationsAllowed = async () => (await LocalNotifications.checkPermissions()).display === 'granted';

// A notification in a few seconds, to check sound, volume and Do Not Disturb on this phone. kind: 'azan' or 'plain'.
export async function sendTestNotification(kind = 'azan') {
  if (!(await requestNativePermission())) return false;
  const info = await loadAzanInfo();
  let channelId = 'prayer';
  await LocalNotifications.createChannel({ id: 'prayer', name: i18n.t('Prayer reminders'), importance: 5, visibility: 1, vibration: true });
  if (kind === 'azan' && info.azan) {
    await LocalNotifications.createChannel({ id: AZAN_CHANNELS.azan, name: i18n.t('Prayer azan'), importance: 5, visibility: 1, vibration: true, sound: rawName(info.azan) });
    channelId = AZAN_CHANNELS.azan;
  }
  await LocalNotifications.schedule({ notifications: [{
    id: TEST_ID, title: i18n.t('Test: Time for {{prayer}}', { prayer: i18n.t('Dhuhr') }), body: i18n.t('If you can hear the azan, your reminders will work.'),
    channelId, schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true }, extra: { url: '/prayer' },
  }] });
  return channelId === AZAN_CHANNELS.azan;
}

export const onNotificationOpened = (open) =>
  LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
    if (notification.extra?.url) open(notification.extra.url);
  });

function build(prayer, dua, events, azan, ramadan, ayahTexts) {
  const now = new Date();
  const list = [];
  const add = (id, at, channelId, title, body, url, more) => {
    if (at > now) list.push({ id, title, body, channelId, schedule: { at, allowWhileIdle: true }, extra: { url }, ...more });
  };
  // the azan plays only when its file is installed; otherwise the plain prayer channel is used
  const channelFor = (id) => {
    if (!azanOn(prayer, id) || !azan?.azan) return 'prayer';
    return id === 'fajr' && azan.fajr ? AZAN_CHANNELS.fajr : AZAN_CHANNELS.azan;
  };

  for (let day = 0; day < DAYS; day++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, 12);

    if (prayer.notify && prayer.place) {
      const times = timesFor(prayer, new Date(now.getTime() + day * 86400000));
      PRAYERS.filter((p) => !p.notPrayer).forEach((p, i) => {
        if (prayer.mute?.[p.id]) return;
        const label = i18n.t(p.label);
        add(1000 + day * 10 + i, times[p.id], channelFor(p.id), i18n.t('Time for {{prayer}}', { prayer: label }), label, '/prayer');
      });
    }

    if (dua.enabled) {
      const [hours, minutes] = dua.time.split(':').map(Number);
      const at = new Date(date);
      at.setHours(hours, minutes, 0, 0);
      const { title, arabic } = dailyDua(date);
      add(2000 + day, at, 'dua', 'نور القرآن — آج کی دعا', `${title}\n${arabic}`, '/learn/duas');
    }
  }

  // an ayah a little after Fajr
  if (prayer.notify && prayer.place && ayahTexts) {
    morningAyahs(prayer, now, DAYS, ayahTexts).forEach(({ id, at, title, body, largeBody, summaryText, url }) =>
      add(id, at, 'ayah', title, body, url, { largeBody, summaryText }));
  }

  // when a time with no voluntary prayer begins
  if (prayer.makruhAlert && prayer.place) {
    makruhAlerts(prayer, now, DAYS).forEach(({ id, at, window }) => {
      const label = i18n.t(MAKRUH.find((m) => m.id === window.id).label);
      add(id, at, 'makruh', i18n.t('{{name}} time has begun', { name: label }),
        i18n.t('Voluntary prayer is not allowed until {{time}}.', { time: formatTime(window.end, prayer.place.tz) }), '/prayer');
    });
  }

  // sleep routine, the last third of the night and the weekly Sunnahs
  nightAlerts(prayer, getNight(), now, DAYS).forEach(({ id, at, channel, title, body, url }) => add(id, at, channel, title, body, url));

  if (ramadan?.enabled && prayer.place) {
    ramadanAlerts(prayer, now, DAYS).forEach(({ id, at, kind }) => add(id, at, 'prayer',
      kind === 'sehri' ? i18n.t('Sehri ends in 30 minutes') : i18n.t('Time for iftar'),
      kind === 'sehri' ? i18n.t('Sehri ends at Fajr') : i18n.t('Ramadan Mubarak'), '/ramadan'));
  }

  if (events?.enabled) {
    eventAlerts(now).forEach(({ id, at, kind, label }) =>
      add(id, at, 'events', 'نور القرآن', eventText(i18n.t.bind(i18n), label, kind), '/calendar'));
  }

  if (list.length) {
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + DAYS, 10);
    add(3000, end, 'dua', 'نور القرآن', i18n.t('Open the app to keep your reminders coming.'), '/');
  }
  return list;
}

async function sync(prayer, dua, events, ramadan) {
  // what is saved so far; the rest is fetched after the reminders are queued, so a slow connection never delays them
  const ayahTexts = prayer.notify && prayer.place && morningAyahOn(prayer) ? loadTexts() : null;
  const { notifications: pending } = await LocalNotifications.getPending();
  // the test notification (3998) is not part of the schedule and must survive a refill
  const old = pending.filter(({ id }) => id !== TEST_ID);
  if (old.length) await LocalNotifications.cancel({ notifications: old.map(({ id }) => ({ id })) });
  if ((await LocalNotifications.checkPermissions()).display !== 'granted') return;

  await LocalNotifications.createChannel({ id: 'prayer', name: i18n.t('Prayer reminders'), importance: 5, visibility: 1, vibration: true });
  await LocalNotifications.createChannel({ id: 'dua', name: i18n.t('Daily dua reminder'), importance: 3, visibility: 1 });
  await LocalNotifications.createChannel({ id: 'ayah', name: i18n.t('Morning ayah'), importance: 3, visibility: 1 });
  await LocalNotifications.createChannel({ id: 'makruh', name: i18n.t('Times without prayer'), importance: 3, visibility: 1 });
  await LocalNotifications.createChannel({ id: 'night', name: i18n.t('Night reminders'), importance: 4, visibility: 1 });
  await LocalNotifications.createChannel({ id: 'weekly', name: i18n.t('Weekly Sunnahs'), importance: 3, visibility: 1 });
  await LocalNotifications.createChannel({ id: 'events', name: i18n.t('Islamic events'), importance: 3, visibility: 1 });
  const azan = await loadAzanInfo();
  if (azan.azan) {
    await LocalNotifications.createChannel({ id: AZAN_CHANNELS.azan, name: i18n.t('Prayer azan'), importance: 5, visibility: 1, vibration: true, sound: rawName(azan.azan) });
  }
  if (azan.fajr) {
    await LocalNotifications.createChannel({ id: AZAN_CHANNELS.fajr, name: i18n.t('Fajr azan'), importance: 5, visibility: 1, vibration: true, sound: rawName(azan.fajr) });
  }
  const notifications = build(prayer, dua, events, azan, ramadan, ayahTexts);
  if (notifications.length) await LocalNotifications.schedule({ notifications });
  if (ayahTexts && missingCount(new Date(), DAYS) > 0 && !refilling) refillAyahTexts(prayer, dua, events, ramadan);
}

let refilling = false;
// Fetches the missing ayat, then queues the reminders again so those days show the text too. Once per fill.
async function refillAyahTexts(prayer, dua, events, ramadan) {
  refilling = true;
  try {
    const before = missingCount(new Date(), DAYS);
    await ensureAyahTexts(new Date(), DAYS);
    if (missingCount(new Date(), DAYS) < before) await syncNative(prayer, dua, events, ramadan);
  } catch { /* the reference-only reminders stay */ } finally { refilling = false; }
}

// One at a time: two overlapping syncs would cancel each other's work
export function syncNative(prayer, dua, events, ramadan) {
  queue = queue.then(() => sync(prayer, dua, events, ramadan)).catch((err) => console.warn('Reminders could not be scheduled:', err));
  return queue;
}

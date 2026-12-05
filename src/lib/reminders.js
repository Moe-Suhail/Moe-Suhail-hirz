import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { prayerTimes, savedGeo } from "./prayer";

// تذكير أذكار الصباح والمساء، يعمل داخل التطبيق فقط.
// إذا عرفنا المدينة: الصباح بعد الفجر بعشرين دقيقة، والمساء بعد العصر بربع ساعة،
// ونجدول ثلاثين يومًا للأمام ونعيد الجدولة كل مرة يُفتح فيها التطبيق.
// وإن لم نعرفها: كل يوم في السادسة صباحًا والخامسة مساءً.

export const remindersAvailable = () => Capacitor.isNativePlatform();

const DAYS = 30;
const MORNING = { title: "أذكار الصباح", body: "ابدأ يومك بأذكار الصباح", path: "/adhkar/morning" };
const EVENING = { title: "أذكار المساء", body: "حان وقت أذكار المساء", path: "/adhkar/evening" };

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000);
}

function buildSchedule() {
  const geo = savedGeo();
  const now = new Date();
  if (!geo) {
    return [
      { id: 1, ...MORNING, schedule: { on: { hour: 6, minute: 0 }, allowWhileIdle: true } },
      { id: 2, ...EVENING, schedule: { on: { hour: 17, minute: 0 }, allowWhileIdle: true } }
    ];
  }
  const list = [];
  for (let d = 0; d < DAYS; d += 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 12);
    const t = prayerTimes(geo, day);
    const morning = addMinutes(t.fajr, 20);
    const evening = addMinutes(t.asr, 15);
    if (morning > now) list.push({ id: 100 + d * 2, ...MORNING, schedule: { at: morning, allowWhileIdle: true } });
    if (evening > now) list.push({ id: 101 + d * 2, ...EVENING, schedule: { at: evening, allowWhileIdle: true } });
  }
  return list;
}

async function clearAll() {
  const { notifications } = await LocalNotifications.getPending();
  if (notifications.length) await LocalNotifications.cancel({ notifications: notifications.map((n) => ({ id: n.id })) });
}

// يرجع true إذا صار التذكير مفعّلًا، و false إذا رفض المستخدم الإذن.
export async function enableReminders() {
  if (!remindersAvailable()) return false;
  let perm = await LocalNotifications.checkPermissions();
  if (perm.display !== "granted") perm = await LocalNotifications.requestPermissions();
  if (perm.display !== "granted") return false;
  await scheduleReminders();
  return true;
}

export async function scheduleReminders() {
  if (!remindersAvailable()) return;
  const perm = await LocalNotifications.checkPermissions();
  if (perm.display !== "granted") return;
  await clearAll();
  const notifications = buildSchedule().map(({ path, ...n }) => ({ ...n, extra: { path } }));
  if (notifications.length) await LocalNotifications.schedule({ notifications });
}

export async function disableReminders() {
  if (!remindersAvailable()) return;
  await clearAll();
}

// عند الضغط على التذكير نفتح الورد مباشرة.
export function onReminderOpened(open) {
  if (!remindersAvailable()) return () => {};
  const handle = LocalNotifications.addListener("localNotificationActionPerformed", (event) => {
    const path = event.notification?.extra?.path;
    if (path) open(path);
  });
  return () => handle.then((h) => h.remove());
}

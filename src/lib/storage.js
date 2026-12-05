import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

// كل ما يخص الزائر يُحفظ في جهازه في مكانين: localStorage ونسخة احتياطية في IndexedDB.
// لو مسح المتصفح أحدهما (مثل سفاري بعد أيام من عدم الاستخدام) نرجعه من الآخر.
const KEPT = ["hirz-favorites", "hirz-favorites-saved", "hirz-quran-page", "hirz-quran-bookmarks", "hirz-settings", "hirz-tasbeeh", "hirz-geo"];
const DB = "hirz";
const STORE = "kv";

function openVault() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no idb"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let vault = null;
function getVault() {
  if (!vault) vault = openVault().catch(() => null);
  return vault;
}

function backup(key, raw) {
  if (!KEPT.includes(key)) return;
  getVault().then((db) => {
    if (!db) return;
    try {
      db.transaction(STORE, "readwrite").objectStore(STORE).put(raw, key);
    } catch {
      /* نتجاهل، النسخة الأساسية محفوظة */
    }
  });
}

// تُستدعى مرة قبل تشغيل الواجهة: ترجع أي بيانات ناقصة وتطلب من المتصفح عدم حذفها.
export async function restoreSaved() {
  try {
    navigator.storage?.persist?.();
  } catch {
    /* غير مدعوم */
  }
  const db = await Promise.race([getVault(), new Promise((r) => setTimeout(() => r(null), 800))]);
  if (!db) return;
  await Promise.all(
    KEPT.map(
      (key) =>
        new Promise((resolve) => {
          try {
            const local = localStorage.getItem(key);
            const req = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
            req.onsuccess = () => {
              const saved = req.result;
              if (local === null && typeof saved === "string") localStorage.setItem(key, saved);
              else if (local !== null && saved !== local) backup(key, local);
              resolve();
            };
            req.onerror = () => resolve();
          } catch {
            resolve();
          }
        })
    )
  );
}

export function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw) ?? fallback;
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  const raw = JSON.stringify(value);
  try {
    localStorage.setItem(key, raw);
  } catch {
    /* التخزين غير متاح */
  }
  backup(key, raw);
}

// داخل التطبيق نستخدم محرك الاهتزاز في الجهاز (آيفون لا يدعم navigator.vibrate)،
// نقرة خفيفة لكل عدّة وإشارة أوضح عند تمام الدورة.
export function buzz(ms = 12) {
  try {
    if (Capacitor.isNativePlatform()) {
      if (ms >= 30) Haptics.notification({ type: NotificationType.Success }).catch(() => {});
      else Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
      return;
    }
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch {
    /* بعض المتصفحات تمنع الاهتزاز */
  }
}

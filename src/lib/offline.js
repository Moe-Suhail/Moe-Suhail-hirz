import { Capacitor, CapacitorHttp } from "@capacitor/core";

// نسخة محلية من صفحات المصحف وخطوطها وما يأتي من الخوادم، حتى يعمل التطبيق بلا اتصال.
// كل صفحة تُحفظ أول مرة تُفتح، ويمكن تنزيل المصحف كله مرة واحدة من الإعدادات.
const DB = "hirz-offline";
const STORES = ["pages", "fonts", "json"];

let opening = null;
function db() {
  if (!opening) {
    opening = new Promise((resolve) => {
      if (typeof indexedDB === "undefined") return resolve(null);
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => STORES.forEach((s) => req.result.createObjectStore(s));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
  }
  return opening;
}

export async function getCached(store, key) {
  const d = await db();
  if (!d) return undefined;
  return new Promise((resolve) => {
    try {
      const req = d.transaction(store, "readonly").objectStore(store).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

export async function putCached(store, key, value) {
  const d = await db();
  if (!d) return;
  try {
    d.transaction(store, "readwrite").objectStore(store).put(value, key);
  } catch {
    /* المساحة ممتلئة أو التخزين ممنوع، نكمل بدون نسخة */
  }
}

export async function cachedKeys(store) {
  const d = await db();
  if (!d) return [];
  return new Promise((resolve) => {
    try {
      const req = d.transaction(store, "readonly").objectStore(store).getAllKeys();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

function base64ToBuffer(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

// طلب JSON. داخل التطبيق نطلبه طلبًا أصليًا لأن بعض الخوادم لا تقبل طلبات من داخل WebView.
export async function getRemoteJson(url) {
  if (Capacitor.isNativePlatform()) {
    const res = await CapacitorHttp.get({ url });
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    return typeof res.data === "string" ? JSON.parse(res.data) : res.data;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function getRemoteBytes(url) {
  if (Capacitor.isNativePlatform()) {
    const res = await CapacitorHttp.get({ url, responseType: "arraybuffer" });
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    return typeof res.data === "string" ? base64ToBuffer(res.data) : res.data;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.arrayBuffer();
}

// يجرّب الشبكة أولًا ويحفظ النتيجة، وإن لم يكن هناك اتصال يرجع آخر نسخة محفوظة.
export async function jsonWithFallback(key, load) {
  try {
    const data = await load();
    putCached("json", key, data);
    return data;
  } catch (error) {
    const saved = await getCached("json", key);
    if (saved !== undefined) return saved;
    throw error;
  }
}

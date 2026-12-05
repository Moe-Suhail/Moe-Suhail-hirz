import { CalculationMethod, Coordinates, PrayerTimes } from "adhan";
import { Capacitor, CapacitorHttp } from "@capacitor/core";
import { read, write } from "./storage";

const KEY = "hirz-geo";
const WEEK = 7 * 24 * 60 * 60 * 1000;

// داخل تطبيق أندرويد لا يوجد خادم محلي، فنسأل الموقع المنشور بطلب أصلي لا تقيّده قيود المتصفح.
async function fetchGeo() {
  if (Capacitor.isNativePlatform()) {
    const res = await CapacitorHttp.get({ url: "https://hirz.moadil.com/api/geo" });
    if (res.status !== 200) return null;
    return typeof res.data === "string" ? JSON.parse(res.data) : res.data;
  }
  const res = await fetch("/api/geo", { cache: "no-store" });
  return res.ok ? res.json() : null;
}

const METHODS = {
  SA: "UmmAlQura", YE: "UmmAlQura", BH: "UmmAlQura", OM: "UmmAlQura",
  EG: "Egyptian", SD: "Egyptian", LY: "Egyptian", SY: "Egyptian", LB: "Egyptian", IQ: "Egyptian", JO: "Egyptian", PS: "Egyptian",
  AE: "Dubai", QA: "Qatar", KW: "Kuwait",
  US: "NorthAmerica", CA: "NorthAmerica",
  PK: "Karachi", IN: "Karachi", BD: "Karachi", AF: "Karachi",
  TR: "Turkey", SG: "Singapore", MY: "Singapore", ID: "Singapore",
  IR: "Tehran"
};

export function savedGeo() {
  const g = read(KEY, null);
  return g && Number.isFinite(g.lat) && Number.isFinite(g.lng) ? g : null;
}

// يجلب الموقع التقريبي مرة في الأسبوع ويحفظه.
export async function refreshGeo() {
  const g = read(KEY, null);
  if (g && Date.now() - (g.at || 0) < WEEK) return savedGeo();
  try {
    const data = await fetchGeo();
    if (!data || !Number.isFinite(data.lat) || !Number.isFinite(data.lng)) return savedGeo();
    const next = { lat: data.lat, lng: data.lng, country: data.country || "", at: Date.now() };
    write(KEY, next);
    return next;
  } catch {
    return savedGeo();
  }
}

export function prayerTimes(geo, date = new Date()) {
  if (!geo) return null;
  const name = METHODS[geo.country] || "MuslimWorldLeague";
  const params = CalculationMethod[name]();
  return new PrayerTimes(new Coordinates(geo.lat, geo.lng), date, params);
}

// الصباح من الفجر حتى قبل الظهر، والمساء من الظهر حتى قبل الفجر.
export function wirdAt(geo, date = new Date()) {
  const t = prayerTimes(geo, date);
  if (t) return date >= t.fajr && date < t.dhuhr ? "morning" : "evening";
  const h = date.getHours() + date.getMinutes() / 60;
  return h >= 4.75 && h < 12 ? "morning" : "evening";
}

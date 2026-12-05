import { savedGeo, wirdAt } from "./prayer";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function toArabicDigits(value) {
  return String(value).replace(/\d/g, (d) => ARABIC_DIGITS[d]);
}

export function toWesternNumber(value, fallback = 1) {
  const normalized = String(value ?? "")
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[^\d]/g, "");
  return Number(normalized) || fallback;
}

export function normalize(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/[ئى]/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(value) {
  return normalize(value)
    .split(" ")
    .filter((t) => t.length > 1)
    .map((t) => t.replace(/^(وال|بال|كال|فال|لل|ال)/, ""))
    .filter(Boolean);
}

export function matches(haystack, query) {
  const parts = tokens(query);
  if (!parts.length) return false;
  const text = normalize(haystack);
  return parts.every((t) => text.includes(t));
}

export function excerpt(text = "", words = 9) {
  const list = String(text).split(/\s+/);
  return list.length > words ? `${list.slice(0, words).join(" ")}…` : text;
}

export const ar = toArabicDigits;

export function timesLabel(n) {
  if (!n || n < 1) return "";
  if (n === 1) return "مرة واحدة";
  if (n === 2) return "مرتان";
  if (n <= 10) return `${ar(n)} مرات`;
  return `${ar(n)} مرة`;
}

export function itemsLabel(n, kind = "ذكر") {
  if (kind === "دعاء") {
    if (n === 1) return "دعاء واحد";
    if (n === 2) return "دعاءان";
    if (n <= 10) return `${ar(n)} أدعية`;
    return `${ar(n)} دعاءً`;
  }
  if (n === 1) return "ذكر واحد";
  if (n === 2) return "ذكران";
  if (n <= 10) return `${ar(n)} أذكار`;
  return `${ar(n)} ذكرًا`;
}

export function todayKey(date = new Date()) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

// الصباح من الفجر حتى قبل الظهر، والمساء من الظهر حتى قبل الفجر، حسب مواقيت مدينة الزائر.
export function currentWird(date = new Date()) {
  return wirdAt(savedGeo(), date);
}

export function formatDates(date = new Date()) {
  let hijri = "";
  try {
    hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", { day: "numeric", month: "long", year: "numeric" }).format(date);
  } catch {
    hijri = "";
  }
  const weekday = new Intl.DateTimeFormat("ar", { weekday: "long" }).format(date);
  const greg = new Intl.DateTimeFormat("ar-u-nu-arab", { day: "numeric", month: "long" }).format(date);
  return { weekday, hijri: hijri.replace(/\s*هـ$/, " هـ"), greg };
}

import { cachedKeys, getCached, getRemoteBytes, getRemoteJson, jsonWithFallback, putCached } from "../lib/offline";
import { surahMeta } from "../data";
import { supplementalCollections, supplementalDuas } from "../supplementalDuas";
import { morningAdhkar, eveningAdhkar } from "../content/dailyAdhkar";

const API_BASE = "https://api.islamic.app/v1";
const QURAN_API_BASE = "https://api.quran.com/api/v4";

export const dhikrCollections = [
  { id: "morning", label: "أذكار الصباح", description: "ورد بداية اليوم", shortcut: "morning" },
  { id: "evening", label: "أذكار المساء", description: "ورد نهاية اليوم", shortcut: "evening" },
  { id: "after-prayer", label: "أذكار بعد الصلاة", description: "بعد السلام", shortcut: "after-prayer" },
  { id: "before-sleep", label: "أذكار النوم", description: "قبل النوم", shortcut: "before-sleep" },
  { id: "waking-up", label: "أذكار الاستيقاظ", description: "بداية الاستيقاظ", shortcut: "waking-up" },
  { id: "protection", label: "أذكار التحصين", description: "حفظ وطمأنينة", shortcut: "protection" },
  { id: "forgiveness", label: "الاستغفار", description: "دعاء ومغفرة", shortcut: "forgiveness" },
  { id: "travel", label: "أذكار السفر", description: "الخروج والرجوع", shortcut: "travel" },
  { id: "dhul-hijjah", label: "فضل العشر من ذي الحجة", description: "تكبير وتهليل وعمل صالح", shortcut: null }
];

const dhulHijjahItems = [
  {
    id: "dhul-hijjah-1",
    category: "فضل العشر من ذي الحجة",
    categoryNumber: 900,
    duaNumber: 1,
    text: "ما من أيام العمل الصالح فيها أحب إلى الله من هذه الأيام.",
    note: "قالوا: يا رسول الله، ولا الجهاد في سبيل الله؟ قال: ولا الجهاد في سبيل الله إلا رجل خرج بنفسه وماله فلم يرجع من ذلك بشيء. رواه البخاري.",
    target: null,
    kind: "guidance",
    collectionId: "dhul-hijjah",
    collectionLabel: "فضل العشر من ذي الحجة"
  },
  {
    id: "dhul-hijjah-2",
    category: "فضل العشر من ذي الحجة",
    categoryNumber: 900,
    duaNumber: 2,
    text: "الله أكبر، الله أكبر، لا إله إلا الله، الله أكبر، الله أكبر، ولله الحمد.",
    note: "من صيغ التكبير المشهورة في عشر ذي الحجة وأيام التشريق، والمقصود الإكثار منها بلا عدد محدد.",
    target: null,
    kind: "guidance",
    collectionId: "dhul-hijjah",
    collectionLabel: "فضل العشر من ذي الحجة"
  },
  {
    id: "dhul-hijjah-3",
    category: "فضل العشر من ذي الحجة",
    categoryNumber: 900,
    duaNumber: 3,
    text: "فأكثروا فيهن من التهليل والتكبير والتحميد.",
    note: "ورد في فضل أيام العشر الحث على الإكثار من التهليل والتكبير والتحميد، فهي أبواب ذكر لا عدادات ثابتة.",
    target: null,
    kind: "guidance",
    collectionId: "dhul-hijjah",
    collectionLabel: "فضل العشر من ذي الحجة"
  },
  {
    id: "dhul-hijjah-4",
    category: "فضل العشر من ذي الحجة",
    categoryNumber: 900,
    duaNumber: 4,
    text: "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير.",
    note: "خير الدعاء دعاء يوم عرفة، وخير ما قاله النبيون: لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير.",
    target: null,
    kind: "guidance",
    collectionId: "dhul-hijjah",
    collectionLabel: "فضل العشر من ذي الحجة"
  },
  {
    id: "dhul-hijjah-5",
    category: "فضل العشر من ذي الحجة",
    categoryNumber: 900,
    duaNumber: 5,
    text: "صيام يوم عرفة أحتسب على الله أن يكفر السنة التي قبله والسنة التي بعده.",
    note: "فضل صيام يوم عرفة لغير الحاج كما ورد في صحيح مسلم، وهو من أعظم أعمال العشر.",
    target: null,
    kind: "guidance",
    collectionId: "dhul-hijjah",
    collectionLabel: "فضل العشر من ذي الحجة"
  }
];

const afterPrayerItems = [
  {
    id: "after-prayer-istighfar",
    category: "أذكار بعد الصلاة",
    categoryNumber: 3,
    duaNumber: 1,
    order: 1,
    text: "أستغفر الله",
    note: "من الذكر الثابت عند الانصراف من الصلاة. رواه مسلم.",
    source: "صحيح مسلم",
    target: 3,
    kind: "dhikr",
    collectionId: "after-prayer",
    collectionLabel: "أذكار بعد الصلاة"
  },
  {
    id: "after-prayer-salam",
    category: "أذكار بعد الصلاة",
    categoryNumber: 3,
    duaNumber: 2,
    order: 2,
    text: "اللهم أنت السلام، ومنك السلام، تباركت يا ذا الجلال والإكرام",
    note: "من الذكر الثابت بعد السلام من الصلاة في صحيح مسلم.",
    source: "صحيح مسلم",
    target: 1,
    kind: "dhikr",
    collectionId: "after-prayer",
    collectionLabel: "أذكار بعد الصلاة"
  },
  {
    id: "after-prayer-subhanallah",
    category: "أذكار بعد الصلاة",
    categoryNumber: 3,
    duaNumber: 3,
    order: 3,
    text: "سبحان الله",
    note: "من حديث أبي هريرة رضي الله عنه: من سبح الله دبر كل صلاة ثلاثًا وثلاثين. رواه مسلم.",
    source: "صحيح مسلم",
    target: 33,
    kind: "dhikr",
    collectionId: "after-prayer",
    collectionLabel: "أذكار بعد الصلاة"
  },
  {
    id: "after-prayer-alhamdulillah",
    category: "أذكار بعد الصلاة",
    categoryNumber: 3,
    duaNumber: 4,
    order: 4,
    text: "الحمد لله",
    note: "من حديث أبي هريرة رضي الله عنه: وحمد الله ثلاثًا وثلاثين. رواه مسلم.",
    source: "صحيح مسلم",
    target: 33,
    kind: "dhikr",
    collectionId: "after-prayer",
    collectionLabel: "أذكار بعد الصلاة"
  },
  {
    id: "after-prayer-allahuakbar",
    category: "أذكار بعد الصلاة",
    categoryNumber: 3,
    duaNumber: 5,
    order: 5,
    text: "الله أكبر",
    note: "من حديث أبي هريرة رضي الله عنه: وكبر الله ثلاثًا وثلاثين. رواه مسلم.",
    source: "صحيح مسلم",
    target: 33,
    kind: "dhikr",
    collectionId: "after-prayer",
    collectionLabel: "أذكار بعد الصلاة"
  },
  {
    id: "after-prayer-tahleel",
    category: "أذكار بعد الصلاة",
    categoryNumber: 3,
    duaNumber: 6,
    order: 6,
    text: "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير",
    note: "تمام حديث التسبيح والتحميد والتكبير بعد الصلاة: غفرت خطاياه وإن كانت مثل زبد البحر. رواه مسلم.",
    source: "صحيح مسلم",
    target: 1,
    kind: "dhikr",
    collectionId: "after-prayer",
    collectionLabel: "أذكار بعد الصلاة"
  },
  {
    id: "after-prayer-la-mania",
    category: "أذكار بعد الصلاة",
    categoryNumber: 3,
    duaNumber: 7,
    order: 7,
    text: "اللهم لا مانع لما أعطيت، ولا معطي لما منعت، ولا ينفع ذا الجد منك الجد",
    note: "من الأذكار الثابتة دبر الصلاة في الصحيحين.",
    source: "صحيح البخاري وصحيح مسلم",
    target: 1,
    kind: "dhikr",
    collectionId: "after-prayer",
    collectionLabel: "أذكار بعد الصلاة"
  },
  {
    id: "after-prayer-la-hawla",
    category: "أذكار بعد الصلاة",
    categoryNumber: 3,
    duaNumber: 8,
    order: 8,
    text: "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير. لا حول ولا قوة إلا بالله. لا إله إلا الله، ولا نعبد إلا إياه، له النعمة وله الفضل وله الثناء الحسن. لا إله إلا الله مخلصين له الدين ولو كره الكافرون",
    note: "من الذكر الثابت بعد الصلاة كما في صحيح مسلم.",
    source: "صحيح مسلم",
    target: 1,
    kind: "dhikr",
    collectionId: "after-prayer",
    collectionLabel: "أذكار بعد الصلاة"
  },
  {
    id: "after-prayer-help-dhikr",
    category: "أذكار بعد الصلاة",
    categoryNumber: 3,
    duaNumber: 9,
    order: 9,
    text: "اللهم أعني على ذكرك، وشكرك، وحسن عبادتك",
    note: "وصية النبي ﷺ لمعاذ رضي الله عنه أن يقولها دبر كل صلاة.",
    source: "سنن أبي داود والنسائي",
    target: 1,
    kind: "dhikr",
    collectionId: "after-prayer",
    collectionLabel: "أذكار بعد الصلاة"
  },
  {
    id: "after-prayer-ayat-kursi",
    category: "أذكار بعد الصلاة",
    categoryNumber: 3,
    duaNumber: 10,
    order: 10,
    text: "اللَّهُ لا إِلَهَ إِلا هُوَ الْحَيُّ الْقَيُّومُ، لا تَأْخُذُهُ سِنَةٌ وَلا نَوْمٌ، لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الأَرْضِ، مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلا بِإِذْنِهِ، يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ، وَلا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلا بِمَا شَاءَ، وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالأَرْضَ، وَلا يَئُودُهُ حِفْظُهُمَا، وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    note: "آية الكرسي مما ورد في الذكر بعد الصلاة، وأوردها حصن المسلم في هذا الباب.",
    source: "حصن المسلم",
    target: 1,
    kind: "dhikr",
    collectionId: "after-prayer",
    collectionLabel: "أذكار بعد الصلاة"
  }
];

function makeVerifiedDhikrItems(collectionId, collectionLabel, categoryNumber, collectionOrder, items) {
  return items.map((item, index) => ({
    id: `${collectionId}-${item.id}`,
    category: collectionLabel,
    categoryNumber,
    duaNumber: index + 1,
    order: index + 1,
    text: item.text,
    note: item.note || "",
    source: item.source || "حصن المسلم",
    target: item.target,
    kind: "dhikr",
    collectionId,
    collectionLabel,
    collectionOrder
  }));
}

function fromDailyList(collectionId, collectionLabel, collectionOrder, list) {
  return list.map((item, index) => ({
    id: `${collectionId}-${index + 1}`,
    category: collectionLabel,
    categoryNumber: collectionOrder,
    duaNumber: index + 1,
    order: index + 1,
    text: item.text || item.verses.map(([, verse]) => verse).join(" "),
    verses: item.verses || null,
    opening: item.opening || "",
    source: item.source || "",
    note: item.virtue || "",
    target: item.count,
    kind: "dhikr",
    collectionId,
    collectionLabel,
    collectionOrder
  }));
}

export const morningItems = fromDailyList("morning", "أذكار الصباح", 1, morningAdhkar);
export const eveningItems = fromDailyList("evening", "أذكار المساء", 2, eveningAdhkar);

const repeatWords = [
  ["مائة", 100],
  ["مئه", 100],
  ["مئة", 100],
  ["ثلاثا", 3],
  ["ثلاث", 3],
  ["ثلاثاً", 3],
  ["ثلاث مرات", 3],
  ["سبعا", 7],
  ["سبع", 7],
  ["سبعاً", 7],
  ["اربعه", 4],
  ["اربعة", 4],
  ["أربعه", 4],
  ["أربعة", 4],
  ["أربع", 4],
  ["اربع", 4],
  ["أربع مرات", 4],
  ["اربع مرات", 4],
  ["عشر", 10],
  ["عشرا", 10],
  ["عشراً", 10],
  ["ثلاثين", 30],
  ["ثلاث وثلاثين", 33],
  ["ثلاثاً وثلاثين", 33],
  ["اربعا وثلاثين", 34],
  ["أربعا وثلاثين", 34],
  ["أربعاً وثلاثين", 34]
];

function getJson(path) {
  return getRemoteJson(`${API_BASE}${path}`);
}

function getQuranJson(path) {
  return getRemoteJson(`${QURAN_API_BASE}${path}`);
}

function stripHtml(value = "") {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanRepeatInstruction(value = "") {
  return value
    .replace(/\s*[-–—،,؛:]?\s*(?:تكرر|يكرر|كرر|كررها|يقال|تقال)\s*(?:\(?\s*)?(?:ثلاثا وثلاثين|ثلاثاً وثلاثين|ثلاث وثلاثين|اربعا وثلاثين|أربعا وثلاثين|أربعاً وثلاثين|ثلاثين|ثلاثا|ثلاثاً|ثلاث|سبعا|سبعاً|سبع|عشرا|عشراً|عشر|مرة|مره|\d{1,3}|[٠-٩]{1,3}|[۰-۹]{1,3})\s*(?:مرات|مرة|مره)?\s*[\).،؛:]?/g, " ")
    .replace(/\(\s*(?:ثلاثا وثلاثين|ثلاثاً وثلاثين|ثلاث وثلاثين|اربعا وثلاثين|أربعا وثلاثين|أربعاً وثلاثين|ثلاثين|ثلاثا|ثلاثاً|ثلاث|سبعا|سبعاً|سبع|عشرا|عشراً|عشر|\d{1,3}|[٠-٩]{1,3}|[۰-۹]{1,3})\s*(?:مرات|مرة|مره)?\s*\)/g, " ")
    .replace(/\s+\*/g, " ")
    .replace(/\*\s+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function extractArabicReference(body = "", text = "") {
  const cleanBody = stripHtml(body);
  const cleanText = stripHtml(text);
  if (!cleanBody || cleanBody === cleanText) {
    return "";
  }
  const withoutText = cleanBody.replace(cleanText, "").replace(/\s+/g, " ").trim();
  return withoutText || cleanBody;
}

function detectRepeat(text) {
  const cleanText = stripHtml(text).replace(/[ًٌٍَُِّْـ]/g, "");
  const numericMatch = cleanText.match(/(?:\(|\s)(\d{1,3})(?:\)|\s)*(?:مرات|مرة|مره|تكرار|تكرارات)?/);
  if (numericMatch) {
    return Number(numericMatch[1]);
  }

  const match = [...repeatWords].sort((a, b) => b[0].length - a[0].length).find(([word]) => cleanText.includes(word));
  return match ? match[1] : 1;
}

function normalizeCollectionKind(collectionId, item) {
  if (collectionId === "forgiveness") {
    return {
      ...item,
      target: null,
      kind: "guidance",
      note: item.note || "الاستغفار باب مفتوح بلا عدد محدد، وما ثبت له عدد مخصوص يظهر في موضعه بنصه."
    };
  }
  return {
    ...item,
    kind: "dhikr"
  };
}

function makeDuaKey(value, fallback) {
  return String(value ?? fallback)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "") || String(fallback);
}

function normalizeDua(dua, index = 0) {
  const categoryNumber = Number(dua.category?.number || 0);
  const duaKey = makeDuaKey(dua.number, index + 1);
  const duaNumber = Number.parseInt(String(dua.number || index + 1), 10) || index + 1;
  const rawBody = dua.ar?.body || dua.en?.body || "";
  const body = stripHtml(rawBody);
  const text = cleanRepeatInstruction(stripHtml(dua.ar?.text || body || ""));
  const note = extractArabicReference(rawBody, text);

  return {
    id: `dhikr-${categoryNumber}-${duaKey}`,
    category: dua.category?.ar || "أذكار",
    categoryNumber,
    duaNumber,
    order: index + 1,
    text,
    note,
    target: detectRepeat(`${text} ${body}`)
  };
}

export async function fetchAllDhikr() {
  const fixedCollectionItems = {
    morning: morningItems,
    evening: eveningItems,
    "after-prayer": afterPrayerItems
  };
  const apiCollections = dhikrCollections.filter((collection) => collection.shortcut && !fixedCollectionItems[collection.id]);
  const responses = await Promise.allSettled(apiCollections.map((collection) => jsonWithFallback(`dhikr:${collection.shortcut}`, () => getJson(`/dhikr/${collection.shortcut}`))));

  const fixedCollections = dhikrCollections
    .filter((collection) => fixedCollectionItems[collection.id])
    .map((collection) => ({
      ...collection,
      count: fixedCollectionItems[collection.id].length,
      items: fixedCollectionItems[collection.id]
    }));

  const remoteCollections = responses.map((result, index) => {
    const collection = apiCollections[index];
    if (result.status !== "fulfilled") {
      return { ...collection, count: 0, items: [] };
    }
    const collectionOrder = dhikrCollections.findIndex((entry) => entry.id === collection.id) + 1;
    const items = (result.value.data?.duas || []).map((dua, duaIndex) => {
      const normalized = normalizeDua(dua, duaIndex);
      return normalizeCollectionKind(collection.id, {
        ...normalized,
        id: `${collection.id}-${normalized.id}`,
        collectionOrder,
        category: collection.label,
        collectionId: collection.id,
        collectionLabel: collection.label
      });
    });
    return { ...collection, count: items.length, items };
  });

  const collections = [...fixedCollections, ...remoteCollections].sort((a, b) => {
    return dhikrCollections.findIndex((entry) => entry.id === a.id) - dhikrCollections.findIndex((entry) => entry.id === b.id);
  });

  collections.push({
    ...dhikrCollections.find((collection) => collection.id === "dhul-hijjah"),
    count: dhulHijjahItems.length,
    items: dhulHijjahItems
  });

  supplementalCollections.forEach((collection) => {
    const items = supplementalDuas.filter((item) => item.collectionId === collection.id);
    collections.push({
      ...collection,
      count: items.length,
      items
    });
  });

  return {
    categories: collections.map(({ items, ...collection }) => collection),
    items: collections
      .flatMap((collection) => collection.items)
      .sort((a, b) => (a.collectionOrder || 99) - (b.collectionOrder || 99) || a.order - b.order || a.duaNumber - b.duaNumber)
  };
}

export async function fetchFullQuran() {
  const result = await getJson("/quran/verses/uthmani");
  const verses = result.ayahs || result.data?.ayahs || result.data?.verses || [];
  const ayahsBySurah = new Map();

  for (const ayah of verses) {
    const verseKey = ayah.verse_key || ayah.verseKey || ayah.key || "";
    const [surahNumber, ayahNumber] = verseKey.split(":").map(Number);
    const text = ayah.text || ayah.text_uthmani || ayah.verse_text || ayah.arabic || "";
    if (!surahNumber || !ayahNumber || !text) {
      continue;
    }
    if (!ayahsBySurah.has(surahNumber)) {
      ayahsBySurah.set(surahNumber, []);
    }
    ayahsBySurah.get(surahNumber).push({
      number: ayahNumber,
      text
    });
  }

  return surahMeta.map((surah) => ({
    id: `surah-${surah.number}`,
    ...surah,
    meta: `${surah.revelation} - ${surah.versesCount} آية`,
    ayahs: ayahsBySurah.get(surah.number) || []
  }));
}

function normalizeChapter(chapter) {
  const number = Number(chapter.id || chapter.chapter_number || chapter.number);
  const fallback = surahMeta[number - 1];
  const pages = chapter.pages || chapter.page_range || chapter.pages_range || fallback?.pages || [1, 1];
  const pageStart = Number(Array.isArray(pages) ? pages[0] : chapter.page_start || chapter.start_page || 1);
  const pageEnd = Number(Array.isArray(pages) ? pages[1] : chapter.page_end || chapter.end_page || pageStart);

  return {
    id: `surah-${number}`,
    number,
    name: chapter.name_arabic || chapter.name_ar || fallback?.name || `سورة ${number}`,
    revelation: chapter.revelation_place === "makkah" ? "مكية" : chapter.revelation_place === "madinah" ? "مدنية" : fallback?.revelation || "",
    versesCount: Number(chapter.verses_count || fallback?.versesCount || 0),
    pageStart,
    pageEnd,
    meta: `${pageStart}-${pageEnd} صفحة`
  };
}

export async function fetchQuranChapters() {
  const result = await jsonWithFallback("chapters", () => getQuranJson("/chapters?language=ar"));
  const chapters = result.chapters || result.data?.chapters || result.data || [];
  return chapters.map(normalizeChapter).sort((a, b) => a.number - b.number);
}

export async function fetchQuranPage(pageNumber) {
  const result = await getQuranJson(`/verses/by_page/${pageNumber}?words=false&fields=text_uthmani,page_number,juz_number&per_page=50`);
  const verses = result.verses || result.data?.verses || result.ayahs || result.data?.ayahs || [];

  return verses.map((verse) => {
    const verseKey = verse.verse_key || verse.verseKey || verse.key || "";
    const [keySurahNumber, keyAyahNumber] = verseKey.split(":").map(Number);
    const surahNumber = Number(verse.chapter_id || verse.chapterId || keySurahNumber);
    const ayahNumber = Number(verse.verse_number || verse.verseNumber || keyAyahNumber);
    return {
      key: verseKey,
      surahNumber,
      ayahNumber,
      pageNumber: Number(verse.page_number || verse.pageNumber || pageNumber),
      juzNumber: Number(verse.juz_number || verse.juzNumber || 1),
      text: verse.text_uthmani || verse.text || verse.text_uthmani_simple || verse.verse_text || ""
    };
  }).filter((verse) => verse.key && verse.text);
}

export async function fetchQuranVersePage(surahNumber, ayahNumber) {
  const result = await getQuranJson(`/verses/by_key/${surahNumber}:${ayahNumber}?fields=page_number,juz_number`);
  const verse = result.verse || result.data?.verse || result.data || {};
  return Number(verse.page_number || verse.pageNumber || 1);
}

// صفحة المصحف بخط مجمع الملك فهد (QCF V2): لكل صفحة خطها الخاص ورقم سطر لكل كلمة
export const MUSHAF_FONT_URL = (page) => `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${page}.woff2`;

// بيانات الصفحة وخطها لا يتغيران، فإذا حُفظا مرة لا نطلبهما من الشبكة مرة أخرى.
export async function fetchMushafPage(page) {
  const saved = await getCached("pages", page);
  if (saved) return saved;
  const data = await fetchMushafPageRemote(page);
  putCached("pages", page, data);
  return data;
}

export async function fetchMushafFont(page) {
  const saved = await getCached("fonts", page);
  if (saved) return saved;
  const bytes = await getRemoteBytes(MUSHAF_FONT_URL(page));
  putCached("fonts", page, bytes);
  return bytes;
}

// كم صفحة محفوظة كاملة (البيانات والخط معًا)
export async function savedMushafPages() {
  const [pages, fonts] = await Promise.all([cachedKeys("pages"), cachedKeys("fonts")]);
  const withFont = new Set(fonts);
  return pages.filter((p) => withFont.has(p));
}

// ينزّل ما ينقص من صفحات المصحف، أربع صفحات في كل مرة.
export async function downloadMushaf({ onProgress, isCancelled } = {}) {
  const have = new Set(await savedMushafPages());
  const queue = [];
  for (let p = 1; p <= 604; p += 1) if (!have.has(p)) queue.push(p);
  let done = have.size;
  let failed = 0;
  onProgress?.(done);
  async function worker() {
    while (queue.length && !isCancelled?.()) {
      const page = queue.shift();
      try {
        await Promise.all([fetchMushafPage(page), fetchMushafFont(page)]);
        done += 1;
      } catch {
        failed += 1;
      }
      onProgress?.(done);
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  return { done, failed };
}

async function fetchMushafPageRemote(page) {
  const result = await getQuranJson(
    `/verses/by_page/${page}?mushaf=1&words=true&word_fields=code_v2,line_number,page_number&fields=chapter_id,juz_number,hizb_number,rub_el_hizb_number,verse_number&per_page=50`
  );
  const verses = result.verses || [];
  const lines = new Map();
  for (const verse of verses) {
    const [surah, ayah] = String(verse.verse_key).split(":").map(Number);
    for (const word of verse.words || []) {
      if (!word.code_v2) continue;
      const n = Number(word.line_number);
      if (!lines.has(n)) lines.set(n, []);
      lines.get(n).push({ code: word.code_v2, surah, ayah, end: word.char_type_name === "end", position: word.position });
    }
  }
  const first = verses[0] || {};
  return {
    page,
    juz: Number(first.juz_number) || 1,
    hizb: Number(first.hizb_number) || 1,
    rub: Number(first.rub_el_hizb_number) || 1,
    verses: verses.map((v) => {
      const [surah, ayah] = String(v.verse_key).split(":").map(Number);
      return { surah, ayah };
    }),
    lines: [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([number, words]) => ({ number, words }))
  };
}

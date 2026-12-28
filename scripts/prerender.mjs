// يكتب نسخة HTML ثابتة لكل صفحة رئيسية حتى تقرأها محركات البحث ومعاينات الروابط
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { morningAdhkar, eveningAdhkar } from "../src/content/dailyAdhkar.js";
import { surahMeta } from "../src/data.js";

const SITE = "https://hirz.moadil.com";
const dist = new URL("../dist/", import.meta.url).pathname;
const template = readFileSync(join(dist, "index.html"), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const times = (n) => (n === 1 ? "مرة واحدة" : n === 2 ? "مرتان" : n <= 10 ? `${n} مرات` : `${n} مرة`);

function adhkarHtml(title, list) {
  const items = list
    .map((d) => {
      const body = d.verses ? d.verses.map(([n, v]) => `${v} ﴿${n}﴾`).join(" ") : d.text;
      return `<li><p>${d.opening ? `${esc(d.opening)}<br>` : ""}${esc(body)}</p><small>${times(d.count)}${d.source ? ` · ${esc(d.source)}` : ""}</small>${d.virtue ? `<p>${esc(d.virtue)}</p>` : ""}</li>`;
    })
    .join("");
  return `<main><h1>${title}</h1><ol>${items}</ol></main>`;
}

const pages = [
  {
    path: "/",
    title: "حِرز | أذكار الصباح والمساء والقرآن الكريم",
    description: "أذكار الصباح والمساء بعدّاد لكل ذكر، والمصحف الشريف صفحة بصفحة كما في مصحف المدينة، وسبحة إلكترونية. مجاني وبدون إعلانات.",
    body: `<main><h1>حِرز</h1><p>أذكار الصباح والمساء، القرآن الكريم، السبحة.</p><nav><a href="/adhkar/morning">أذكار الصباح</a> · <a href="/adhkar/evening">أذكار المساء</a> · <a href="/quran">القرآن الكريم</a> · <a href="/tasbeeh">السبحة</a></nav></main>`,
    priority: "1.0"
  },
  {
    path: "/adhkar/morning",
    title: "أذكار الصباح كاملة مع عدد التكرار | حِرز",
    description: "أذكار الصباح كاملة بالتشكيل مع عدد مرات كل ذكر وفضله: آية الكرسي، المعوذات، سيد الاستغفار، وغيرها، بعدّاد يحفظ تقدمك.",
    body: adhkarHtml("أذكار الصباح", morningAdhkar),
    priority: "0.9"
  },
  {
    path: "/adhkar/evening",
    title: "أذكار المساء كاملة مع عدد التكرار | حِرز",
    description: "أذكار المساء كاملة بالتشكيل مع عدد مرات كل ذكر وفضله: آية الكرسي، خواتيم البقرة، المعوذات، وغيرها، بعدّاد يحفظ تقدمك.",
    body: adhkarHtml("أذكار المساء", eveningAdhkar),
    priority: "0.9"
  },
  {
    path: "/adhkar",
    title: "الأذكار والأدعية | حِرز",
    description: "أذكار الصباح والمساء، أذكار بعد الصلاة، أذكار النوم والاستيقاظ، والأدعية المأثورة في مكان واحد.",
    body: `<main><h1>الأذكار والأدعية</h1><ul><li><a href="/adhkar/morning">أذكار الصباح</a></li><li><a href="/adhkar/evening">أذكار المساء</a></li></ul></main>`,
    priority: "0.8"
  },
  {
    path: "/quran",
    title: "القرآن الكريم، مصحف المدينة صفحة بصفحة | حِرز",
    description: "اقرأ القرآن الكريم برواية حفص كما في مصحف المدينة: ١٥ سطرًا في الصفحة، وتقليب بالسحب، وفهرس للسور والأجزاء.",
    body: `<main><h1>القرآن الكريم</h1><ol>${surahMeta.map((s) => `<li>سورة ${s.name} (${s.revelation}، ${s.versesCount} آية)</li>`).join("")}</ol></main>`,
    priority: "0.8"
  },
  {
    path: "/tasbeeh",
    title: "السبحة الإلكترونية | حِرز",
    description: "سبحة إلكترونية بسيطة: اختر الذكر وعدد الدورة واضغط مع كل تسبيحة.",
    body: `<main><h1>السبحة</h1></main>`,
    priority: "0.6"
  }
];

for (const page of pages) {
  const url = `${SITE}${page.path === "/" ? "/" : page.path}`;
  const head = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="ar_AR" />`,
    `<meta property="og:site_name" content="حِرز" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE}/og.png" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    // Google takes the site name shown above results from this block on the home page.
    ...(page.path === "/"
      ? [`<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "حِرز", alternateName: ["حرز", "Hirz"], url: `${SITE}/`, inLanguage: "ar" })}</script>`]
      : [])
  ].join("\n    ");
  const html = template
    .replace(/<title>.*?<\/title>\s*<meta name="description"[^>]*>/s, head)
    .replace('<div id="root"></div>', `<div id="root">${page.body}</div>`);
  const file = page.path === "/" ? join(dist, "index.html") : join(dist, `${page.path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`)
    .join("\n")}\n</urlset>\n`
);
console.log(`prerendered ${pages.length} pages`);

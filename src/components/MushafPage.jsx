import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { fetchMushafPage, MUSHAF_FONT_URL } from "../services/islamicApi";
import { toArabicDigits } from "../lib/text";
import SurahBanner from "./SurahBanner.jsx";

const pageCache = new Map();
const fontCache = new Map();
const BASMALA = "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ";

export function loadMushafPage(page) {
  if (page < 1 || page > 604) return Promise.resolve(null);
  if (!pageCache.has(page)) {
    const job = fetchMushafPage(page).catch((error) => {
      pageCache.delete(page);
      throw error;
    });
    pageCache.set(page, job);
  }
  if (!fontCache.has(page) && typeof FontFace !== "undefined") {
    const face = new FontFace(`mushaf-p${page}`, `url(${MUSHAF_FONT_URL(page)}) format("woff2")`, { display: "block" });
    const job = face
      .load()
      .then((loaded) => document.fonts.add(loaded))
      .catch((error) => {
        fontCache.delete(page);
        throw error;
      });
    fontCache.set(page, job);
  }
  return Promise.all([pageCache.get(page), fontCache.get(page)]).then(([data]) => data);
}

function hizbLabel(rub, hizb) {
  const q = (rub - 1) % 4;
  const prefix = ["الحزب", "ربع الحزب", "نصف الحزب", "ثلاثة أرباع الحزب"][q];
  return `${prefix} ${toArabicDigits(hizb)}`;
}

// يحوّل كلمات الصفحة إلى ١٥ سطرًا، ويملأ الأسطر الفارغة بعنوان السورة أو البسملة
function buildRows(data) {
  const byNumber = new Map(data.lines.map((l) => [l.number, l.words]));
  const maxLine = Math.max(...data.lines.map((l) => l.number), 0);
  const special = data.page <= 2;
  const total = special ? maxLine : 15;
  const rows = [];
  for (let n = special ? 1 : 1; n <= total; n += 1) {
    rows.push(byNumber.has(n) ? { type: "text", words: byNumber.get(n) } : { type: "blank" });
  }
  const lastSurah = data.verses.length ? data.verses[data.verses.length - 1].surah : 1;
  for (let i = 0; i < rows.length; i += 1) {
    if (rows[i].type !== "blank") continue;
    let j = i;
    while (j < rows.length && rows[j].type === "blank") j += 1;
    const next = rows[j];
    const startsSurah = next && next.words[0]?.ayah === 1 ? next.words[0].surah : null;
    const surah = startsSurah || lastSurah + 1;
    const blanks = j - i;
    const needsBasmala = surah !== 1 && surah !== 9;
    if (blanks >= 2) {
      rows[j - 2] = { type: "header", surah };
      rows[j - 1] = needsBasmala ? { type: "basmala" } : { type: "header-pad" };
    } else if (startsSurah) {
      rows[i] = needsBasmala && rows[i - 1]?.type !== "header" ? { type: "basmala" } : { type: "header", surah };
    } else {
      rows[i] = { type: "header", surah };
    }
    i = j - 1;
  }
  return rows;
}

function MushafPage({ page, chapters, eager = true, side = false }) {
  const [data, setData] = useState(() => null);
  const [failed, setFailed] = useState(false);
  const frame = useRef(null);
  const linesRef = useRef(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    if (!eager) return undefined;
    loadMushafPage(page)
      .then((d) => alive && setData(d))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [page, eager]);

  useLayoutEffect(() => {
    if (!data || !frame.current || !linesRef.current) return undefined;
    const fit = () => {
      const cs = getComputedStyle(frame.current);
      const box = {
        width: frame.current.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
        height: frame.current.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
      };
      const probeSize = 20;
      const el = linesRef.current;
      el.style.setProperty("--qfs", `${probeSize}px`);
      el.classList.add("is-measuring");
      let widest = 1;
      const textLines = [...el.querySelectorAll(".mline-text")];
      const widths = textLines.map((line) => line.scrollWidth);
      widths.forEach((w) => {
        widest = Math.max(widest, w);
      });
      // الأسطر القصيرة (آخر السور) تتوسط السطر بدل أن تتمدد كلماتها
      textLines.forEach((line, i) => line.classList.toggle("is-short", widths[i] < widest * 0.78));
      el.classList.remove("is-measuring");
      const rows = el.children.length || 15;
      const byWidth = (box.width * probeSize) / widest;
      const byHeight = box.height / (rows * 1.3);
      const next = Math.max(12, Math.min(byWidth * 0.985, byHeight));
      // الأسطر تتوزع على كامل ارتفاع الصفحة مثل المصحف المطبوع
      const lineHeight = page <= 2 ? next * 1.9 : Math.max(next * 1.3, box.height / rows);
      el.style.setProperty("--qfs", `${next}px`);
      el.style.setProperty("--qlh", `${lineHeight}px`);
      setSize(next);
    };
    // الصفحة الظاهرة تُقاس فورًا، والصفحتان المجاورتان في وقت فراغ حتى لا تُبطئا القلب
    let first = true;
    let idle = 0;
    const observer = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      fit();
    });
    if (side) {
      const later = window.requestIdleCallback || ((fn) => window.setTimeout(fn, 60));
      const cancel = window.cancelIdleCallback || window.clearTimeout;
      idle = later(fit, { timeout: 400 });
      observer.observe(frame.current);
      return () => {
        cancel(idle);
        observer.disconnect();
      };
    }
    fit();
    observer.observe(frame.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, page]);

  const rows = useMemo(() => (data ? buildRows(data) : []), [data]);
  const firstSurah = data?.verses[0]?.surah;
  const surahName = chapters.find((c) => c.number === firstSurah)?.name;

  return (
    <article className="mushaf-sheet" aria-label={`صفحة ${page}`}>
      <div className="mushaf-border">
      <header className="mushaf-meta">
        <span>{surahName ? `سورة ${surahName}` : ""}</span>
        <span>{data ? `الجزء ${toArabicDigits(data.juz)}` : ""}</span>
      </header>
      <div className="mushaf-frame" ref={frame}>
        {!data && !failed && <div className="mushaf-loading" aria-label="جارٍ التحميل" />}
        {failed && <p className="mushaf-error">تعذّر تحميل الصفحة. تأكد من الاتصال بالإنترنت.</p>}
        {data && (
          <div className={`mushaf-lines${page <= 2 ? " is-opening" : ""}`} ref={linesRef} style={{ visibility: size ? "visible" : "hidden" }}>
            {rows.map((row, i) => {
              if (row.type === "text") {
                return (
                  <div key={i} className="mline mline-text" style={{ fontFamily: `"mushaf-p${page}"` }}>
                    {row.words.map((w, k) => (
                      <span key={k} className={w.end ? "mword is-end" : "mword"}>
                        {w.code}
                      </span>
                    ))}
                  </div>
                );
              }
              if (row.type === "header") {
                const name = chapters.find((c) => c.number === row.surah)?.name || "";
                return (
                  <div key={i} className="mline mline-header">
                    <SurahBanner number={row.surah} name={name} />
                  </div>
                );
              }
              if (row.type === "basmala") {
                return (
                  <div key={i} className="mline mline-basmala">
                    {BASMALA}
                  </div>
                );
              }
              return <div key={i} className="mline" />;
            })}
          </div>
        )}
      </div>
      <footer className="mushaf-meta mushaf-foot">
        <span className="mushaf-pageno">{toArabicDigits(page)}</span>
        <span>{data ? hizbLabel(data.rub, data.hizb) : ""}</span>
      </footer>
      </div>
    </article>
  );
}

export default memo(MushafPage);

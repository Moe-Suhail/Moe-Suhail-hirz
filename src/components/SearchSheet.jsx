import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Sheet from "./Sheet.jsx";
import { useStore } from "../store.jsx";
import { excerpt, matches, normalize, toArabicDigits } from "../lib/text";

export default function SearchSheet({ open, onClose }) {
  const { items, chapters, collections } = useStore();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim();
    if (!normalize(q)) return null;
    const num = Number(normalize(q));
    const surahs = chapters.filter((s) => (num ? s.number === num : matches(`سورة ${s.name}`, q))).slice(0, 8);
    const cols = collections.filter((c) => matches(`${c.label} ${c.description}`, q));
    const seen = new Set();
    const adhkar = items
      .filter((i) => matches(`${i.text} ${i.collectionLabel}`, q))
      .filter((i) => {
        const key = normalize(i.text);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 20);
    return { surahs, cols, adhkar };
  }, [query, items, chapters, collections]);

  const close = () => {
    setQuery("");
    onClose();
  };

  const empty = results && !results.surahs.length && !results.cols.length && !results.adhkar.length;

  return (
    <Sheet open={open} onClose={close} title="بحث" wide>
      <label className="search-field">
        <span className="sr-only">ابحث في الأذكار والسور</span>
        <input autoFocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="اكتب كلمة من ذكر أو اسم سورة" />
      </label>
      {!results && <p className="muted search-hint">مثال: آية الكرسي، الاستغفار، الكهف، أو رقم سورة.</p>}
      {empty && <p className="muted search-hint">لا توجد نتائج لهذه الكلمة.</p>}
      {results && (
        <div className="search-results">
          {results.cols.length > 0 && (
            <section>
              <h3>أقسام</h3>
              {results.cols.map((c) => (
                <Link key={c.id} to={`/adhkar/${c.id}`} onClick={close} className="result">
                  <strong>{c.label}</strong>
                  <span>{c.description}</span>
                </Link>
              ))}
            </section>
          )}
          {results.surahs.length > 0 && (
            <section>
              <h3>سور</h3>
              {results.surahs.map((s) => (
                <Link key={s.id} to={`/quran/page/${s.pageStart || 1}`} onClick={close} className="result">
                  <strong>سورة {s.name}</strong>
                  <span>
                    {s.revelation} · {toArabicDigits(s.versesCount)} آية
                  </span>
                </Link>
              ))}
            </section>
          )}
          {results.adhkar.length > 0 && (
            <section>
              <h3>أذكار</h3>
              {results.adhkar.map((i) => (
                <Link key={i.id} to={`/adhkar/${i.collectionId}?n=${i.order || 1}`} onClick={close} className="result">
                  <strong className="dhikr-font">{excerpt(i.text, 12)}</strong>
                  <span>{i.collectionLabel}</span>
                </Link>
              ))}
            </section>
          )}
        </div>
      )}
    </Sheet>
  );
}

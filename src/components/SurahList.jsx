import React, { useMemo, useState } from "react";
import { Heart } from "lucide-react";
import { useStore } from "../store.jsx";
import { matches, normalize, toArabicDigits } from "../lib/text";

export default function SurahList({ onPick }) {
  const { chapters, favorites, toggleFavorite } = useStore();
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    if (!normalize(q)) return chapters;
    const n = Number(normalize(q));
    return chapters.filter((s) => (n ? s.number === n : matches(s.name, q)));
  }, [q, chapters]);

  return (
    <>
      <label className="search-field is-compact">
        <span className="sr-only">ابحث عن سورة</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="اسم السورة أو رقمها" />
      </label>
      <ul className="surah-list">
        {list.map((s) => {
          const fav = favorites.includes(s.id);
          return (
            <li key={s.id}>
              <button type="button" className="surah-row" onClick={() => onPick(s.pageStart || 1)}>
                <span className="surah-no">{toArabicDigits(s.number)}</span>
                <span className="surah-name">{s.name}</span>
                <span className="surah-meta">
                  {s.revelation} · {toArabicDigits(s.versesCount)} آية
                </span>
                <span className="surah-page">{s.pageStart ? `ص ${toArabicDigits(s.pageStart)}` : ""}</span>
              </button>
              <button type="button" className={`icon-btn fav-btn${fav ? " is-on" : ""}`} onClick={() => toggleFavorite(s.id)} aria-pressed={fav} aria-label={fav ? `إزالة سورة ${s.name} من المفضلة` : `إضافة سورة ${s.name} إلى المفضلة`}>
                <Heart size={18} />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

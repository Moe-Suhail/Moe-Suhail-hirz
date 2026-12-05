import React from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useStore } from "../store.jsx";
import { excerpt, toArabicDigits } from "../lib/text";

export default function Favorites() {
  const { favorites, savedFavorites, items, chapters, toggleFavorite } = useStore();
  const adhkar = [];
  const surahs = [];
  favorites.forEach((id) => {
    const item = items.find((i) => i.id === id);
    const surah = chapters.find((c) => c.id === id);
    const saved = savedFavorites[id];
    if (item) adhkar.push(item);
    else if (surah) surahs.push(surah);
    else if (saved?.kind === "dhikr") adhkar.push({ id, text: saved.text, collectionId: saved.collectionId, collectionLabel: saved.collectionLabel, order: saved.order });
    else if (saved?.kind === "surah") surahs.push({ id, ...saved });
  });
  const empty = !adhkar.length && !surahs.length;

  return (
    <div className="page">
      <header className="page-head">
        <h1>المفضلة</h1>
        <p className="muted">الأذكار والسور التي حفظتها لتعود إليها بسرعة.</p>
      </header>

      {empty && (
        <div className="empty">
          <Heart size={28} aria-hidden="true" />
          <p>لا يوجد شيء هنا بعد. اضغط على القلب بجانب أي ذكر أو سورة لإضافته.</p>
          <Link to="/adhkar" className="btn btn-quiet">
            تصفح الأذكار
          </Link>
        </div>
      )}

      {adhkar.length > 0 && (
        <section className="fav-section">
          <h2 className="list-title">أذكار</h2>
          <ul className="fav-list">
            {adhkar.map((i) => (
              <li key={i.id}>
                <Link to={`/adhkar/${i.collectionId}?n=${i.order || 1}`}>
                  <strong className="dhikr-font">{excerpt(i.verses ? i.source : i.text, 16)}</strong>
                  <span>{i.collectionLabel}</span>
                </Link>
                <button type="button" className="icon-btn fav-btn is-on" onClick={() => toggleFavorite(i.id)} aria-label="إزالة من المفضلة">
                  <Heart size={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {surahs.length > 0 && (
        <section className="fav-section">
          <h2 className="list-title">سور</h2>
          <ul className="fav-list">
            {surahs.map((s) => (
              <li key={s.id}>
                <Link to={`/quran/page/${s.pageStart || 1}`}>
                  <strong>سورة {s.name}</strong>
                  <span>
                    {s.revelation} · {toArabicDigits(s.versesCount)} آية
                  </span>
                </Link>
                <button type="button" className="icon-btn fav-btn is-on" onClick={() => toggleFavorite(s.id)} aria-label="إزالة من المفضلة">
                  <Heart size={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

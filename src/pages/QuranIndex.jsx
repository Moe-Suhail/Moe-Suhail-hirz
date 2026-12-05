import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen } from "lucide-react";
import SurahList from "../components/SurahList.jsx";
import { useStore } from "../store.jsx";
import { JUZ_START_PAGES } from "../lib/juz";
import { toArabicDigits } from "../lib/text";

export default function QuranIndex() {
  const { lastPage, chapters } = useStore();
  const navigate = useNavigate();
  const go = (p) => navigate(`/quran/page/${p}`);
  const lastSurah = lastPage ? chapters.find((s) => lastPage >= (s.pageStart || 0) && lastPage <= (s.pageEnd || 0)) : null;

  return (
    <div className="page">
      <header className="page-head">
        <h1>القرآن الكريم</h1>
        <p className="muted">مصحف المدينة برواية حفص، كل صفحة كاملة على الشاشة كما في المصحف الورقي.</p>
      </header>

      <Link to={`/quran/page/${lastPage || 1}`} className="continue-card">
        <BookOpen size={22} aria-hidden="true" />
        <div>
          <h2>{lastPage ? "تابع من حيث توقفت" : "ابدأ من الفاتحة"}</h2>
          <p>{lastPage ? `${lastSurah ? `سورة ${lastSurah.name}، ` : ""}صفحة ${toArabicDigits(lastPage)}` : "صفحة ١"}</p>
        </div>
        <ArrowLeft size={18} aria-hidden="true" />
      </Link>

      <div className="quran-columns">
        <section>
          <h2 className="list-title">السور</h2>
          <SurahList onPick={go} />
        </section>
        <section>
          <h2 className="list-title">الأجزاء</h2>
          <div className="juz-grid">
            {JUZ_START_PAGES.map((p, i) => (
              <button key={p} type="button" onClick={() => go(p)}>
                <strong>{toArabicDigits(i + 1)}</strong>
                <span>صفحة {toArabicDigits(p)}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

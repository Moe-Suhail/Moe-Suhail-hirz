import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, Check, CircleDot, Moon, Sun } from "lucide-react";
import Ring from "../components/Ring.jsx";
import Dedication from "../components/Dedication.jsx";
import { useStore } from "../store.jsx";
import { currentWird, formatDates, itemsLabel } from "../lib/text";
import { read } from "../lib/storage";

const WIRD = {
  morning: { title: "أذكار الصباح", icon: Sun, hint: "من بعد الفجر إلى ما قبل الظهر أفضل وقتها" },
  evening: { title: "أذكار المساء", icon: Moon, hint: "من بعد العصر إلى ما قبل النوم أفضل وقتها" }
};

function WirdCard({ id, primary }) {
  const { progressOf } = useStore();
  const p = progressOf(id);
  const w = WIRD[id];
  const Icon = w.icon;
  const position = Number(read(`hirz-dhikr-index-${id}`, 0)) || 0;
  const action = p.complete ? "تمّت اليوم" : p.done > 0 ? `أكمل من الذكر ${Math.max(position + 1, 1)}` : "ابدأ الآن";

  return (
    <Link to={`/adhkar/${id}`} className={`wird-card${primary ? " is-primary" : ""}${p.complete ? " is-done" : ""}`}>
      <div className="wird-text">
        <span className="wird-kicker">
          <Icon size={16} aria-hidden="true" />
          {primary ? "وقتها الآن" : id === "morning" ? "ورد الصباح" : "ورد المساء"}
        </span>
        <h2>{w.title}</h2>
        {primary && <p className="wird-hint">{w.hint}</p>}
        <span className="wird-action">
          {p.complete && <Check size={16} aria-hidden="true" />}
          {action}
          {!p.complete && <ArrowLeft size={16} aria-hidden="true" />}
        </span>
      </div>
      <Ring value={p.ratio} size={primary ? 92 : 64} stroke={primary ? 5 : 4}>
        <strong>{p.done}</strong>
        <small>من {p.total}</small>
      </Ring>
    </Link>
  );
}

export default function Home() {
  const { collections, chapters, lastPage } = useStore();
  const now = currentWird();
  const other = now === "morning" ? "evening" : "morning";
  const dates = formatDates();
  const lastSurah = lastPage ? chapters.find((s) => lastPage >= (s.pageStart || 0) && lastPage <= (s.pageEnd || 0)) : null;
  const tasbeeh = read("hirz-tasbeeh", null);
  const others = collections.filter((c) => c.id !== "morning" && c.id !== "evening");

  return (
    <div className="page home">
      <header className="home-head">
        <p className="date-line">
          <span>{dates.weekday}</span>
          {dates.hijri && <span>{dates.hijri}</span>}
          <span>{dates.greg}</span>
        </p>
        <h1>وردك اليومي</h1>
      </header>

      <div className="wird-grid">
        <WirdCard id={now} primary />
        <WirdCard id={other} />
      </div>

      <div className="quick-grid">
        <Link to={lastPage ? `/quran/page/${lastPage}` : "/quran"} className="quick-card">
          <BookOpen size={22} aria-hidden="true" />
          <div>
            <h3>{lastPage ? "تابع القراءة" : "القرآن الكريم"}</h3>
            <p>{lastPage ? `${lastSurah ? `سورة ${lastSurah.name}، ` : ""}صفحة ${lastPage}` : "المصحف كاملًا صفحة بصفحة"}</p>
          </div>
        </Link>
        <Link to="/tasbeeh" className="quick-card">
          <CircleDot size={22} aria-hidden="true" />
          <div>
            <h3>السبحة</h3>
            <p>{tasbeeh?.date === new Date().toDateString() && tasbeeh.total ? `سبّحت اليوم ${tasbeeh.total} مرة` : "عدّاد بسيط للتسبيح"}</p>
          </div>
        </Link>
      </div>

      {others.length > 0 && (
        <section className="home-section">
          <div className="section-head">
            <h2>أذكار وأدعية أخرى</h2>
            <Link to="/adhkar" className="text-link">
              عرض الكل
            </Link>
          </div>
          <div className="chip-row">
            {others.slice(0, 8).map((c) => (
              <Link key={c.id} to={`/adhkar/${c.id}`} className="chip">
                {c.label}
              </Link>
            ))}
          </div>
        </section>
      )}

      <Dedication />
    </div>
  );
}

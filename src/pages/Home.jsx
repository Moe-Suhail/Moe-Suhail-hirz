import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, Check, CircleDot, Moon, Sun } from "lucide-react";
import Ring from "../components/Ring.jsx";
import Dedication from "../components/Dedication.jsx";
import { useStore } from "../store.jsx";
import { ar, currentWird, formatDates } from "../lib/text";
import { read } from "../lib/storage";
import { refreshGeo } from "../lib/prayer";

const WIRD = {
  morning: { title: "أذكار الصباح", icon: Sun, hint: "ورد بداية اليوم، من الفجر حتى الظهر" },
  evening: { title: "أذكار المساء", icon: Moon, hint: "ورد آخر النهار، من الظهر حتى الفجر" }
};

function WirdCard({ id, primary }) {
  const { progressOf } = useStore();
  const p = progressOf(id);
  const w = WIRD[id];
  const Icon = w.icon;
  const position = Number(read(`hirz-dhikr-index-${id}`, 0)) || 0;
  const action = p.complete ? "تمّت اليوم" : p.done > 0 ? `أكمل من الذكر ${ar(Math.max(position + 1, 1))}` : "ابدأ الآن";

  return (
    <Link to={`/adhkar/${id}`} className={`wird-card${primary ? " is-primary" : ""}${p.complete ? " is-done" : ""}`}>
      <div className="wird-text">
        <span className="wird-kicker">
          <Icon size={16} aria-hidden="true" />
          {primary ? "وقتها الآن" : id === "morning" ? "ورد الصباح" : "ورد المساء"}
        </span>
        <h2>{w.title}</h2>
        
        <span className="wird-action">
          {p.complete && <Check size={16} aria-hidden="true" />}
          {action}
          {!p.complete && <ArrowLeft size={16} aria-hidden="true" />}
        </span>
      </div>
      <Ring value={p.ratio} size={primary ? 76 : 60} stroke={primary ? 4 : 4}>
        {p.done ? (
          <>
            <strong>{ar(p.done)}</strong>
            <small>من {ar(p.total)}</small>
          </>
        ) : (
          <>
            <strong>{ar(p.total)}</strong>
            <small>ذكرًا</small>
          </>
        )}
      </Ring>
    </Link>
  );
}

export default function Home() {
  const { collections, chapters, lastPage } = useStore();
  const [now, setNow] = useState(() => currentWird());
  useEffect(() => {
    let alive = true;
    const update = () => alive && setNow(currentWird());
    refreshGeo().then(update);
    const timer = setInterval(update, 60000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);
  const other = now === "morning" ? "evening" : "morning";
  const dates = formatDates();
  const lastSurah = lastPage ? chapters.find((s) => lastPage >= (s.pageStart || 0) && lastPage <= (s.pageEnd || 0)) : null;
  const tasbeeh = read("hirz-tasbeeh", null);
  const others = collections.filter((c) => c.id !== "morning" && c.id !== "evening");

  return (
    <div className="page home">
      <section className="home-hero">
        <header className="home-head">
          <p className="date-line">
            <span>{dates.weekday}</span>
            {dates.hijri && <span>{dates.hijri}</span>}
            <span>{dates.greg}</span>
          </p>
          <h1>{now === "morning" ? "صباحك ذكر وطمأنينة" : "مساؤك ذكر وطمأنينة"}</h1>
        </header>
        <WirdCard id={now} primary />
      </section>

      <div className="home-body">
        <WirdCard id={other} />

      <div className="quick-grid">
        <Link to={lastPage ? `/quran/page/${lastPage}` : "/quran"} className="quick-card">
          <BookOpen size={22} aria-hidden="true" />
          <div>
            <h3>{lastPage ? "تابع القراءة" : "القرآن الكريم"}</h3>
            <p>{lastPage ? `${lastSurah ? `سورة ${lastSurah.name}، ` : ""}صفحة ${ar(lastPage)}` : "مصحف المدينة"}</p>
          </div>
        </Link>
        <Link to="/tasbeeh" className="quick-card">
          <CircleDot size={22} aria-hidden="true" />
          <div>
            <h3>السبحة</h3>
            <p>{tasbeeh?.date === new Date().toDateString() && tasbeeh.total ? `اليوم: ${ar(tasbeeh.total)}` : "عدّاد التسبيح"}</p>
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
    </div>
  );
}

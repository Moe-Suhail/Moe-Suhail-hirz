import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BedDouble, BookOpen, Check, ChevronLeft, Compass, Droplets, HandHeart, Moon, Plane, Shield, Sparkles, Sun, Sunrise } from "lucide-react";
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

function CollectionIcon({ id = "", label = "" }) {
  const key = `${id} ${label}`;
  if (/sleep|النوم/.test(key)) return <BedDouble size={18} aria-hidden="true" />;
  if (/wak|الاستيقاظ/.test(key)) return <Sunrise size={18} aria-hidden="true" />;
  if (/prayer|الصلاة/.test(key)) return <MosqueIcon />;
  if (/protect|التحصين/.test(key)) return <Shield size={18} aria-hidden="true" />;
  if (/forgiv|الاستغفار/.test(key)) return <HandHeart size={18} aria-hidden="true" />;
  if (/travel|السفر/.test(key)) return <Plane size={18} aria-hidden="true" />;
  if (/hijjah|الحجة/.test(key)) return <Moon size={18} aria-hidden="true" />;
  if (/wudu|الوضوء/.test(key)) return <Droplets size={18} aria-hidden="true" />;
  return <Sparkles size={18} aria-hidden="true" />;
}

function MosqueIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v2M7 21v-6a5 5 0 0 1 10 0v6M4 21V9.5M20 21V9.5M3 21h18M4 9.5l0-1.5M20 9.5V8M10 21v-3a2 2 0 0 1 4 0v3" />
    </svg>
  );
}

function WirdCard({ id, primary }) {
  const { progressOf } = useStore();
  const p = progressOf(id);
  const w = WIRD[id];
  const Icon = w.icon;
  const position = Number(read(`hirz-dhikr-index-${id}`, 0)) || 0;
  const action = p.complete ? "تمّت اليوم" : p.done > 0 ? `أكمل من الذكر ${ar(Math.max(position + 1, 1))}` : "ابدأ الآن";

  return (
    <Link to={`/adhkar/${id}`} className={`wird-card${primary ? " is-primary" : ""}${p.complete ? " is-done" : ""}`}>
      <img className="wird-sprig" src="/art/sprig.svg" alt="" aria-hidden="true" />
      {!primary && <img className="wird-mosque" src="/art/mosque-mark.svg" alt="" aria-hidden="true" />}
      <div className="wird-text">
        <span className="wird-kicker">
          <Icon size={primary ? 20 : 17} aria-hidden="true" />
          {primary ? "وقتها الآن" : id === "morning" ? "ورد الصباح" : "ورد المساء"}
        </span>
        <h2>{w.title}</h2>
        <span className="wird-action">
          {p.complete && <Check size={16} aria-hidden="true" />}
          {action}
          {!p.complete && <ArrowLeft size={16} aria-hidden="true" />}
        </span>
      </div>
      <Ring value={p.ratio} size={primary ? 96 : 72} stroke={primary ? 5 : 3}>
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
      <section className={`home-hero is-${now}`}>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-moon" />
          <img className="hero-skyline is-day" src="/art/skyline.svg" alt="" />
          <img className="hero-skyline is-night" src="/art/skyline-night.svg" alt="" />
          <img className="hero-branch" src="/art/branch.svg" alt="" />
        </div>
        <header className="home-head">
          <p className="date-line">
            <span>{dates.weekday}</span>
            {dates.hijri && <span>{dates.hijri}</span>}
            <span>{dates.greg}</span>
          </p>
          <h1>{now === "morning" ? "صباحك ذكر وطمأنينة" : "مساؤك ذكر وطمأنينة"}</h1>
          <img className="hero-arch" src="/art/arch.svg" alt="" aria-hidden="true" />
        </header>
        <WirdCard id={now} primary />
      </section>

      <div className="home-body">
        <WirdCard id={other} />

        <div className="quick-grid">
          <Link to={lastPage ? `/quran/page/${lastPage}` : "/quran"} className="quick-card">
            <div className="quick-text">
              <h3>
                <BookOpen size={22} aria-hidden="true" />
                {lastPage ? "تابع القراءة" : "القرآن الكريم"}
              </h3>
              <p>{lastPage ? `${lastSurah ? `سورة ${lastSurah.name}، ` : ""}صفحة ${ar(lastPage)}` : "مصحف المدينة"}</p>
            </div>
            <span className="quick-go" aria-hidden="true">
              <ChevronLeft size={18} />
            </span>
          </Link>
          <Link to="/tasbeeh" className="quick-card is-tasbeeh">
            <div className="quick-text">
              <h3>
                <Compass size={22} aria-hidden="true" />
                السبحة
              </h3>
              <p>{tasbeeh?.date === new Date().toDateString() && tasbeeh.total ? `اليوم: ${ar(tasbeeh.total)}` : "عدّاد التسبيح"}</p>
            </div>
            <img className="quick-beads" src="/art/beads.svg" alt="" aria-hidden="true" />
          </Link>
        </div>

        {others.length > 0 && (
          <section className="home-section">
            <div className="section-head">
              <h2>أذكار وأدعية أخرى</h2>
              <span className="section-rule" aria-hidden="true" />
              <Link to="/adhkar" className="text-link">
                عرض الكل
                <ArrowLeft size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="chip-scroll">
              {others.map((c) => (
                <Link key={c.id} to={`/adhkar/${c.id}`} className="chip chip-card">
                  <CollectionIcon id={c.id} label={c.label} />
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

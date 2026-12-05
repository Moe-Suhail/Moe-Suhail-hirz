import React from "react";
import { Link } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import Ring from "../components/Ring.jsx";
import CollectionIcon from "../components/CollectionIcon.jsx";
import { useStore } from "../store.jsx";
import { ar, itemsLabel } from "../lib/text";

const DUA_COLLECTIONS = ["istikhara", "rain-thunder", "distress", "ease", "extra-protection"];

export default function AdhkarIndex() {
  const { collections, progressOf, remoteState } = useStore();
  const daily = collections.filter((c) => c.id === "morning" || c.id === "evening");
  const rest = collections.filter((c) => c.id !== "morning" && c.id !== "evening");

  return (
    <div className="page">
      <header className="page-head">
        <h1>الأذكار</h1>
        <p className="muted">اختر القسم، وكل ذكر يظهر لك مع عدد تكراره.</p>
      </header>

      <div className="collection-list is-daily">
        {daily.map((c) => {
          const p = progressOf(c.id);
          return (
            <Link key={c.id} to={`/adhkar/${c.id}`} className={`collection daily-card${p.complete ? " is-done" : ""}`}>
              <img className="wird-sprig" src="/art/sprig.svg" alt="" aria-hidden="true" />
              <span className="daily-icon">{c.id === "morning" ? <Sun size={22} aria-hidden="true" /> : <Moon size={22} aria-hidden="true" />}</span>
              <h2>{c.label}</h2>
              <p>{p.complete ? "تمّت اليوم" : p.done ? `${ar(p.done)} من ${ar(p.total)}` : itemsLabel(c.count)}</p>
              <Ring value={p.ratio} size={40} stroke={3} className="daily-ring" />
            </Link>
          );
        })}
      </div>

      <h2 className="list-title">بقية الأقسام</h2>
      {remoteState === "loading" && <p className="muted">جارٍ تحميل الأقسام…</p>}
      {remoteState === "error" && <p className="muted">تعذّر تحميل بقية الأقسام. تأكد من الاتصال بالإنترنت ثم أعد فتح الصفحة.</p>}
      <div className="collection-list">
        {rest.map((c) => (
          <Link key={c.id} to={`/adhkar/${c.id}`} className="collection">
            <span className="collection-icon">
              <CollectionIcon id={c.id} label={c.label} />
            </span>
            <div className="collection-text">
              <h2>{c.label}</h2>
              <p>
                {c.description} · {itemsLabel(c.count, DUA_COLLECTIONS.includes(c.id) ? "دعاء" : "ذكر")}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

import React from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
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
            <Link key={c.id} to={`/adhkar/${c.id}`} className="collection">
              <div>
                <h2>{c.label}</h2>
                <p>{itemsLabel(c.count)}</p>
              </div>
              <span className={`collection-progress${p.complete ? " is-done" : ""}`}>
                {p.complete ? <Check size={16} aria-label="مكتملة" /> : `${ar(p.done)} من ${ar(p.total)}`}
              </span>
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
            <div>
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

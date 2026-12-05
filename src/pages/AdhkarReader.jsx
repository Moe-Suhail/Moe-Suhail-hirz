import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Heart, ListOrdered, RotateCcw } from "lucide-react";
import Sheet from "../components/Sheet.jsx";
import { isCountable, useStore } from "../store.jsx";
import { buzz, read, write } from "../lib/storage";
import { ar, excerpt, timesLabel, toArabicDigits } from "../lib/text";

function DhikrBody({ item }) {
  if (item.verses) {
    return (
      <div className="dhikr-text quran-font">
        {item.opening && <p className="dhikr-opening">{item.opening}</p>}
        <p>
          {item.verses.map(([n, verse]) => (
            <React.Fragment key={n}>
              {verse}{"\u00a0"}<span className="ayah-no">﴿{toArabicDigits(n)}﴾</span>{" "}
            </React.Fragment>
          ))}
        </p>
      </div>
    );
  }
  return (
    <div className="dhikr-text dhikr-font">
      {item.opening && <p className="dhikr-opening">{item.opening}</p>}
      <p>{item.text}</p>
    </div>
  );
}

export default function AdhkarReader() {
  const { collectionId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { items, collections, counts, increment, resetItems, favorites, toggleFavorite, progressOf, remoteState } = useStore();
  const list = useMemo(() => items.filter((i) => i.collectionId === collectionId), [items, collectionId]);
  const collection = collections.find((c) => c.id === collectionId);
  const storeKey = `hirz-dhikr-index-${collectionId}`;
  const [index, setIndex] = useState(() => {
    const fromUrl = Number(params.get("n"));
    return fromUrl ? fromUrl - 1 : Number(read(storeKey, 0)) || 0;
  });
  const [listOpen, setListOpen] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [direction, setDirection] = useState("none");
  const advanceTimer = useRef(null);
  const touch = useRef(null);

  const safeIndex = Math.min(Math.max(index, 0), Math.max(list.length - 1, 0));
  const item = list[safeIndex];
  const progress = progressOf(collectionId);
  const [showDone, setShowDone] = useState(false);

  useEffect(() => {
    if (list.length) write(storeKey, safeIndex);
  }, [safeIndex, storeKey, list.length]);

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  const go = useCallback(
    (next) => {
      window.clearTimeout(advanceTimer.current);
      if (next < 0) return;
      if (next >= list.length) {
        setShowDone(true);
        return;
      }
      setDirection(next > safeIndex ? "forward" : "back");
      setIndex(next);
      window.scrollTo({ top: 0 });
    },
    [list.length, safeIndex]
  );

  const count = item ? counts[item.id] || 0 : 0;
  const target = item ? Number(item.target) || 0 : 0;
  const countable = item ? isCountable(item) : false;
  const complete = countable && count >= target;

  const tap = useCallback(() => {
    if (!item) return;
    if (!countable) {
      go(safeIndex + 1);
      return;
    }
    if (complete) {
      go(safeIndex + 1);
      return;
    }
    increment(item);
    buzz(count + 1 >= target ? 30 : 10);
    setPulse(true);
    window.setTimeout(() => setPulse(false), 160);
    if (count + 1 >= target) {
      advanceTimer.current = window.setTimeout(() => go(safeIndex + 1), 420);
    }
  }, [item, countable, complete, increment, count, target, go, safeIndex]);

  useEffect(() => {
    const onKey = (e) => {
      if (listOpen || e.target.closest?.("input, textarea")) return;
      if (e.key === " " || e.key === "Enter") {
        if (e.target.closest?.("button, a")) return;
        e.preventDefault();
        tap();
      }
      if (e.key === "ArrowLeft") go(safeIndex + 1);
      if (e.key === "ArrowRight") go(safeIndex - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tap, go, safeIndex, listOpen]);

  if (!collection && remoteState !== "loading" && !list.length) return <Navigate to="/adhkar" replace />;
  if (!item) {
    return (
      <div className="page">
        <p className="muted">جارٍ التحميل…</p>
      </div>
    );
  }

  function onTouchStart(e) {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchEnd(e) {
    const start = touch.current;
    touch.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      go(dx > 0 ? safeIndex + 1 : safeIndex - 1);
    }
  }

  function restart() {
    resetItems(list.map((i) => i.id));
    setShowDone(false);
    setDirection("back");
    setIndex(0);
  }

  const other = collectionId === "morning" ? "evening" : collectionId === "evening" ? "morning" : null;
  const fav = favorites.includes(item.id);
  const remaining = Math.max(target - count, 0);

  if (showDone) {
    return (
      <div className="dhikr-reader">
        <ReaderTop title={collection?.label || item.collectionLabel} />
        <div className="done-panel">
          <span className="done-mark">
            <Check size={34} />
          </span>
          {progress.complete || !progress.total ? (
            <>
              <h1>تقبّل الله منك</h1>
              <p>أتممت {collection?.label || "الأذكار"} كاملة.</p>
            </>
          ) : (
            <>
              <h1>وصلت إلى آخر الأذكار</h1>
              <p>
                أكملت {ar(progress.done)} من {ar(progress.total)}، وبقي {ar(progress.total - progress.done)} لم يكتمل عدّها.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const missing = list.findIndex((i) => isCountable(i) && (counts[i.id] || 0) < Number(i.target));
                  setShowDone(false);
                  setDirection("back");
                  setIndex(Math.max(missing, 0));
                }}
              >
                أكمل الناقص
              </button>
            </>
          )}
          <div className="done-actions">
            <Link to="/" className={`btn ${progress.complete ? "btn-primary" : "btn-quiet"}`}>
              العودة للرئيسية
            </Link>
            {other && (
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => {
                  setShowDone(false);
                  navigate(`/adhkar/${other}`);
                }}
              >
                {other === "morning" ? "أذكار الصباح" : "أذكار المساء"}
              </button>
            )}
            <button type="button" className="btn btn-quiet" onClick={() => setShowDone(false)}>
              مراجعة الأذكار
            </button>
          </div>
          {progress.done > 0 && (
            <button type="button" className="text-link" onClick={restart}>
              <RotateCcw size={15} /> البدء من جديد
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="dhikr-reader" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <ReaderTop title={collection?.label || item.collectionLabel}>
        <button type="button" className="icon-btn" onClick={() => setListOpen(true)} aria-label="قائمة الأذكار">
          <ListOrdered size={20} />
        </button>
      </ReaderTop>

      <div className="reader-progress" aria-hidden="true">
        <span style={{ width: `${((safeIndex + 1) / list.length) * 100}%` }} />
      </div>

      <div className="dhikr-stage">
        <div className="dhikr-position">
          <span>
            {ar(safeIndex + 1)} من {ar(list.length)}
          </span>
          {countable && <span className="dhikr-times">{timesLabel(target)}</span>}
          <button type="button" className={`icon-btn fav-btn${fav ? " is-on" : ""}`} onClick={() => toggleFavorite(item.id)} aria-pressed={fav} aria-label={fav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}>
            <Heart size={18} />
          </button>
        </div>

        <article key={item.id} className={`dhikr-card is-${direction}${complete ? " is-complete" : ""}`} onClick={(e) => !e.target.closest("button, a, details") && tap()}>
          <DhikrBody item={item} />
          {item.source && <p className="dhikr-source">{ar(item.source)}</p>}
          {item.note && (
            <details className="dhikr-virtue">
              <summary>{item.kind === "guidance" ? "شرح" : "فضل الذكر"}</summary>
              <p>{ar(item.note)}</p>
            </details>
          )}
        </article>
      </div>

      <div className="dhikr-controls">
        <button type="button" className="icon-btn nav-btn" onClick={() => go(safeIndex - 1)} disabled={safeIndex === 0} aria-label="الذكر السابق">
          <ChevronRight size={24} />
        </button>

        <button type="button" className={`counter${pulse ? " is-pulse" : ""}${complete ? " is-complete" : ""}`} onClick={tap} aria-label={countable ? (complete ? "تم، انتقل للتالي" : `اضغط للعد، باقي ${ar(remaining)}`) : "التالي"}>
          {countable ? (
            <>
              <svg className="counter-ring" viewBox="0 0 100 100" aria-hidden="true">
                <circle className="counter-track" cx="50" cy="50" r="46" />
                <circle className="counter-value" cx="50" cy="50" r="46" style={{ strokeDashoffset: 289 * (1 - count / target) }} />
              </svg>
              {complete ? (
                <span className="counter-check">
                  <Check size={20} strokeWidth={2.6} />
                </span>
              ) : (
                <span className="counter-num">{ar(remaining)}</span>
              )}
              <span className="counter-sub">{complete ? "تمّ" : target > 1 ? "المتبقي" : "اضغط للعدّ"}</span>
            </>
          ) : (
            <span className="counter-sub is-plain">التالي</span>
          )}
        </button>

        <button type="button" className="icon-btn nav-btn" onClick={() => go(safeIndex + 1)} aria-label="الذكر التالي">
          <ChevronLeft size={24} />
        </button>
      </div>

      <Sheet open={listOpen} onClose={() => setListOpen(false)} title={collection?.label || "الأذكار"} wide>
        {progress.total > 0 && (
          <p className="muted sheet-note">
            أتممت {ar(progress.done)} من {ar(progress.total)} اليوم.
          </p>
        )}
        <ol className="dhikr-index">
          {list.map((i, n) => {
            const done = isCountable(i) && (counts[i.id] || 0) >= Number(i.target);
            return (
              <li key={i.id}>
                <button
                  type="button"
                  className={`${n === safeIndex ? "is-current" : ""}${done ? " is-done" : ""}`}
                  onClick={() => {
                    setListOpen(false);
                    go(n);
                  }}
                >
                  <span className="idx-no">{done ? <Check size={14} /> : ar(n + 1)}</span>
                  <span className="idx-text">{ar(excerpt(i.verses ? i.source || i.text : i.text, 10))}</span>
                  {isCountable(i) && i.target > 1 && <span className="idx-times">×{ar(i.target)}</span>}
                </button>
              </li>
            );
          })}
        </ol>
        {progress.done > 0 && (
          <button type="button" className="text-link" onClick={() => { setListOpen(false); restart(); }}>
            <RotateCcw size={15} /> تصفير العدّ والبدء من جديد
          </button>
        )}
      </Sheet>
    </div>
  );
}

function ReaderTop({ title, children }) {
  return (
    <header className="reader-top">
      <Link to="/adhkar" className="icon-btn" aria-label="رجوع إلى الأذكار">
        <ArrowRight size={20} />
      </Link>
      <h1>{title}</h1>
      <div className="reader-top-actions">{children}</div>
    </header>
  );
}

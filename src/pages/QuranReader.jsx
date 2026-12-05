import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, List } from "lucide-react";
import MushafPage, { loadMushafPage } from "../components/MushafPage.jsx";
import QuranIndexSheet from "../components/QuranIndexSheet.jsx";
import { useStore } from "../store.jsx";
import { read, write } from "../lib/storage";
import { toArabicDigits } from "../lib/text";

const clampPage = (n) => Math.min(604, Math.max(1, Number(n) || 1));

export default function QuranReader() {
  const { page: param } = useParams();
  const page = clampPage(param);
  const navigate = useNavigate();
  const { chapters, setLastPage } = useStore();
  const [chrome, setChrome] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setChrome(false), 2200);
    return () => window.clearTimeout(t);
  }, []);
  const [indexOpen, setIndexOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [bookmarks, setBookmarks] = useState(() => read("hirz-quran-bookmarks", []));
  const track = useRef(null);
  const drag = useRef(null);

  useEffect(() => {
    setLastPage(page);
    [page + 1, page - 1, page + 2].forEach((p) => loadMushafPage(p).catch(() => {}));
  }, [page, setLastPage]);

  const goTo = useCallback((p) => navigate(`/quran/page/${clampPage(p)}`, { replace: true }), [navigate]);

  // في المصحف الصفحة التالية على اليسار: السحب نحو اليمين يقلب للأمام
  const flip = useCallback(
    (dir) => {
      const target = page + dir;
      if (target < 1 || target > 604 || animating) return;
      const width = track.current?.offsetWidth || window.innerWidth;
      setAnimating(true);
      setOffset(dir > 0 ? width : -width);
      window.setTimeout(() => {
        setAnimating(false);
        setOffset(0);
        goTo(target);
      }, 260);
    },
    [page, animating, goTo]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (indexOpen) return;
      if (e.key === "ArrowLeft") flip(1);
      if (e.key === "ArrowRight") flip(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flip, indexOpen]);

  function onPointerDown(e) {
    if (animating || e.button > 0) return;
    drag.current = { x: e.clientX, y: e.clientY, t: Date.now(), moved: false, axis: null };
  }

  function onPointerMove(e) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (d.axis === "x") {
      d.moved = true;
      const atEdge = (dx > 0 && page >= 604) || (dx < 0 && page <= 1);
      setOffset(atEdge ? dx / 4 : dx);
    }
  }

  function onPointerUp(e) {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 8 && Math.abs(e.clientY - d.y) < 8) setChrome((c) => !c);
      return;
    }
    const width = track.current?.offsetWidth || window.innerWidth;
    const fast = Math.abs(dx) / Math.max(1, Date.now() - d.t) > 0.5;
    if (Math.abs(dx) > width * 0.2 || (fast && Math.abs(dx) > 30)) {
      flip(dx > 0 ? 1 : -1);
    } else {
      setAnimating(true);
      setOffset(0);
      window.setTimeout(() => setAnimating(false), 200);
    }
  }

  const marked = bookmarks.includes(page);
  function toggleBookmark() {
    const next = marked ? bookmarks.filter((p) => p !== page) : [...bookmarks, page].sort((a, b) => a - b);
    setBookmarks(next);
    write("hirz-quran-bookmarks", next);
  }

  const surah = chapters.find((c) => page >= (c.pageStart || 0) && page <= (c.pageEnd || 0));

  return (
    <div className={`quran-reader${chrome ? " show-chrome" : ""}`}>
      <div className="reader-bar reader-bar-top" aria-hidden={!chrome}>
        <Link to="/quran" className="icon-btn" aria-label="رجوع إلى فهرس المصحف" tabIndex={chrome ? 0 : -1}>
          <ArrowRight size={20} />
        </Link>
        <div className="reader-title">
          <strong>{surah ? `سورة ${surah.name}` : "المصحف"}</strong>
          <span>صفحة {toArabicDigits(page)}</span>
        </div>
        <button type="button" className="icon-btn" onClick={toggleBookmark} aria-label={marked ? "إزالة العلامة" : "ضع علامة على هذه الصفحة"} aria-pressed={marked} tabIndex={chrome ? 0 : -1}>
          {marked ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
        </button>
        <button type="button" className="icon-btn" onClick={() => setIndexOpen(true)} aria-label="الفهرس" tabIndex={chrome ? 0 : -1}>
          <List size={20} />
        </button>
      </div>

      <div
        className="pager"
        ref={track}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = null;
          setOffset(0);
        }}
      >
        <div className={`pager-track${animating ? " is-animating" : ""}`} style={{ transform: `translate3d(${offset}px,0,0)` }}>
          {page > 1 && (
            <div className="pager-slot is-prev" key={page - 1}>
              <MushafPage page={page - 1} chapters={chapters} />
            </div>
          )}
          <div className="pager-slot is-current" key={page}>
            <MushafPage page={page} chapters={chapters} />
          </div>
          {page < 604 && (
            <div className="pager-slot is-next" key={page + 1}>
              <MushafPage page={page + 1} chapters={chapters} />
            </div>
          )}
        </div>
      </div>

      <div className="reader-bar reader-bar-bottom" aria-hidden={!chrome}>
        <button type="button" className="icon-btn" onClick={() => flip(-1)} disabled={page <= 1} aria-label="الصفحة السابقة" tabIndex={chrome ? 0 : -1}>
          <ChevronRight size={22} />
        </button>
        <span className="reader-hint">
          {surah ? `سورة ${surah.name} · ` : ""}صفحة {toArabicDigits(page)} من ٦٠٤
        </span>
        <button type="button" className="icon-btn" onClick={() => flip(1)} disabled={page >= 604} aria-label="الصفحة التالية" tabIndex={chrome ? 0 : -1}>
          <ChevronLeft size={22} />
        </button>
      </div>

      <QuranIndexSheet open={indexOpen} onClose={() => setIndexOpen(false)} onPick={(p) => goTo(p)} bookmarks={bookmarks} />
    </div>
  );
}

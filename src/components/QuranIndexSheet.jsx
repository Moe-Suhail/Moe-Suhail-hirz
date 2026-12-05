import React, { useState } from "react";
import Sheet from "./Sheet.jsx";
import SurahList from "./SurahList.jsx";
import { JUZ_START_PAGES } from "../lib/juz";
import { toArabicDigits, toWesternNumber } from "../lib/text";

export default function QuranIndexSheet({ open, onClose, onPick, bookmarks = [] }) {
  const [tab, setTab] = useState("surahs");
  const [pageInput, setPageInput] = useState("");
  const pick = (p) => {
    onPick(p);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="فهرس المصحف" wide>
      <div className="segmented tabs" role="tablist">
        {[
          ["surahs", "السور"],
          ["juz", "الأجزاء"],
          ["marks", "العلامات"]
        ].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "is-on" : ""} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      <form
        className="page-jump"
        onSubmit={(e) => {
          e.preventDefault();
          pick(Math.min(604, toWesternNumber(pageInput, 1)));
        }}
      >
        <label>
          <span>اذهب إلى صفحة</span>
          <input inputMode="numeric" value={pageInput} onChange={(e) => setPageInput(e.target.value)} placeholder="١ إلى ٦٠٤" />
        </label>
        <button type="submit" className="btn btn-quiet">
          اذهب
        </button>
      </form>

      {tab === "surahs" && <SurahList onPick={pick} />}
      {tab === "juz" && (
        <div className="juz-grid">
          {JUZ_START_PAGES.map((p, i) => (
            <button key={p} type="button" onClick={() => pick(p)}>
              <strong>{toArabicDigits(i + 1)}</strong>
              <span>صفحة {toArabicDigits(p)}</span>
            </button>
          ))}
        </div>
      )}
      {tab === "marks" &&
        (bookmarks.length ? (
          <div className="juz-grid">
            {bookmarks.map((p) => (
              <button key={p} type="button" onClick={() => pick(p)}>
                <strong>{toArabicDigits(p)}</strong>
                <span>صفحة</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="muted">لم تضع علامات بعد. اضغط على أيقونة العلامة أعلى الصفحة لحفظها.</p>
        ))}
    </Sheet>
  );
}

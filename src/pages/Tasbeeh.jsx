import React, { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { tasbeehPhrases } from "../data";
import { buzz, read, write } from "../lib/storage";
import { ar } from "../lib/text";

const TARGETS = [33, 100, 0];

function load() {
  const saved = read("hirz-tasbeeh", null);
  const today = new Date().toDateString();
  return {
    phrase: saved?.phrase || tasbeehPhrases[0],
    target: saved?.target ?? 33,
    count: saved?.date === today ? saved.count || 0 : 0,
    total: saved?.date === today ? saved.total || 0 : 0,
    date: today
  };
}

export default function Tasbeeh() {
  const [state, setState] = useState(load);
  useEffect(() => write("hirz-tasbeeh", state), [state]);

  const { phrase, target, count, total } = state;
  const lap = target ? count % target : count;
  const rounds = target ? Math.floor(count / target) : 0;
  const ratio = target ? lap / target : 0;

  function tap() {
    setState((s) => {
      const next = s.count + 1;
      buzz(s.target && next % s.target === 0 ? 40 : 8);
      return { ...s, count: next, total: s.total + 1 };
    });
  }

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === " " || e.key === "Enter") && !e.target.closest?.("button, input")) {
        e.preventDefault();
        tap();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="page tasbeeh">
      <header className="page-head">
        <h1>السبحة</h1>
        <p className="muted">اختر الذكر واضغط على الدائرة مع كل تسبيحة.</p>
      </header>

      <div className="chip-row is-center" role="radiogroup" aria-label="الذكر">
        {tasbeehPhrases.map((p) => (
          <button key={p} type="button" role="radio" aria-checked={phrase === p} className={`chip${phrase === p ? " is-on" : ""}`} onClick={() => setState((s) => ({ ...s, phrase: p, count: 0 }))}>
            {p}
          </button>
        ))}
      </div>

      <button type="button" className="bead" onClick={tap} aria-label={`${phrase}، العدد ${ar(count)}`}>
        <svg className="bead-ring" viewBox="0 0 200 200" aria-hidden="true">
          <circle className="bead-track" cx="100" cy="100" r="92" />
          {target > 0 && <circle className="bead-value" cx="100" cy="100" r="92" style={{ strokeDashoffset: 578 * (1 - ratio) }} />}
        </svg>
        <span className="bead-phrase dhikr-font">{phrase}</span>
        <span className="bead-count">{ar(target ? lap : count)}</span>
        {target > 0 && <span className="bead-target">من {ar(target)}</span>}
      </button>

      <p className="tasbeeh-stats">
        {rounds > 0 && <span>{rounds === 1 ? "أتممت دورة" : rounds === 2 ? "أتممت دورتين" : `أتممت ${ar(rounds)} دورات`}</span>}
        <span>مجموع اليوم: {ar(total)}</span>
      </p>

      <div className="tasbeeh-tools">
        <div className="segmented" role="radiogroup" aria-label="عدد الدورة">
          {TARGETS.map((t) => (
            <button key={t} type="button" role="radio" aria-checked={target === t} className={target === t ? "is-on" : ""} onClick={() => setState((s) => ({ ...s, target: t, count: 0 }))}>
              {t ? ar(t) : "مفتوح"}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-quiet" onClick={() => setState((s) => ({ ...s, count: 0 }))} disabled={!count}>
          <RotateCcw size={16} /> تصفير
        </button>
      </div>
    </div>
  );
}

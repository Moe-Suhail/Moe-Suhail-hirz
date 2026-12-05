import React from "react";

const pad = (n) => String(n).padStart(3, "0");

// إطار اسم السورة، والاسم بخط أسماء السور من مؤسسة القرآن (يُحمَّل من شبكتهم)
export default function SurahBanner({ number, name }) {
  return (
    <div className="surah-banner">
      <img src="/ornaments/surah-banner.svg" alt="" draggable="false" />
      <span className="surah-calligraphy" aria-label={`سورة ${name}`}>
        <span className="sc-word">surah</span>
        <span className="sc-name">{pad(number)}</span>
      </span>
      <span className="surah-fallback" aria-hidden="true">سورة {name}</span>
    </div>
  );
}

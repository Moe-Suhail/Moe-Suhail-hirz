import React from "react";

// إطار اسم السورة على طريقة مصحف المدينة: شريط مذهّب بطرفين مقوّسين ووسط فاتح للاسم
export default function SurahBanner({ name }) {
  return (
    <div className="surah-banner">
      <svg viewBox="0 0 1000 96" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id="sb-dots" width="22" height="22" patternUnits="userSpaceOnUse">
            <path d="M11 3l3 8-3 8-3-8z" className="sb-orn" />
          </pattern>
        </defs>
        <path className="sb-band" d="M60 4H940Q996 48 940 92H60Q4 48 60 4Z" />
        <path className="sb-line" d="M64 10H936Q984 48 936 86H64Q16 48 64 10Z" />
        <rect className="sb-pattern" x="70" y="14" width="860" height="68" fill="url(#sb-dots)" />
        <path className="sb-medallion" d="M300 14H700Q760 48 700 82H300Q240 48 300 14Z" />
        <path className="sb-line" d="M306 19H694Q748 48 694 77H306Q252 48 306 19Z" />
        <circle className="sb-orn" cx="40" cy="48" r="9" />
        <circle className="sb-orn" cx="960" cy="48" r="9" />
        <circle className="sb-band" cx="40" cy="48" r="4" />
        <circle className="sb-band" cx="960" cy="48" r="4" />
      </svg>
      <span>سورة {name}</span>
    </div>
  );
}

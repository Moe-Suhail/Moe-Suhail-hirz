import React, { useEffect, useState } from "react";
import Sheet from "./Sheet.jsx";
import { useStore } from "../store.jsx";
import { downloadMushaf, savedMushafPages } from "../services/islamicApi";
import { disableReminders, enableReminders, remindersAvailable } from "../lib/reminders";
import { ar } from "../lib/text";

const THEMES = [
  { id: "light", label: "فاتح" },
  { id: "dark", label: "داكن" },
  { id: "system", label: "حسب الجهاز" }
];

function Scale({ label, value, onChange, sample, className }) {
  const steps = [0.9, 1, 1.15, 1.3, 1.5];
  return (
    <div className="setting">
      <span className="setting-label">{label}</span>
      <div className="segmented" role="radiogroup" aria-label={label}>
        {steps.map((s, i) => (
          <button key={s} type="button" role="radio" aria-checked={value === s} className={value === s ? "is-on" : ""} onClick={() => onChange(s)}>
            <span style={{ fontSize: `${0.8 + i * 0.12}rem` }}>أ</span>
          </button>
        ))}
      </div>
      <p className={`setting-sample ${className}`} style={{ fontSize: `calc(var(--sample-base) * ${value})` }}>
        {sample}
      </p>
    </div>
  );
}

function Reminders() {
  const { settings, updateSettings } = useStore();
  const [denied, setDenied] = useState(false);
  if (!remindersAvailable()) return null;

  async function turn(on) {
    setDenied(false);
    if (on) {
      const ok = await enableReminders().catch(() => false);
      if (!ok) {
        setDenied(true);
        return;
      }
    } else {
      await disableReminders().catch(() => {});
    }
    updateSettings({ reminders: on });
  }

  return (
    <div className="setting">
      <span className="setting-label">تذكير أذكار الصباح والمساء</span>
      <div className="segmented" role="radiogroup" aria-label="تذكير أذكار الصباح والمساء">
        {[
          [true, "مفعّل"],
          [false, "متوقف"]
        ].map(([v, label]) => (
          <button key={label} type="button" role="radio" aria-checked={settings.reminders === v} className={settings.reminders === v ? "is-on" : ""} onClick={() => turn(v)}>
            {label}
          </button>
        ))}
      </div>
      <p className="setting-note">
        {denied ? "الإشعارات مغلقة لهذا التطبيق. فعّلها من إعدادات الجهاز ثم جرّب مرة ثانية." : "يصلك تنبيه بعد الفجر بعشرين دقيقة وبعد العصر بربع ساعة، حسب أوقات الصلاة في مدينتك."}
      </p>
    </div>
  );
}

// التنزيل يستمر حتى لو أُغلقت نافذة الإعدادات، ويظهر تقدّمه عند فتحها مرة ثانية.
const download = { running: null, saved: null, listeners: new Set() };

function startDownload() {
  if (!download.running) {
    download.running = downloadMushaf({
      onProgress: (n) => {
        download.saved = n;
        download.listeners.forEach((fn) => fn());
      }
    }).finally(() => {
      download.running = null;
      download.listeners.forEach((fn) => fn());
    });
  }
  return download.running;
}

function OfflineMushaf() {
  const [saved, setSaved] = useState(download.saved);
  const [busy, setBusy] = useState(Boolean(download.running));
  const [failed, setFailed] = useState(0);

  useEffect(() => {
    const sync = () => {
      setSaved(download.saved);
      setBusy(Boolean(download.running));
    };
    download.listeners.add(sync);
    if (!download.running) savedMushafPages().then((list) => setSaved((download.saved = list.length)));
    return () => download.listeners.delete(sync);
  }, []);

  function start() {
    setFailed(0);
    setBusy(true);
    startDownload().then((result) => setFailed(result.failed));
  }

  if (saved === null) return null;
  const complete = saved >= 604;
  return (
    <div className="setting">
      <span className="setting-label">المصحف بدون إنترنت</span>
      <p className="setting-note is-first">
        {complete ? "المصحف كامل محفوظ على جهازك." : `محفوظ على جهازك ${ar(saved)} من ${ar(604)} صفحة. كل صفحة تفتحها تُحفظ تلقائيًا.`}
      </p>
      {!complete && (
        <>
          {busy && (
            <div className="offline-bar" role="progressbar" aria-valuemin={0} aria-valuemax={604} aria-valuenow={saved}>
              <span style={{ width: `${(saved / 604) * 100}%` }} />
            </div>
          )}
          <button type="button" className="btn btn-quiet offline-btn" onClick={start} disabled={busy}>
            {busy ? "جارٍ التنزيل…" : "نزّل المصحف كاملًا"}
          </button>
          {failed > 0 && !busy && <p className="setting-note">تعذّر تنزيل {ar(failed)} صفحة. تأكد من الاتصال وأعد المحاولة.</p>}
        </>
      )}
    </div>
  );
}

export default function SettingsSheet({ open, onClose }) {
  const { settings, updateSettings } = useStore();
  return (
    <Sheet open={open} onClose={onClose} title="الإعدادات">
      <div className="setting">
        <span className="setting-label">المظهر</span>
        <div className="segmented" role="radiogroup" aria-label="المظهر">
          {THEMES.map((t) => (
            <button key={t.id} type="button" role="radio" aria-checked={settings.theme === t.id} className={settings.theme === t.id ? "is-on" : ""} onClick={() => updateSettings({ theme: t.id })}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <Scale
        label="حجم خط الأذكار"
        value={settings.textScale}
        onChange={(v) => updateSettings({ textScale: v })}
        sample="سُبْحَانَ اللَّهِ وَبِحَمْدِهِ"
        className="dhikr-font"
      />
      <Reminders />
      {open && <OfflineMushaf />}
      <p className="settings-foot">
        <a href="https://hirz.moadil.com/privacy" target="_blank" rel="noopener">سياسة الخصوصية</a>
      </p>
    </Sheet>
  );
}

import React from "react";
import Sheet from "./Sheet.jsx";
import { useStore } from "../store.jsx";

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
      <p className="settings-foot">
        <a href="https://hirz.moadil.com/privacy" target="_blank" rel="noopener">سياسة الخصوصية</a>
      </p>
    </Sheet>
  );
}

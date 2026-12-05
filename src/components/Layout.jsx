import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { BookOpen, Heart, House, Search, Settings2, Sun } from "lucide-react";
import TasbeehIcon from "./TasbeehIcon.jsx";
import Logo from "./Logo.jsx";
import SearchSheet from "./SearchSheet.jsx";
import SettingsSheet from "./SettingsSheet.jsx";

export const NAV = [
  { to: "/", label: "الرئيسية", icon: House, end: true },
  { to: "/adhkar", label: "الأذكار", icon: Sun },
  { to: "/quran", label: "القرآن", icon: BookOpen },
  { to: "/tasbeeh", label: "السبحة", icon: TasbeehIcon },
  { to: "/favorites", label: "المفضلة", icon: Heart }
];

export default function Layout({ children }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { pathname } = useLocation();
  const focusMode = /^\/adhkar\/.+/.test(pathname) || /^\/quran\/page\//.test(pathname);

  return (
    <div className={`shell${focusMode ? " is-focus" : ""}`}>
      <a className="skip-link" href="#main">تخطَّ إلى المحتوى</a>
      {!focusMode && (
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand" aria-label="حرز، الصفحة الرئيسية">
            <Logo size={38} />
            <span className="brand-name">حِرز</span>
          </Link>
          <nav className="topnav" aria-label="الأقسام">
            {NAV.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="topbar-actions">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="بحث">
              <Search size={20} />
            </button>
            <button type="button" className="icon-btn" onClick={() => setSettingsOpen(true)} aria-label="الإعدادات">
              <Settings2 size={20} />
            </button>
          </div>
        </div>
      </header>
      )}

      <main id="main" className="main">{children}</main>

      {!focusMode && (
        <footer className="site-footer">
          <p>© محمد عادل حسن طه</p>
        </footer>
      )}

      {!focusMode && (
      <nav className="tabbar" aria-label="التنقل">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon size={21} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      )}

      <SearchSheet open={searchOpen} onClose={() => setSearchOpen(false)} />
      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

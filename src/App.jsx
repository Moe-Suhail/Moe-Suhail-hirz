import React, { useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import AdhkarIndex from "./pages/AdhkarIndex.jsx";
import AdhkarReader from "./pages/AdhkarReader.jsx";
import QuranIndex from "./pages/QuranIndex.jsx";
import QuranReader from "./pages/QuranReader.jsx";
import Tasbeeh from "./pages/Tasbeeh.jsx";
import Favorites from "./pages/Favorites.jsx";
import { StoreProvider, useStore } from "./store.jsx";
import { onReminderOpened, scheduleReminders } from "./lib/reminders";
import { refreshGeo } from "./lib/prayer";

const TITLES = [
  [/^\/$/, "حِرز | أذكار الصباح والمساء والقرآن الكريم"],
  [/^\/adhkar\/morning/, "أذكار الصباح | حِرز"],
  [/^\/adhkar\/evening/, "أذكار المساء | حِرز"],
  [/^\/adhkar/, "الأذكار والأدعية | حِرز"],
  [/^\/quran/, "القرآن الكريم | حِرز"],
  [/^\/tasbeeh/, "السبحة | حِرز"],
  [/^\/favorites/, "المفضلة | حِرز"]
];

function RouteEffects() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const match = TITLES.find(([re]) => re.test(pathname));
    if (match) document.title = match[1];
    if (!/^\/quran\/page\//.test(pathname)) window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    const handler = CapacitorApp.addListener("backButton", () => {
      if (document.body.classList.contains("has-sheet")) {
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      } else if (window.location.pathname === "/") {
        CapacitorApp.exitApp();
      } else {
        navigate(-1);
      }
    });
    return () => {
      handler.then((h) => h.remove());
    };
  }, [navigate]);

  // روابط hirz://open/... تفتح الصفحة المطلوبة، مثل hirz://open/adhkar/morning
  const { settings, updateSettings } = useStore();
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    const handler = CapacitorApp.addListener("appUrlOpen", ({ url }) => {
      const m = /^hirz:\/\/open(\/[^?#]*)?(?:\?([^#]*))?/.exec(url || "");
      if (!m) return;
      const theme = new URLSearchParams(m[2] || "").get("theme");
      if (theme === "light" || theme === "dark") updateSettings({ theme });
      navigate(m[1] || "/");
    });
    const stopReminder = onReminderOpened((path) => navigate(path));
    return () => {
      handler.then((h) => h.remove());
      stopReminder();
    };
  }, [navigate, updateSettings]);

  // مواعيد التذكير تتبع أوقات الصلاة، فنحدّثها كل مرة يُفتح التطبيق.
  useEffect(() => {
    if (!settings.reminders) return;
    refreshGeo().then(() => scheduleReminders()).catch(() => {});
  }, [settings.reminders]);

  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <RouteEffects />
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/adhkar" element={<AdhkarIndex />} />
          <Route path="/adhkar/:collectionId" element={<AdhkarReader />} />
          <Route path="/quran" element={<QuranIndex />} />
          <Route path="/quran/page/:page" element={<QuranReader />} />
          <Route path="/tasbeeh" element={<Tasbeeh />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/azkar-sabah" element={<Navigate to="/adhkar/morning" replace />} />
          <Route path="/azkar-masaa" element={<Navigate to="/adhkar/evening" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </StoreProvider>
  );
}

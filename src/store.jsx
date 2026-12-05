import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { surahMeta } from "./data";
import { dhikrCollections, eveningItems, fetchAllDhikr, fetchQuranChapters, morningItems } from "./services/islamicApi";
import { read, write } from "./lib/storage";
import { todayKey } from "./lib/text";

const StoreContext = createContext(null);

const localCollections = dhikrCollections
  .filter((c) => c.id === "morning" || c.id === "evening")
  .map((c) => ({ ...c, count: c.id === "morning" ? morningItems.length : eveningItems.length }));

const fallbackChapters = surahMeta.map((s) => ({
  id: `surah-${s.number}`,
  ...s,
  pageStart: s.pageStart || 1,
  pageEnd: s.pageEnd || 1
}));

function readCounts() {
  const saved = read("hirz-counts-daily", null);
  return saved?.date === todayKey() && saved.counts ? saved.counts : {};
}

function readSettings() {
  const saved = read("hirz-settings", null);
  const legacyTheme = localStorage.getItem("hirz-theme");
  return {
    theme: saved?.theme || (legacyTheme === "dark" || legacyTheme === "light" ? legacyTheme : "system"),
    textScale: saved?.textScale || 1,
    quranScale: saved?.quranScale || 1
  };
}

export function isCountable(item) {
  const target = Number(item?.target);
  return Number.isFinite(target) && target > 0 && item?.kind !== "guidance" && item?.kind !== "dua";
}

export function StoreProvider({ children }) {
  const [collections, setCollections] = useState(localCollections);
  const [items, setItems] = useState([...morningItems, ...eveningItems]);
  const [remoteState, setRemoteState] = useState("loading");
  const [chapters, setChapters] = useState(fallbackChapters);
  const [counts, setCounts] = useState(readCounts);
  const [countsDay, setCountsDay] = useState(todayKey);
  const [favorites, setFavorites] = useState(() => read("hirz-favorites", []));
  const [settings, setSettings] = useState(readSettings);
  const [lastPage, setLastPageState] = useState(() => Number(read("hirz-quran-page", 0)) || 0);

  useEffect(() => {
    let alive = true;
    fetchAllDhikr()
      .then(({ categories, items: all }) => {
        if (!alive) return;
        setCollections(categories.filter((c) => c.count > 0));
        setItems(all);
        setRemoteState("ready");
      })
      .catch(() => alive && setRemoteState("error"));
    fetchQuranChapters()
      .then((list) => alive && list.length && setChapters(list))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // يبدأ العد من جديد مع بداية كل يوم
  useEffect(() => {
    function checkDay() {
      if (todayKey() !== countsDay) {
        setCounts({});
        setCountsDay(todayKey());
      }
    }
    document.addEventListener("visibilitychange", checkDay);
    const timer = window.setInterval(checkDay, 60000);
    return () => {
      document.removeEventListener("visibilitychange", checkDay);
      window.clearInterval(timer);
    };
  }, [countsDay]);

  useEffect(() => {
    write("hirz-counts-daily", { date: countsDay, counts });
  }, [counts, countsDay]);

  useEffect(() => {
    write("hirz-settings", settings);
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = settings.theme === "dark" || (settings.theme === "system" && media.matches);
      root.dataset.theme = dark ? "dark" : "light";
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0f1614" : "#f5f1e8");
    };
    apply();
    root.style.setProperty("--text-scale", settings.textScale);
    root.style.setProperty("--quran-scale", settings.quranScale);
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [settings]);

  const increment = useCallback((item) => {
    if (!isCountable(item)) return 0;
    let next = 0;
    setCounts((current) => {
      next = Math.min((current[item.id] || 0) + 1, Number(item.target));
      return { ...current, [item.id]: next };
    });
    return next;
  }, []);

  const resetItems = useCallback((ids) => {
    setCounts((current) => {
      const copy = { ...current };
      ids.forEach((id) => delete copy[id]);
      return copy;
    });
  }, []);

  const toggleFavorite = useCallback((id) => {
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
      write("hirz-favorites", next);
      return next;
    });
  }, []);

  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), []);

  const setLastPage = useCallback((page) => {
    setLastPageState(page);
    write("hirz-quran-page", page);
  }, []);

  const progressOf = useCallback(
    (collectionId) => {
      const list = items.filter((i) => i.collectionId === collectionId && isCountable(i));
      const done = list.filter((i) => (counts[i.id] || 0) >= Number(i.target)).length;
      return { done, total: list.length, ratio: list.length ? done / list.length : 0, complete: list.length > 0 && done === list.length };
    },
    [counts, items]
  );

  const value = useMemo(
    () => ({
      collections,
      items,
      remoteState,
      chapters,
      counts,
      favorites,
      settings,
      lastPage,
      increment,
      resetItems,
      toggleFavorite,
      updateSettings,
      setLastPage,
      progressOf
    }),
    [collections, items, remoteState, chapters, counts, favorites, settings, lastPage, increment, resetItems, toggleFavorite, updateSettings, setLastPage, progressOf]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}

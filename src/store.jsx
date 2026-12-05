import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { surahMeta } from "./data";
import { dhikrCollections, eveningItems, fetchAllDhikr, fetchQuranChapters, morningItems } from "./services/islamicApi";
import { read, write } from "./lib/storage";
import { todayKey } from "./lib/text";

const Bars = registerPlugin("Bars");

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
  // الافتراضي هو الوضع النهاري. من اختار الداكن بنفسه يبقى عليه، و"حسب الجهاز" يبقى لمن اختاره بعد هذا التغيير.
  const chosen = saved?.themeV === 2 ? saved.theme : saved?.theme === "dark" || legacyTheme === "dark" ? "dark" : "light";
  return {
    theme: chosen || "light",
    themeV: 2,
    textScale: saved?.textScale || 1,
    quranScale: saved?.quranScale || 1,
    reminders: saved?.reminders === true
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
  // نسخة من نص كل ذكر أو سورة محفوظة، حتى تبقى المفضلة ظاهرة لو تغيّرت البيانات أو تعذّر الاتصال.
  const [savedFavorites, setSavedFavorites] = useState(() => read("hirz-favorites-saved", {}));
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
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#1c2623" : "#f4f0e8");
      if (Capacitor.getPlatform() === "android") Bars.set({ dark }).catch(() => {});
      if (Capacitor.getPlatform() === "ios") StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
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

  const snapshotOf = useCallback(
    (id) => {
      const item = items.find((i) => i.id === id);
      if (item) {
        return {
          kind: "dhikr",
          text: item.verses ? item.source : item.text,
          collectionId: item.collectionId,
          collectionLabel: item.collectionLabel,
          order: item.order || 1
        };
      }
      const surah = chapters.find((c) => c.id === id);
      if (surah) {
        return { kind: "surah", name: surah.name, revelation: surah.revelation, versesCount: surah.versesCount, pageStart: surah.pageStart };
      }
      return null;
    },
    [items, chapters]
  );

  const toggleFavorite = useCallback(
    (id) => {
      setFavorites((current) => {
        const removing = current.includes(id);
        const next = removing ? current.filter((x) => x !== id) : [...current, id];
        write("hirz-favorites", next);
        setSavedFavorites((saved) => {
          const copy = { ...saved };
          if (removing) delete copy[id];
          else {
            const snap = snapshotOf(id);
            if (snap) copy[id] = snap;
          }
          write("hirz-favorites-saved", copy);
          return copy;
        });
        return next;
      });
    },
    [snapshotOf]
  );

  // المفضلة القديمة التي ليس لها نسخة محفوظة نكمّلها عند توفر البيانات.
  useEffect(() => {
    const missing = favorites.filter((id) => !savedFavorites[id]);
    if (!missing.length) return;
    const added = {};
    missing.forEach((id) => {
      const snap = snapshotOf(id);
      if (snap) added[id] = snap;
    });
    if (!Object.keys(added).length) return;
    setSavedFavorites((saved) => {
      const copy = { ...saved, ...added };
      write("hirz-favorites-saved", copy);
      return copy;
    });
  }, [favorites, savedFavorites, snapshotOf]);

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
      savedFavorites,
      settings,
      lastPage,
      increment,
      resetItems,
      toggleFavorite,
      updateSettings,
      setLastPage,
      progressOf
    }),
    [collections, items, remoteState, chapters, counts, favorites, savedFavorites, settings, lastPage, increment, resetItems, toggleFavorite, updateSettings, setLastPage, progressOf]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}

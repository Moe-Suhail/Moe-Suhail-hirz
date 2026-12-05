import { CapacitorHttp } from "@capacitor/core";

// يُضمَّن فقط في بناء اللقطات (VITE_HIRZ_SHOTS=1) الذي يشغّله مسار iOS على المحاكي.
// يمرّ على الشاشات واحدة واحدة، ولما تجهز كل شاشة يطلب من خادم صغير على جهاز البناء
// أن يلتقطها، وينتظر حتى ينتهي قبل أن ينتقل للتالية.
const STEPS = [
  ["/", "01-home", 4],
  ["/adhkar/morning", "02-morning-adhkar", 6],
  ["/quran/page/1", "03-mushaf-fatiha", 14],
  ["/quran/page/2", "04-mushaf-baqarah", 12],
  ["/quran/page/300", "05-mushaf-page", 12],
  ["/tasbeeh", "06-tasbeeh", 4, () => {
    const bead = document.querySelector(".bead");
    for (let i = 0; i < 21; i += 1) bead?.click();
  }],
  ["/adhkar", "07-adhkar", 5],
  ["/quran", "08-quran-index", 5],
  ["theme", "dark"],
  ["/", "09-dark-home", 6],
  ["/quran/page/50", "10-dark-mushaf", 14],
  ["/adhkar/evening", "11-dark-evening", 6],
  ["theme", "light"],
  ["/", "99-done", 2]
];
const KEY = "hirz-shots-step";
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

function shot(name) {
  return CapacitorHttp.get({ url: `http://127.0.0.1:8765/shot?name=${name}` }).catch((e) => console.log(`shot ${name} failed: ${e?.message}`));
}

// كل شاشة تُفتح بتحميل جديد للصفحة، فلا تؤثر شاشة على التي بعدها.
async function run() {
  let i = Number(sessionStorage.getItem(KEY) || 0);
  if (i === 0) await wait(6);
  for (; i < STEPS.length; i += 1) {
    const [path, name, secs, before] = STEPS[i];
    if (path === "theme") {
      const s = JSON.parse(localStorage.getItem("hirz-settings") || "{}");
      localStorage.setItem("hirz-settings", JSON.stringify({ ...s, theme: name, themeV: 2 }));
      continue;
    }
    if (location.pathname !== path || sessionStorage.getItem(KEY) !== String(i)) {
      sessionStorage.setItem(KEY, String(i));
      location.replace(path);
      return;
    }
    await wait(2);
    before?.();
    await wait(secs);
    await shot(name);
    sessionStorage.setItem(KEY, String(i + 1));
  }
}

run();

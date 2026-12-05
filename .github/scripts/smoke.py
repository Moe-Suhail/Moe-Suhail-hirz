# Drives the app's WebView over DevTools: visits each screen and takes a screenshot.
import json, subprocess, sys, time, urllib.request
import websocket

shots = sys.argv[1]
pages = json.load(urllib.request.urlopen("http://127.0.0.1:9222/json"))
page = next(p for p in pages if p.get("type") == "page")
ws = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=30, suppress_origin=True)
seq = 0


def js(expr):
    global seq
    seq += 1
    ws.send(json.dumps({"id": seq, "method": "Runtime.evaluate",
                        "params": {"expression": expr, "awaitPromise": True, "returnByValue": True}}))
    while True:
        msg = json.loads(ws.recv())
        if msg.get("id") == seq:
            return msg.get("result", {}).get("result", {}).get("value")


def shot(name):
    with open(f"{shots}/{name}.png", "wb") as f:
        f.write(subprocess.check_output(["adb", "exec-out", "screencap", "-p"]))


def go(path, name, wait=8):
    js(f"history.pushState(null, '', '{path}'); dispatchEvent(new PopStateEvent('popstate')); window.scrollTo(0, 0)")
    time.sleep(wait)
    shot(name)
    print(name, js("location.pathname"), "|", js("document.body.innerText.slice(0, 80).replace(/\\n/g, ' ')"))


shot("01-home")
print("geo:", js("localStorage.getItem('hirz-geo')"))
go("/quran", "02-quran")
go("/quran/page/1", "03-page-1", 15)
print("fonts:", js("[...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).join(', ')"))
go("/quran/page/2", "04-page-2", 15)
go("/quran/page/300", "05-page-300", 15)
go("/adhkar", "06-adhkar")
go("/adhkar/morning", "07-morning")
go("/adhkar/before-sleep", "08-sleep", 10)
go("/tasbeeh", "09-tasbeeh")
go("/favorites", "10-favorites")
go("/", "11-home-again")
js("window.scrollTo(0, 900)"); time.sleep(2); shot("12-home-scrolled")
# Dark theme, chosen in the app's settings.
js("localStorage.setItem('hirz-settings', JSON.stringify({...JSON.parse(localStorage.getItem('hirz-settings') || '{}'), theme: 'dark', themeV: 2})); location.reload()")
time.sleep(10)
ws.close()
pages = json.load(urllib.request.urlopen("http://127.0.0.1:9222/json"))
page = next(p for p in pages if p.get("type") == "page")
ws = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=30, suppress_origin=True)
shot("13-dark")
go("/quran/page/50", "13b-dark-mushaf", 12)
go("/quran/page/1", "13c-dark-fatiha", 12)
js("localStorage.setItem('hirz-settings', JSON.stringify({...JSON.parse(localStorage.getItem('hirz-settings') || '{}'), theme: 'light'})); location.reload()")
time.sleep(10)
ws.close()
pages = json.load(urllib.request.urlopen("http://127.0.0.1:9222/json"))
page = next(p for p in pages if p.get("type") == "page")
ws = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=30, suppress_origin=True)

# Swipe through mushaf pages and measure dropped frames.
go("/quran/page/40", "17-swipe-start", 10)
js("window.__frames = []; (function tick(t){ window.__frames.push(t); if (window.__frames.length < 600) requestAnimationFrame(tick); })(performance.now())")
for _ in range(6):
    subprocess.run(["adb", "shell", "input", "swipe", "250", "1200", "900", "1200", "180"]); time.sleep(0.9)
stats = js("(() => { const f = window.__frames; const d = f.slice(1).map((t, i) => t - f[i]); d.sort((a, b) => a - b);"
           " return { frames: d.length, median: d[Math.floor(d.length / 2)].toFixed(1), p95: d[Math.floor(d.length * 0.95)].toFixed(1),"
           " worst: d[d.length - 1].toFixed(1), over50: d.filter(x => x > 50).length }; })()")
print("swipe frames:", stats, "now at", js("location.pathname"))
shot("18-swipe-end")

# Search: the keyboard must stay open while typing.
go("/", "14-before-search", 4)
js("document.querySelector('button[aria-label=\"بحث\"]').click()")
time.sleep(2)
r = js("(() => { const i = document.querySelector('input[type=search], .sheet input'); if (!i) return null;"
       " const b = i.getBoundingClientRect(); return [ (b.left + b.width / 2) * devicePixelRatio,"
       " (b.top + b.height / 2) * devicePixelRatio ]; })()")
print("search input at", r)
if r:
    subprocess.run(["adb", "shell", "input", "tap", str(int(r[0])), str(int(r[1]))]); time.sleep(2)
    subprocess.run(["adb", "shell", "input", "text", "rahma"]); time.sleep(3)
    shot("15-search-typing")
    print("keyboard:", subprocess.run(["adb", "shell", "dumpsys input_method | grep -m1 mInputShown"],
                                      capture_output=True, text=True).stdout.strip())

subprocess.run(["adb", "shell", "input", "keyevent", "KEYCODE_BACK"]); time.sleep(2)
js("document.querySelector('button[aria-label=\"الإعدادات\"]').click()")
time.sleep(2)
shot("16-settings")

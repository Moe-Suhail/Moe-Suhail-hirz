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
subprocess.run(["adb", "shell", "cmd", "uimode", "night", "yes"]); time.sleep(6); shot("13-dark")
subprocess.run(["adb", "shell", "cmd", "uimode", "night", "no"]); time.sleep(3)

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

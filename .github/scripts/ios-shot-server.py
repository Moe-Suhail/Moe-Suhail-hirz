# Takes a simulator screenshot each time the screenshot build asks for one (see src/shots.js).
import subprocess, sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

DEV, OUT = sys.argv[1], sys.argv[2]


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        q = parse_qs(urlparse(self.path).query)
        name = "".join(c for c in q.get("name", [""])[0] if c.isalnum() or c == "-")
        if name == "99-done":
            open(f"{OUT}/.done", "w").close()
        elif name:
            subprocess.run(["xcrun", "simctl", "io", DEV, "screenshot", f"{OUT}/{name}.png"], check=False)
            print("shot", name, flush=True)
        self.send_response(200)
        self.send_header("content-type", "text/plain")
        self.end_headers()
        self.wfile.write(b"ok")


HTTPServer(("127.0.0.1", 8765), Handler).serve_forever()

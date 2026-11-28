"""
Local test server for the Chirp AR project.

Run from the chirp-ar folder:
    python tools/dev-server.py
then open http://localhost:8123/ in a desktop browser.

(Phones need HTTPS for the camera, so test on phones using the live
GitHub Pages address instead.)

It also accepts POST /__save?path=<relative path> so the compile tool
(tools/compile.html?auto=...) can write a .mind file straight into the
project. Saving only works inside this project folder and only for .mind files.
"""
import http.server
import os
import sys
import urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8123


class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"  # keep-alive; some local proxies truncate HTTP/1.0 responses
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".json": "application/json",
        ".mp4": "video/mp4",
        ".webm": "video/webm",
        ".mov": "video/quicktime",
        ".mind": "application/octet-stream",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        if not getattr(self, "_range_left", None):
            self.send_header("Accept-Ranges", "bytes")
        super().end_headers()

    def send_head(self):
        # Minimal HTTP Range support so videos seek/stream like on GitHub Pages.
        rng = self.headers.get("Range")
        path = self.translate_path(self.path)
        if not rng or not os.path.isfile(path):
            return super().send_head()
        try:
            start_s, end_s = rng.replace("bytes=", "").split("-")
            size = os.path.getsize(path)
            start = int(start_s) if start_s else 0
            end = min(int(end_s) if end_s else size - 1, size - 1)
        except ValueError:
            return super().send_head()
        f = open(path, "rb")
        f.seek(start)
        self._range_left = end - start + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(self._range_left))
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        return f

    def copyfile(self, source, outputfile):
        left = getattr(self, "_range_left", None)
        try:
            if left is None:
                return super().copyfile(source, outputfile)
            while left > 0:
                chunk = source.read(min(65536, left))
                if not chunk:
                    break
                outputfile.write(chunk)
                left -= len(chunk)
        except (ConnectionResetError, BrokenPipeError, ConnectionAbortedError):
            pass  # browser stopped reading (normal for video)
        finally:
            self._range_left = None

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path != "/__save":
            self.send_error(404)
            return
        rel = urllib.parse.parse_qs(parsed.query).get("path", [""])[0]
        target = os.path.abspath(os.path.join(ROOT, rel))
        if not target.startswith(ROOT + os.sep) or not target.endswith(".mind"):
            self.send_error(403, "Only .mind files inside the project")
            return
        length = int(self.headers.get("Content-Length", 0))
        data = self.rfile.read(length)
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, "wb") as f:
            f.write(data)
        body = f"saved {len(data)} bytes to {rel}".encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    print(f"Serving {ROOT} at http://localhost:{PORT}/")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()

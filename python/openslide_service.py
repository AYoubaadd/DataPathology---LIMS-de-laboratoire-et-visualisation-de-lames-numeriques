import argparse
import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from PIL import Image

Image.MAX_IMAGE_PIXELS = None


# =========================
# LOAD OPENSLIDE (FIXED)
# =========================
def load_openslide():
    import os

    try:
        import openslide_bin
        dll_path = os.path.dirname(openslide_bin.__file__)
    except:
        dll_path = None

    if os.name == "nt" and dll_path:
        os.add_dll_directory(dll_path)

    import openslide
    from openslide.deepzoom import DeepZoomGenerator

    return openslide, DeepZoomGenerator


# Load
result = load_openslide()
if len(result) == 3:
    OPENSLIDE, DeepZoomGenerator, OPENSLIDE_IMPORT_ERROR = result
else:
    OPENSLIDE, DeepZoomGenerator = result
    OPENSLIDE_IMPORT_ERROR = None


# =========================
# HELPERS
# =========================
def json_response(handler, status, payload):
    data = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json")
    handler.send_header("Content-Length", str(len(data)))
    handler.end_headers()
    handler.wfile.write(data)


def text_response(handler, status, body, content_type="text/plain"):
    data = body if isinstance(body, bytes) else body.encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", content_type)
    handler.send_header("Content-Length", str(len(data)))
    handler.end_headers()
    handler.wfile.write(data)


def open_slide(filepath):
    if OPENSLIDE is None:
        raise RuntimeError(OPENSLIDE_IMPORT_ERROR or "OpenSlide not available")
    return OPENSLIDE.OpenSlide(filepath)


# =========================
# SERVER
# =========================
class OpenSlideHandler(BaseHTTPRequestHandler):

    def log_message(self, *args):
        return

    def do_GET(self):
        parsed = urlparse(self.path)

        # =========================
        # HEALTH CHECK
        # =========================
        if parsed.path == "/health":
            json_response(self, 200 if OPENSLIDE else 503, {
                "ok": OPENSLIDE is not None,
                "platform": sys.platform,
                "python": sys.version.split()[0],
                "openslide_loaded": OPENSLIDE is not None,
                "error": OPENSLIDE_IMPORT_ERROR
            })
            return

        # =========================
        # TILE ENDPOINT
        # =========================
        if parsed.path == "/tile":
            if OPENSLIDE is None:
                json_response(self, 503, {"error": OPENSLIDE_IMPORT_ERROR})
                return

            q = parse_qs(parsed.query)
            filepath = q.get("filepath", [None])[0]

            if not filepath:
                json_response(self, 400, {"error": "filepath required"})
                return

            level = int(q.get("level", ["0"])[0])
            col = int(q.get("col", ["0"])[0])
            row = int(q.get("row", ["0"])[0])

            try:
                slide = open_slide(filepath)

                generator = DeepZoomGenerator(
                    slide,
                    tile_size=256,
                    overlap=1,
                    limit_bounds=False
                )

                img = generator.get_tile(level, (col, row))

                buf = BytesIO()
                img.save(buf, format="JPEG", quality=85)

                text_response(self, 200, buf.getvalue(), "image/jpeg")

                slide.close()

            except Exception as e:
                json_response(self, 500, {"error": str(e)})

            return

        json_response(self, 404, {"error": "not found"})


# =========================
# MAIN
# =========================
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()

    print("====================================")
    print("🚀 OpenSlide Python Service")
    print(f"📍 http://{args.host}:{args.port}")
    print("====================================")

    if OPENSLIDE is None:
        print("❌ OpenSlide failed to load:")
        print(OPENSLIDE_IMPORT_ERROR)
    else:
        print("✅ OpenSlide loaded successfully")

    server = ThreadingHTTPServer((args.host, args.port), OpenSlideHandler)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
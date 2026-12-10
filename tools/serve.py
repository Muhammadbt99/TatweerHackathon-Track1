# Serve one folder on localhost with a longer connection queue
# (plain http.server drops some of the browser's parallel requests on Windows).
# Usage: python serve.py <folder> <port>
import functools, http.server, sys

folder, port = sys.argv[1], int(sys.argv[2])

class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 64

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=folder)
with Server(("127.0.0.1", port), handler) as httpd:
    print(f"serving {folder} on http://localhost:{port}/", flush=True)
    httpd.serve_forever()

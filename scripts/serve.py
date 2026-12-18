#!/usr/bin/env python3
"""Loopback-only preview with lossless gzip and conditional browser caching."""
import argparse
import functools
import gzip
import hashlib
import io
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COMPRESS = {'.js', '.css', '.html', '.json', '.svg', '.hdr', '.bin', '.glb', '.ttf'}

@functools.lru_cache(maxsize=128)
def representation(path, mtime, size, compressed):
    data = Path(path).read_bytes()
    if compressed:
        packed = gzip.compress(data, compresslevel=6, mtime=0)
        if len(packed) < len(data):
            data = packed
        else:
            compressed = False
    return data, compressed, '"' + hashlib.sha256(data).hexdigest() + '"'

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        path = Path(self.translate_path(self.path))
        if path.is_dir():
            if not self.path.split('?', 1)[0].endswith('/'):
                return super().send_head()
            path = path / 'index.html'
        if not path.is_file():
            return super().send_head()
        stat = path.stat()
        # Already compressed JPG/audio/gzip data stays byte-for-byte unchanged.
        accepted = dict((part.strip().split(';', 1)[0], part.strip()) for part in self.headers.get('Accept-Encoding', '').split(','))
        gzip_allowed = 'gzip' in accepted and not any(p.strip() in ('q=0', 'q=0.0') for p in accepted['gzip'].split(';')[1:])
        compressed = gzip_allowed and path.suffix in COMPRESS and stat.st_size < 16 * 1024 * 1024
        data, compressed, etag = representation(str(path), stat.st_mtime_ns, stat.st_size, compressed)
        unchanged = etag in self.headers.get('If-None-Match', '').split(', ')
        self.send_response(304 if unchanged else 200)
        self.send_header('ETag', etag)
        self.send_header('Vary', 'Accept-Encoding')
        # Mutable project URLs revalidate cheaply; changed files cannot stay stale.
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('Last-Modified', self.date_time_string(stat.st_mtime))
        if compressed:
            self.send_header('Content-Encoding', 'gzip')
        if not unchanged:
            self.send_header('Content-Type', self.guess_type(str(path)))
            self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        return None if unchanged else io.BytesIO(data)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=8098)
    args = parser.parse_args()
    server = ThreadingHTTPServer(('127.0.0.1', args.port), Handler)
    print(f'Coffee One: http://127.0.0.1:{args.port}/showcase/', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

if __name__ == '__main__':
    main()

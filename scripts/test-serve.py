import gzip
import http.client
import importlib.util
import tempfile
import threading
import unittest
from pathlib import Path
from http.server import ThreadingHTTPServer

spec = importlib.util.spec_from_file_location('serve', Path(__file__).with_name('serve.py'))
serve = importlib.util.module_from_spec(spec)
spec.loader.exec_module(serve)

class ServerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        serve.ROOT = Path(cls.temp.name)
        cls.original = b'const coffee = "same geometry, same pixels";\n' * 1000
        (serve.ROOT / 'model.js').write_bytes(cls.original)
        (serve.ROOT / 'packed.bin.gz').write_bytes(gzip.compress(cls.original))
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), serve.Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown();cls.server.server_close();cls.thread.join();cls.temp.cleanup()

    def request(self, path='/model.js', headers=None):
        c = http.client.HTTPConnection(*self.server.server_address)
        c.request('GET', path, headers=headers or {})
        r = c.getresponse();result = r.status, dict(r.getheaders()), r.read();c.close()
        return result

    def test_lossless_and_cache_validation(self):
        status, h, body = self.request(headers={'Accept-Encoding':'gzip'})
        self.assertEqual(status, 200);self.assertEqual(gzip.decompress(body), self.original)
        self.assertLess(len(body), len(self.original));self.assertEqual(h['Vary'], 'Accept-Encoding')
        status, _, body = self.request(headers={'Accept-Encoding':'gzip','If-None-Match':h['ETag']})
        self.assertEqual(status, 304);self.assertEqual(body,b'')

    def test_changed_file_is_not_stale(self):
        path = serve.ROOT / 'change.js';path.write_bytes(b'old')
        _, h, _ = self.request('/change.js');path.write_bytes(b'new version')
        status, _, body = self.request('/change.js', {'If-None-Match':h['ETag']})
        self.assertEqual(status,200);self.assertEqual(body,b'new version')

    def test_identity_and_explicit_gzip_optout(self):
        for accept in ('identity','gzip;q=0'):
            status,h,body = self.request(headers={'Accept-Encoding':accept})
            self.assertEqual(status,200);self.assertNotIn('Content-Encoding',h);self.assertEqual(body,self.original)

    def test_no_double_compression_of_gzip_assets(self):
        _,h,body = self.request('/packed.bin.gz', {'Accept-Encoding':'gzip'})
        self.assertNotIn('Content-Encoding',h);self.assertEqual(gzip.decompress(body), self.original)

if __name__ == '__main__':
    unittest.main()

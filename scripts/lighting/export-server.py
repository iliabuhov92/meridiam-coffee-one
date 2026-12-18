"""Local-only, fixed-destination receiver for the scene review exporter."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'review/detail-blocks/scene-16'
OUT.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
 def do_POST(self):
  paths={'/__scene':'source.glb','/__camera':'camera.json'}
  if self.path not in paths or self.headers.get('Origin')!='http://127.0.0.1:8103':self.send_error(403);return
  length=int(self.headers.get('Content-Length','0'))
  if not 0<length<128*1024*1024:self.send_error(413);return
  body=self.rfile.read(length)
  if len(body)!=length:self.send_error(400);return
  target=OUT/paths[self.path];tmp=target.with_suffix(target.suffix+'.partial');tmp.write_bytes(body);os.replace(tmp,target)
  self.send_response(200);self.send_header('Content-Type','text/plain');self.end_headers();self.wfile.write(b'saved')
ThreadingHTTPServer(('127.0.0.1',8103),Handler).serve_forever()

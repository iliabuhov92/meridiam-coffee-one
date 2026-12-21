"""Build delivery assets. Requires Pillow. Original files stay intact."""
from pathlib import Path
import gzip
from PIL import Image

root=Path('assets')
out=root/'fast45'
out.mkdir(exist_ok=True)
def pack(name,data):
    (out/name).write_bytes(gzip.compress(data,compresslevel=9,mtime=0))
for name in ['carafe.bin','pachira.glb']:
    pack(name+'.gz',(root/'models'/name).read_bytes())
garden=Image.open(root/'environment/window-garden-final.jpg')
garden.thumbnail((1024,1024),Image.Resampling.LANCZOS)
garden.save(out/'garden.webp',quality=85,method=6)
for family in ['rock','wood-detail']:
    for part in ['diffuse','normal','roughness']:
        name=family+'-'+part
        im=Image.open(root/'materials'/(name+'.jpg'))
        im.thumbnail((1024,1024) if part=='diffuse' else (768,768),Image.Resampling.LANCZOS)
        im.save(out/(name+'.webp'),quality=89 if part=='diffuse' else 84,method=6)

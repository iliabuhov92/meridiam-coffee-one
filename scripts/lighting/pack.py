"""Deduplicate the bake's triangle vertices and compress the browser payload."""
import json,array,struct,gzip
from pathlib import Path
root=Path(__file__).resolve().parents[2]
p=root/'review/physical/bake'
meta=json.loads((p/'contact-geometry.json').read_text())
raw=(p/'contact-geometry.bin').read_bytes();out=bytearray();manifest={}
for name,attrs in meta.items():
 arrays={k:array.array('f',raw[o:o+n*4]) for k,(o,n) in attrs.items() if k!='index'}
 count=len(arrays['position'])//3;vertices=[];indices=[];lookup={}
 source_indices=array.array('I',raw[attrs['index'][0]:attrs['index'][0]+attrs['index'][1]*4]) if 'index' in attrs else range(count)
 for i in source_indices:
  vals=tuple(round(v,6) for k,n in [('position',3),('normal',3),('uv',2),('uv1',2)] for v in arrays[k][i*n:(i+1)*n])
  key=struct.pack('<10f',*vals)
  if key not in lookup:lookup[key]=len(vertices);vertices.append(vals)
  indices.append(lookup[key])
 desc={}
 for k,start,n in [('position',0,3),('normal',3,3),('uv',6,2),('uv1',8,2)]:
  vals=array.array('f',(v for row in vertices for v in row[start:start+n]));desc[k]=[len(out),len(vals)];out.extend(vals.tobytes())
 vals=array.array('I',indices);desc['index']=[len(out),len(vals)];out.extend(vals.tobytes());manifest[name]=desc
(p/'contact-geometry.bin').write_bytes(out)
(p/'contact-geometry.bin.gz').write_bytes(gzip.compress(out,compresslevel=9))
(p/'contact-geometry.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Packed bytes:',len(out),'Compressed:',(p/'contact-geometry.bin.gz').stat().st_size)

# Only static kitchen geometry needs the second UV set at runtime.
small=bytearray();kitchen={}
for name,attrs in manifest.items():
 if not 368<=int(name.split('_')[-1])<=401:continue
 kitchen[name]={}
 for key,(offset,length) in attrs.items():
  kitchen[name][key]=[len(small),length];small.extend(out[offset:offset+length*4])
assets=root/'assets/lighting'
(assets/'kitchen-geometry.bin.gz').write_bytes(gzip.compress(small,9))
(assets/'kitchen-geometry.json').write_text(json.dumps(kitchen,separators=(',',':')))

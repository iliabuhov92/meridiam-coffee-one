"""Build a local, self-contained static release; no upload or deployment."""
from pathlib import Path
import re, json, zipfile, hashlib
root=Path(__file__).resolve().parents[1]
output=root/'dist';output.mkdir(exist_ok=True)
files={Path('index.html'),Path('manual.html'),Path('style.css'),Path('sw.js'),Path('.nojekyll'),Path('scripts/serve.py'),Path('Запустить Coffee One.command')}
files.update(p.relative_to(root) for p in (root/'showcase').iterdir() if p.is_file() and p.suffix in ['.html','.js','.css','.txt'])
queue=[Path('src/app.js')]
while queue:
 file=queue.pop()
 if file in files:continue
 if not (root/file).is_file():raise RuntimeError('Missing module: '+str(file))
 files.add(file)
 for name in re.findall(r'''(?:import|export)\s+(?:[^;]*?\sfrom\s*)?['"]([^'"]+)['"]''',(root/file).read_text()):
  name=name.split('?')[0]
  if name=='three':target=Path('vendor/three.module.js')
  elif name.startswith('.'):target=(root/file.parent/name).resolve().relative_to(root)
  else:raise RuntimeError('Unresolved import: '+name)
  queue.append(target)
for directory in ['assets']:
 files.update(p.relative_to(root) for p in (root/directory).rglob('*') if p.is_file() and p.name!='.DS_Store')
files.update(p.relative_to(root) for p in (root/'vendor').glob('LICENSE*'))
for name in ['docs/VISUAL_ASSETS.md','docs/LOSSLESS_41.md','README.md','RUN_LOCAL.txt']:
 if (root/name).is_file():files.add(Path(name))
# Check every literal asset path; dynamic filenames are included with their entire asset folders.
missing=[]
for file in files:
 if file.suffix not in ['.js','.css','.html']:continue
 for name in re.findall(r'''['"]((?:\./|\.\./)?assets/[^'"+\n]+)['"]''',(root/file).read_text()):
  target=name.split('?')[0]
  if target.endswith(('/', '-')):continue
  target=target[target.index('assets/'):]
  if not (root/target).exists():missing.append(str(file)+': '+target)
if missing:raise RuntimeError('\n'.join(missing))
manifest={str(f):{'bytes':(root/f).stat().st_size,'sha256':hashlib.sha256((root/f).read_bytes()).hexdigest()} for f in sorted(files)}
archive=output/'coffee-one-lossless-41.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
 for file in sorted(files):z.write(root/file,str(file))
 z.writestr('manifest.json',json.dumps(manifest,ensure_ascii=False,indent=2))
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None
 assert not any(name.startswith(('review/','tests/')) or 'gsap' in name.lower() for name in z.namelist())
(output/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
print(json.dumps({'archive':str(archive),'files':len(files),'bytes':archive.stat().st_size,'missing_resources':missing},ensure_ascii=False))

"""Lossless WOFF2 packaging; no subsetting or glyph changes."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.ttLib.woff2 import WOFF2FlavorData
import json
report=[]
for name in ['meridiam-light','onest-400','onest-600']:
 source=Path('assets/fonts')/(name+'.ttf');target=source.with_suffix('.woff2')
 font=TTFont(source,recalcTimestamp=False,recalcBBoxes=False)
 font.flavor='woff2';font.flavorData=WOFF2FlavorData(transformedTables=set());font.save(target)
 original=TTFont(source);restored=TTFont(target)
 for table in original.keys():
  if table in ['GlyphOrder','head']:continue
  assert original.getTableData(table)==restored.getTableData(table),(name,table)
 for attr in ['unitsPerEm','xMin','yMin','xMax','yMax','indexToLocFormat']:
  assert getattr(original['head'],attr)==getattr(restored['head'],attr)
 report.append({'font':name,'sourceBytes':source.stat().st_size,'woff2Bytes':target.stat().st_size,'glyphAndMetricsTablesIdentical':True})
Path('assets/optimized/font-report.json').write_text(json.dumps(report,indent=2)+'\n');print(report)

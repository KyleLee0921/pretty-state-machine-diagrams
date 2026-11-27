"""Bundle the dependency-free browser app for offline use (Python standard library)."""
from pathlib import Path
from functools import lru_cache
import argparse, base64, re
ROOT=Path(__file__).resolve().parents[1]
@lru_cache(None)
def uri(path):
    path=Path(path)
    source=path.read_text(encoding='utf-8')
    source=re.sub(r"from\s+['\"](\./[^'\"]+)['\"]",lambda m:'from "'+uri((path.parent/m[1]).resolve())+'"',source)
    return 'data:text/javascript;base64,'+base64.b64encode(source.encode('utf-8')).decode('ascii')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('output',nargs='?',default='standalone.html')
args=parser.parse_args()
html=(ROOT/'index.html').read_text(encoding='utf-8').replace('<link rel="stylesheet" href="styles.css">','<style>'+(ROOT/'styles.css').read_text(encoding='utf-8')+'</style>').replace('src="src/main.mjs"','src="'+uri(ROOT/'src/main.mjs')+'"')
Path(args.output).write_text(html,encoding='utf-8')
print('Wrote',args.output)

import csv
import io
import json
import re
from pathlib import Path
from urllib.request import urlopen

root = Path(__file__).resolve().parents[1]
sources = json.loads((root / 'website/data/rate-sources.json').read_text())
folder = root / 'data/rate-reports'
folder.mkdir(exist_ok=True)
for cycle, source in sources.items():
    sheet = re.search(r'/d/([^/]+)', source).group(1)
    gid = re.search(r'gid=(\d+)', source).group(1)
    url = f'https://docs.google.com/spreadsheets/d/{sheet}/export?format=csv&gid={gid}'
    try:
        with urlopen(url, timeout=30) as response:
            raw = response.read().decode('utf-8-sig')
        rows = list(csv.reader(io.StringIO(raw)))
        if not rows or raw.lstrip().startswith('<'):
            raise ValueError('Not a CSV report')
        (folder / f'{cycle}.csv').write_text(raw, encoding='utf-8')
        print(cycle, len(rows), 'rows downloaded for review')
    except Exception as error:
        print(cycle, error)

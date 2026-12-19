import csv
import json
import math
from pathlib import Path

root = Path(__file__).resolve().parents[1]
site = root / 'website/data'
sources = json.loads((site / 'rate-sources.json').read_text())
majors = {row['major'] for row in json.loads((site / 'coda.json').read_text())}
records = []
seen = set()
with (root / 'data/verified_rates.csv').open(encoding='utf-8-sig', newline='') as file:
    for row in csv.DictReader(file):
        major, cycle = row['major'].strip(), row['cycle'].strip()
        rate = float(row['rate'].strip().rstrip('%'))
        if major not in majors or cycle not in sources or not math.isfinite(rate) or not 0 <= rate <= 100 or (major, cycle) in seen:
            raise ValueError(f'Invalid or duplicate rate: {row}')
        seen.add((major, cycle))
        records.append(dict(major=major, cycle=cycle, rate=rate, source=sources[cycle]))
(site / 'first-choice-rates.json').write_text(json.dumps(records, indent=2) + '\n')
print(len(records), 'verified rates imported')

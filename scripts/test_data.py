import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
rows = json.loads((root / 'website/data/coda.json').read_text())
assert rows == json.loads((root / 'data/coda_validated.json').read_text())
assert len(rows) == len({(r['major'], r['cycle'], r['term']) for r in rows}) == 320
for row in rows:
    for field in ('coda_gpa', 'cumulative_gpa'):
        low, high = row[field + '_low'], row[field + '_high']
        assert (low is None and high is None) or (low is not None and high is not None and 0 <= low <= high <= 4.333), row
print('320 unique historical records and GPA ranges validated')

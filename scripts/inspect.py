
from pathlib import Path
from openpyxl import load_workbook
import json

folder = Path("data/raw")
files = sorted(folder.glob("*.xlsx"))

report = []
total_sheets = 0

for file in files:
    workbook = load_workbook(
        file,
        read_only=True,
        data_only=True
    )

    sheets = []

    for sheet in workbook:
        rows = []

        for row in sheet.values:
            values = []

            for cell in row:
                if cell is not None:
                    values.append(str(cell))

            if values:
                rows.append(values)

        sheets.append({
            "name": sheet.title,
            "rows": sheet.max_row,
            "columns": sheet.max_column,
            "data": rows
        })

        total_sheets += 1

    report.append({
        "file": file.name,
        "sheet_count": len(sheets),
        "sheets": sheets
    })

    workbook.close()
    print("Inspected:", file.name)

with open("data/inspection.json", "w", encoding="utf-8") as file:
    json.dump(report, file, indent=4)

print("\nInspection results")
print("Workbooks:", len(files))
print("Worksheets:", total_sheets)
print("Saved to data/inspection.json")
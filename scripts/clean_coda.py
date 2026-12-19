
import json
import csv

with open("data/inspection.json", encoding="utf-8") as file:
    workbooks = json.load(file)

name_fixes = {
    "Material Science and Engineering": "Materials Science and Engineering",
    "Materials Science & Engineering": "Materials Science and Engineering",
    "Paper Science Engineering": "Paper Science and Engineering",
    "Paper Science Engineerng": "Paper Science and Engineering"
}

def number(value):
    try:
        return float(value)
    except (ValueError, TypeError):
        return None

def gpa_range(value):
    parts = value.split("-")

    if len(parts) == 2:
        return number(parts[0]), number(parts[1])

    return None, None

records = []

for workbook in workbooks:
    sheets = workbook["sheets"]

    if len(sheets) != 4:
        continue

    year = None

    for sheet in sheets:
        if sheet["name"].startswith("December"):
            year = int(sheet["name"].split()[-1])

    if year is None:
        continue

    cycle = f"{year}-{year + 1}"

    for sheet in sheets:
        rows = sheet["data"]

        if not rows:
            continue

        major = rows[0][0].strip()
        major = name_fixes.get(major, major)

        term = sheet["name"]

        if "combined" in term.lower():
            term = "Combined"
        else:
            term = term.split()[0]

        record = {
            "major": major,
            "cycle": cycle,
            "term": term,
            "efy_applicants": None,
            "total_applicants": None,
            "efy_enrolled": None,
            "total_enrolled": None,
            "coda_gpa_low": None,
            "coda_gpa_high": None,
            "cumulative_gpa_low": None,
            "cumulative_gpa_high": None,
            "average_coda_gpa": None,
            "average_cumulative_gpa": None,
            "source": workbook["file"],
            "worksheet": sheet["name"]
        }

        for row in rows:
            label = row[0].strip().lower()

            if label == "1st choice applied" and len(row) == 5:
                record["efy_applicants"] = number(row[1])
                record["total_applicants"] = number(row[4])

            elif label in ["n", "taken", "new enrollment"] and len(row) == 5:
                if number(row[1]) is not None:
                    record["efy_enrolled"] = number(row[1])
                    record["total_enrolled"] = number(row[4])

            elif "middle 50%" in label and "coda gp" in label:
                if len(row) == 4:
                    low, high = gpa_range(row[1])
                    record["coda_gpa_low"] = low
                    record["coda_gpa_high"] = high

            elif "middle 50%" in label and "cum gpa" in label:
                if len(row) == 4:
                    low, high = gpa_range(row[1])
                    record["cumulative_gpa_low"] = low
                    record["cumulative_gpa_high"] = high

            elif label == "average coda gpa" and len(row) == 4:
                record["average_coda_gpa"] = number(row[1])

            elif label == "average cum gpa" and len(row) == 4:
                record["average_cumulative_gpa"] = number(row[1])

        records.append(record)

records.sort(key=lambda row: (row["major"], row["cycle"]))

with open("data/coda.json", "w", encoding="utf-8") as file:
    json.dump(records, file, indent=4)

with open("data/coda.csv", "w", newline="", encoding="utf-8") as file:
    writer = csv.DictWriter(file, fieldnames=records[0].keys())
    writer.writeheader()
    writer.writerows(records)

majors = set()

for record in records:
    majors.add(record["major"])

print("\nCleaning results")
print("Records:", len(records))
print("Majors:", len(majors))
print("Saved data/coda.json")
print("Saved data/coda.csv")
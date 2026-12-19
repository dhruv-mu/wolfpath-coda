
import json
import csv

with open("data/coda.json", encoding="utf-8") as file:
    records = json.load(file)

issues = []
seen = set()
valid_records = []

for row in records:
    key = (row["major"], row["cycle"], row["term"])

    if key in seen:
        issues.append(f"Duplicate: {key}")
        continue

    seen.add(key)

    for gpa in ["coda_gpa", "cumulative_gpa"]:
        low = row[gpa + "_low"]
        high = row[gpa + "_high"]

        if low is not None and high is not None:
            if not 0 <= low <= high <= 4.3334:
                issues.append(f"Invalid GPA: {key}, {gpa}, {low}-{high}")

                row[gpa + "_low"] = None
                row[gpa + "_high"] = None

    valid_records.append(row)

for row in valid_records:
    if row["term"] != "Combined":
        continue

    terms = []

    for other in valid_records:
        if other["major"] == row["major"] and other["cycle"] == row["cycle"]:
            if other["term"] != "Combined":
                terms.append(other)

    for field in ["efy_applicants", "total_applicants",
                  "efy_enrolled", "total_enrolled"]:

        values = [term[field] for term in terms]

        if len(values) == 3 and None not in values:
            if row[field] is not None and sum(values) != row[field]:
                issues.append(
                    f"Count mismatch: {row['major']}, "
                    f"{row['cycle']}, {field}"
                )

with open("data/coda_validated.json", "w", encoding="utf-8") as file:
    json.dump(valid_records, file, indent=4)

with open("data/coda_validated.csv", "w", newline="", encoding="utf-8") as file:
    writer = csv.DictWriter(file, fieldnames=valid_records[0].keys())
    writer.writeheader()
    writer.writerows(valid_records)

with open("data/validation.json", "w", encoding="utf-8") as file:
    json.dump(issues, file, indent=4)

for issue in issues:
    print(issue)

print("\nValidation results")
print("Records:", len(valid_records))
print("Issues:", len(issues))
print("Saved validated dataset")
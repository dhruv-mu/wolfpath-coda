
import requests
from bs4 import BeautifulSoup
from pathlib import Path
import json
import time
from openpyxl import load_workbook

url = "https://engr.ncsu.edu/academics/undergraduate/coda/facts-and-statistics/"

folder = Path("data/raw")
folder.mkdir(parents=True, exist_ok=True)

page = requests.get(url, timeout=30)
page.raise_for_status()
soup = BeautifulSoup(page.text, "html.parser")

spreadsheets = {}

for link in soup.find_all("a", href=True):
    href = link["href"]

    if "docs.google.com/spreadsheets/d/" in href:
        sheet_id = href.split("/d/")[1].split("/")[0].split("?")[0]

        if sheet_id not in spreadsheets:
            spreadsheets[sheet_id] = []

        spreadsheets[sheet_id].append({
            "label": link.get_text(strip=True),
            "url": href
        })

print("Workbooks found:", len(spreadsheets))

results = []
successful = 0

for sheet_id in spreadsheets:
    download_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/export?format=xlsx"
    file = folder / f"{sheet_id}.xlsx"

    record = {
        "id": sheet_id,
        "links": spreadsheets[sheet_id],
        "file": file.name
    }

    try:
        if not file.exists():
            response = requests.get(download_url, timeout=60)
            response.raise_for_status()
            file.write_bytes(response.content)
            time.sleep(1)

        workbook = load_workbook(file, read_only=True)

        record["worksheets"] = workbook.sheetnames
        record["status"] = "success"

        workbook.close()
        successful += 1

        print(successful, "-", file.name)

    except Exception as error:
        record["status"] = "failed"
        record["error"] = str(error)

        print("Failed:", sheet_id)

    results.append(record)

with open("data/manifest.json", "w", encoding="utf-8") as file:
    json.dump(results, file, indent=4)

print("\nResults")
print("Total:", len(spreadsheets))
print("Successful:", successful)
print("Failed:", len(spreadsheets) - successful)
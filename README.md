# WolfPath CODA

Independent NC State engineering first-year planning tool. The current version contains 320 historical records for 16 programs from 2021–2026, a CODA GPA calculator, projected grades, a target GPA planner, local browser storage, historical range charts and major comparisons.

## Run locally

From `website`, run `npm ci` and `npm run dev`. On Windows PowerShell use `npm.cmd` if script execution is blocked. Vercel root directory: `website`, framework: Next.js.

## Data and limitations

Official policy: https://engr.ncsu.edu/academics/undergraduate/coda/

Official statistics: https://engr.ncsu.edu/academics/undergraduate/coda/facts-and-statistics/

Historical range coverage counts years where an entered GPA meets or exceeds the published lower quartile of enrolled EFY students. It is not a probability of admission. The available data does not contain individual rejected and accepted applicant records. Counts may include students admitted through other preferences. Supported AP and transfer grade conversions were checked against the three 2022 charts linked by the official CODA page on December 19, 2026. The current policy permits combined four-credit PY 205 beginning Spring 2026; the older physics chart uses split lecture/lab, so confirm how AP and transfer credit applies to the current format. The planner holds effective completed grades constant; linked AP conversions may change when future grades change. No account or server-side grade storage is used.

Recent per-major first-choice rates are currently unavailable because the source spreadsheets could not be retrieved in the build environment. `python scripts/download_rates.py` downloads the five source CSV reports for review. After checking their headings and values, enter annual EFY first-choice percentages in `data/verified_rates.csv` (major, cycle, rate in percent units, not fractions) and run `python scripts/import_rates.py`. The importer checks names, duplicates and range, but does not independently verify transcription. The site never substitutes enrolled/applicants as a rate. No invented rates are included.

## Checks

From repository root: `python scripts/test_data.py`, `node scripts/test_planning.cjs` (after npm ci in website), then `cd website` and `npm run build`. The data and formula tests passed in the editing environment using its global TypeScript compiler. Full Next.js build and browser testing were not possible there because package installation was unavailable. Existing validation flags are retained in the data.

## Release

Run `powershell -ExecutionPolicy Bypass -File release.ps1` from the repository root to install locked dependencies, run checks, and build. The script does not commit or deploy. The 2022–2023 college-wide first-or-second-choice figures are separately displayed and sourced; they are not per-major rates.

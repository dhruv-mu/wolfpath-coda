
"use client";

import { useState } from "react";
import HistoryChart from "./charts";
import { classify } from "./planning";
import rates from "../data/first-choice-rates.json";
import Calculator from "./calculator";
import data from "../data/coda.json";
import rateSources from "../data/rate-sources.json";

const majors = [...new Set(data.map(row => row.major))].sort();
const cycles = [...new Set(data.map(row => row.cycle))].sort();

type Row = typeof data[number];
const firstChoice = rates as { major: string; cycle: string; rate: number; source: string }[];

function rateFor(major: string, cycle: string) {
  const row = firstChoice.find(r => r.major === major && r.cycle === cycle);
  return row ? <a href={row.source}>{row.rate.toFixed(1)}%</a> : <a href={rateSources[cycle as keyof typeof rateSources]}>Unavailable — official report</a>;
}

function range(low: number | null, high: number | null) {
  if (low === null || high === null) {
    return "N/A";
  }

  return low.toFixed(2) + " - " + high.toFixed(2);
}

function compare(
  value: string,
  low: number | null,
  high: number | null
) {
  if (
    value === "" ||
    !Number.isFinite(Number(value)) ||
    Number(value) < 0 ||
    Number(value) > 4.333 ||
    low === null ||
    high === null
  ) {
    return "N/A";
  }

  return classify(Number(value), low, high);
}

export default function Home() {
  const [major, setMajor] = useState("Electrical Engineering");
  const [other, setOther] = useState("Computer Engineering");
  const [gpa, setGpa] = useState("");
  const [cumulative, setCumulative] = useState("");
  const [term, setTerm] = useState("Combined");
  const [cycle, setCycle] = useState("All years");
  const [showResults, setShowResults] = useState(false);
  const [compareMajor, setCompareMajor] = useState(false);

  const validGpa =
    gpa !== "" &&
    Number.isFinite(Number(gpa)) &&
    Number(gpa) >= 0 &&
    Number(gpa) <= 4.333;

  function getHistory(name: string, period: string) {
    return data.filter(row =>
      row.major === name &&
      row.term === period &&
      (cycle === "All years" || row.cycle === cycle)
    );
  }

  function updateGpa(value: string) {
    setGpa(value);
    setShowResults(false);
  }

  function summary(rows: Row[]) {
    let below = 0;
    let within = 0;
    let above = 0;

    for (const row of rows) {
      const result = compare(
        gpa,
        row.coda_gpa_low,
        row.coda_gpa_high
      );

      if (result === "Below range") below++;
      if (result === "Within range") within++;
      if (result === "Above range") above++;
    }

    const total = below + within + above;

    return (
      <div>
        <p>Available years: {total}</p>
        <p>Below historical range: {below}/{total || "N/A"}</p>
        <p>Within historical range: {within}/{total || "N/A"}</p>
        <p>Above historical range: {above}/{total || "N/A"}</p>
        <p>Historical range coverage: {total ? ((within + above) / total * 100).toFixed(0) + "% of available years at or above the lower quartile" : "Unavailable"}. This is not an admission probability.</p>
      </div>
    );
  }

  function historyTable(rows: Row[], annual: boolean) {
    return (
      <table border={1} cellPadding={6}>
        <thead>
          <tr>
            <th>Year</th>
            <th>First Choice Applicants</th>
            <th>Enrolled</th>

            {annual && (
              <>
                <th>First-choice success</th>
                <th>CODA GPA Range</th>
                <th>CODA Comparison</th>
                <th>Cumulative GPA Range</th>
                <th>Cumulative Comparison</th>
              </>
            )}

            <th>Source</th>
          </tr>
        </thead>

        <tbody>
          {rows.map(row => (
            <tr key={row.major + row.cycle + row.term}>
              <td>{row.cycle}</td>
              <td>{row.efy_applicants ?? "N/A"}</td>
              <td>{row.efy_enrolled ?? "N/A"}</td>

              {annual && (
                <>
                  <td>{rateFor(row.major, row.cycle)}</td>
                  <td>
                    {range(row.coda_gpa_low, row.coda_gpa_high)}
                  </td>

                  <td>
                    {compare(
                      gpa,
                      row.coda_gpa_low,
                      row.coda_gpa_high
                    )}
                  </td>

                  <td>
                    {range(
                      row.cumulative_gpa_low,
                      row.cumulative_gpa_high
                    )}
                  </td>

                  <td>
                    {compare(
                      cumulative,
                      row.cumulative_gpa_low,
                      row.cumulative_gpa_high
                    )}
                  </td>
                </>
              )}

              <td>
                <a href={
                  "https://docs.google.com/spreadsheets/d/" +
                  row.source.replace(".xlsx", "") +
                  "/edit"
                }>
                  {row.worksheet}
                </a>

                {"flags" in row &&
                  Array.isArray(row.flags) &&
                  row.flags.length > 0 && (
                    <p>{row.flags.join("; ")}</p>
                  )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  const history = getHistory(major, "Combined");
  const otherHistory = getHistory(other, "Combined");

  return (
    <main>
      <h1>WolfPath CODA</h1>

      <p>Unofficial NC State Engineering CODA Planner</p>

      <nav>
        <a href="#calculator">GPA Calculator</a>
        {" | "}
        <a href="#history">Historical Comparison</a>
        {" | "}
        <a href="#programs">All Majors</a>
        {" | "}
        <a href="#method">Methodology</a>
      </nav>

      <hr />

      <div id="calculator">
        <Calculator setGpa={updateGpa} />
      </div>

      <hr />

      <section id="history">
        <h2>Historical Competitiveness</h2>

        <label>Select your major: </label>

        <select
          aria-label="Major"
          value={major}
          onChange={e => {
            setMajor(e.target.value);
            setShowResults(false);
          }}
        >
          {majors.map(name => (
            <option key={name}>{name}</option>
          ))}
        </select>

        <br /><br />

        <label>CODA GPA: </label>

        <input
          type="number"
          aria-label="CODA GPA"
          min="0"
          max="4.333"
          step="0.001"
          value={gpa}
          onChange={e => updateGpa(e.target.value)}
        />

        <br /><br />

        <label>Cumulative GPA (optional): </label>

        <input
          type="number"
          aria-label="Cumulative GPA"
          min="0"
          max="4.333"
          step="0.001"
          value={cumulative}
          onChange={e => {
            setCumulative(e.target.value);
            setShowResults(false);
          }}
        />

        <br /><br />

        <label>Historical cycle: </label>

        <select aria-label="Historical cycle" value={cycle}
          onChange={e => setCycle(e.target.value)}>
          <option>All years</option>

          {cycles.map(year => (
            <option key={year}>{year}</option>
          ))}
        </select>

        <br /><br />

        <button
          disabled={!validGpa}
          onClick={() => setShowResults(true)}
        >
          Calculate
        </button>

        {showResults && (
          <section>
            <h2>Results</h2>

            <p>Major: {major}</p>
            <p>Your CODA GPA: {gpa}</p>

            {Number(gpa) < 2 && (
              <p>Below the minimum CODA GPA requirement.</p>
            )}

            {summary(history)}

                        <HistoryChart rows={history} gpa={gpa} />
            {historyTable(history, true)}

            <h3>Seasonal Statistics</h3>

            <label>Application period: </label>

            <select aria-label="Application period" value={term}
              onChange={e => setTerm(e.target.value)}>
              <option>Combined</option>
              <option>December</option>
              <option>May</option>
              <option>August</option>
            </select>

            <br /><br />

            {historyTable(getHistory(major, term), false)}

            <p>
              Applicant counts represent first-choice applicants.
              Enrollment counts can include other preferences.
            </p>

            <label>
              <input
                type="checkbox"
                checked={compareMajor}
                onChange={e => setCompareMajor(e.target.checked)}
              />
              Compare another major
            </label>

            {compareMajor && (
              <section>
                <h3>Compare Majors</h3>

                <select aria-label="Comparison major" value={other}
                  onChange={e => setOther(e.target.value)}>
                  {majors.map(name => (
                    <option key={name}>{name}</option>
                  ))}
                </select>

                <h3>{other}</h3>

                {summary(otherHistory)}
                <HistoryChart rows={otherHistory} gpa={gpa} />
                {historyTable(otherHistory, true)}
              </section>
            )}
          </section>
        )}
      </section>

      <hr />

      <section id="programs">
        <h2>All Engineering Majors</h2>
        <p>2025-2026 CODA Statistics</p>

        <table border={1} cellPadding={6}>
          <thead>
            <tr>
              <th>Major</th>
              <th>First-choice success</th>
              <th>First Choice Applicants</th>
              <th>Enrolled</th>
              <th>CODA GPA Range</th>
            </tr>
          </thead>

          <tbody>
            {data.filter(row =>
              row.cycle === "2025-2026" &&
              row.term === "Combined"
            ).map(row => (
              <tr key={row.major}>
                <td>{row.major}</td>
                <td>{rateFor(row.major, row.cycle)}</td>
                <td>{row.efy_applicants ?? "N/A"}</td>
                <td>{row.efy_enrolled ?? "N/A"}</td>
                <td>
                  {range(row.coda_gpa_low, row.coda_gpa_high)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <hr />

      <section>
        <h2>Official First Choice Reports</h2>
        <p>In the 2022–2023 cycle, NC State reported that 92.7% of EFY applications received a first or second choice overall (December 89.2%, May 95.5%, August 85.6%). The overall figure includes repeat applications. This is a college-wide measure, not a per-major first-choice rate.</p>
        <p><a href={rateSources["2022-2023"]}>Source: 2022–2023 official EFY report</a></p>
        <p>Rates are displayed only when imported and checked against these reports. Where a rate is not available here, follow the report link. Missing rates do not mean zero.</p>

        {Object.entries(rateSources).sort().map(([year, url]) => (
          <p key={year}>
            <a href={url}>{year} CODA Report</a>
          </p>
        ))}
      </section>

      <hr />

      <section id="method">
        <h2>Methodology</h2>

        <p>
          Data was collected from NC State's published CODA
          statistics covering the 2021-2026 academic cycles.
        </p>

        <p>
          GPA ranges represent the middle 50% of enrolled
          Engineering First-Year students.
        </p>

        <p>
          Historical GPA comparisons are not individual
          admission probabilities.
        </p>

        <p>
          Enrollment divided by first-choice applicants
          is not an acceptance rate.
        </p>

        <p>
          Missing and invalid GPA values are excluded.
          Some original source reports contain inconsistencies.
        </p>

        <p>
          Credit conversions follow the published charts, are estimates, and should be confirmed
          with an academic advisor.
        </p>

        <p>
          Grades and checklist entries are saved locally in your browser, not sent to a WolfPath account. Historical data is not live.
          WolfPath CODA is an independent student project and is not affiliated with NC State University.
        </p>

        <a href="https://engr.ncsu.edu/academics/undergraduate/coda/facts-and-statistics/">
          Official NC State CODA Statistics
        </a>
      </section>
    </main>
  );
}
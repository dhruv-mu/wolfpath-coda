
"use client";

import { useEffect, useState } from "react";
import { requiredAverage } from "./planning";
import { points, higher, convertAP, convertTransfer } from "./conversions";

export default function Calculator({
  setGpa
}: {
  setGpa: (value: string) => void
}) {
  const [combined, setCombined] = useState(true);
  const [grades, setGrades] = useState<Record<string, string>>({});
  const [retakes, setRetakes] = useState<Record<string, string>>({});
  const [projected, setProjected] = useState<Record<string, boolean>>({});

  const [exam, setExam] = useState("Calculus BC");
  const [score, setScore] = useState("3");
  const [mathAP, setMathAP] = useState("");
  const [path, setPath] = useState("MA 242");
  const [calc3, setCalc3] = useState("");

  const [transfer, setTransfer] = useState("MAT 271");
  const [transferGrade, setTransferGrade] = useState("A");

  const [message, setMessage] = useState("");
  const [checks, setChecks] = useState<Record<string, boolean>>({});

  const [target, setTarget] = useState("3.5");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("wolfpath-grades") || "null");
      if (saved) {
        setGrades(saved.grades || {});
        setRetakes(saved.retakes || {});
        setProjected(saved.projected || {});
        setChecks(saved.checks || {});
        setCombined(saved.combined !== false);
        setMathAP(saved.mathAP || "");
        setPath(saved.path || "MA 242");
        setCalc3(saved.calc3 || "");
        setTarget(saved.target || "3.5");
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("wolfpath-grades", JSON.stringify({ grades, retakes, projected, checks, combined, mathAP, path, calc3, target }));
    } catch {}
  }, [loaded, grades, retakes, projected, checks, combined, mathAP, path, calc3, target]);

  const courses = [
    { name: "MA 141", credits: 4 },
    { name: "MA 241", credits: 4 },
    { name: "CH 101", credits: 3 },
    { name: "CH 102", credits: 1 },
    { name: "PY 205", credits: combined ? 4 : 3 }
  ];

  if (!combined) {
    courses.push({ name: "PY 206", credits: 1 });
  }

  const effective = { ...grades };

  for (const course of courses) {
    const name = course.name;

    if (retakes[name]) {
      effective[name] = grades[name]
        ? higher(grades[name], retakes[name])
        : retakes[name];
    }
  }

  if (mathAP) {
    const [examName, examScore] = mathAP.split("|");

    const converted = convertAP(
      examName,
      Number(examScore),
      effective["MA 241"],
      path,
      calc3
    );

    for (const [name, grade] of Object.entries(converted)) {
      effective[name] = retakes[name] ? higher(grade, retakes[name]) : grade;
    }
  }

  let total = 0;
  let credits = 0;
  let passing = true;

  for (const course of courses) {
    const grade = effective[course.name];

    if (!grade || !Object.prototype.hasOwnProperty.call(points, grade)) {
      continue;
    }

    total += points[grade] * course.credits;
    credits += course.credits;

    if (points[grade] < 2) {
      passing = false;
    }
  }

  const gpa = credits > 0 ? total / credits : 0;

  const linkedMath = mathAP === "Calculus BC|3" || (mathAP === "Calculus BC|4" && path === "MA 241");
  const linkedFuture = linkedMath && (!effective["MA 241"] || projected["MA 241"]);
  const fixed = courses.filter(c => effective[c.name] && !projected[c.name]);
  const fixedCredits = fixed.reduce((sum, c) => sum + c.credits, 0);
  const fixedPoints = fixed.reduce((sum, c) => sum + points[effective[c.name]] * c.credits, 0);
  const needed = requiredAverage(Number(target), fixedPoints, 16 - fixedCredits);

  const requirements = [
    "ENG 101 (C- or higher)",
    "E 101 (C- or higher)",
    "E 102 (C- or higher)",
    "E 115 (S)",
    "Continuation GPA at least 2.0",
    "Within four regular semesters"
  ];

  function applyCredit(converted: Record<string, string>) {
    if (Object.keys(converted).length === 0) {
      setMessage("Enter an advisor-confirmed equivalent grade manually.");
      return;
    }

    if ("PY 206" in converted) {
      setCombined(false);
    }

    if ("MA 141" in converted) {
      setMathAP("");
    }

    const updatedRetakes = { ...retakes };

    for (const course of Object.keys(converted)) {
      delete updatedRetakes[course];
    }

    setRetakes(updatedRetakes);
    setGrades({ ...grades, ...converted });
    setMessage("Credit applied. Confirm your equivalent grades. If AP credit also covers this course, remove the active AP selection to use the transfer grade instead.");
  }

  function applyAP() {
    const converted = convertAP(
      exam,
      Number(score),
      effective["MA 241"],
      path,
      calc3
    );

    if (
      exam.startsWith("Calculus") &&
      Object.keys(converted).length > 0
    ) {
      setMathAP(exam + "|" + score);
      setMessage("Math AP credit applied. Any covered course uses the AP equivalent instead of the original grade.");
    } else {
      applyCredit(converted);
    }
  }

  function applyTransfer() {
    applyCredit(convertTransfer(transfer, transferGrade));
  }

  function reset() {
    setGrades({});
    setRetakes({});
    setProjected({});
    setChecks({});
    setMathAP("");
    setCalc3("");
    setMessage("");
    setCombined(true);
    setPath("MA 242");
    setTarget("3.5");
  }

  function gradeOptions() {
    return (
      <>
        <option value="">Select grade</option>

        {Object.keys(points).map(grade => (
          <option key={grade}>{grade}</option>
        ))}
      </>
    );
  }

  return (
    <section>
      <h2>CODA GPA Calculator</h2>

      <p>Enter your completed or expected course grades.</p>

      <h3>AP Credit</h3>

      <select value={exam}
        onChange={e => setExam(e.target.value)}>
        <option>Calculus AB</option>
        <option>Calculus BC</option>
        <option>Chemistry</option>
        <option>Physics C: Mechanics</option>
      </select>

      <select value={score}
        onChange={e => setScore(e.target.value)}>
        {[1, 2, 3, 4, 5].map(value => (
          <option key={value}>{value}</option>
        ))}
      </select>

      {exam === "Calculus BC" && score === "4" && (
        <select value={path}
          onChange={e => setPath(e.target.value)}>
          <option>MA 241</option>
          <option>MA 242</option>
        </select>
      )}

      <button onClick={applyAP}>Apply AP Credit</button>

      {mathAP && (
        <p>
          Active math credit: {mathAP.replace("|", " score ")}
          {" "}
          <button onClick={() => setMathAP("")}>
            Remove
          </button>
        </p>
      )}

      {mathAP === "Calculus BC|4" && path === "MA 242" && (
        <p>
          Calculus III grade:{" "}

          <select value={calc3}
            onChange={e => setCalc3(e.target.value)}>
            {gradeOptions()}
          </select>
        </p>
      )}

      <h3>Community College Credit</h3>

      <select value={transfer}
        onChange={e => setTransfer(e.target.value)}>
        <option>MAT 271</option>
        <option>MAT 272</option>
        <option>CHM 151</option>
        <option>PHY 251</option>
      </select>

      <select value={transferGrade}
        onChange={e => setTransferGrade(e.target.value)}>
        {Object.keys(points).map(grade => (
          <option key={grade}>{grade}</option>
        ))}
      </select>

      <button onClick={applyTransfer}>
        Apply Transfer Credit
      </button>

      <p>{message}</p>

      <hr />

      <label>Physics format: </label>

      <select
        value={combined ? "combined" : "separate"}
        onChange={e => {
          setCombined(e.target.value === "combined");
          setProjected({ ...projected, "PY 205": false, "PY 206": false });
          setGrades({
            ...grades,
            "PY 205": "",
            "PY 206": ""
          });
          setRetakes({
            ...retakes,
            "PY 205": "",
            "PY 206": ""
          });
        }}
      >
        <option value="combined">
          Combined Physics (4 credits)
        </option>

        <option value="separate">
          Separate Physics and Lab (3 + 1)
        </option>
      </select>

      <br /><br />

      <table border={1} cellPadding={6}>
        <thead>
          <tr>
            <th>Course</th>
            <th>Credits</th>
            <th>Grade</th>
            <th>NC State Retake</th>
            <th>Projected?</th>
            <th>Used Grade</th>
          </tr>
        </thead>

        <tbody>
          {courses.map(course => (
            <tr key={course.name}>
              <td>{course.name}</td>
              <td>{course.credits}</td>

              <td>
                <select
                  aria-label={course.name + " grade"}
                  value={grades[course.name] || ""}
                  onChange={e => setGrades({
                    ...grades,
                    [course.name]: e.target.value
                  })}
                >
                  {gradeOptions()}
                </select>
              </td>

              <td>
                <select
                  aria-label={course.name + " retake grade"}
                  value={retakes[course.name] || ""}
                  onChange={e => setRetakes({
                    ...retakes,
                    [course.name]: e.target.value
                  })}
                >
                  {gradeOptions()}
                </select>
              </td>

              <td>
                <input
                  type="checkbox"
                  aria-label={course.name + " projected"}
                  checked={!!projected[course.name]}
                  onChange={e => setProjected({
                    ...projected,
                    [course.name]: e.target.checked
                  })}
                />
              </td>

              <td>{effective[course.name] || "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p>Credits entered: {credits}/16</p>

      <p>
        {credits < 16
          ? "Partial GPA: "
          : Object.values(projected).some(Boolean) || mathAP
          ? "Estimated CODA GPA: "
          : "CODA GPA: "}

        {credits > 0 ? gpa.toFixed(3) : "N/A"}
      </p>

      <p>
        {!passing
          ? "At least one course is below a C (including any projected grades)."
          : credits < 16
          ? "Some grades are missing."
          : "Entered grades meet the numerical success course requirements; projected or equivalent grades are not proof of completion."}
      </p>

      <button
        disabled={credits !== 16}
        onClick={() => setGpa(gpa.toFixed(3))}
      >
        Use this GPA
      </button>

      <button onClick={reset}>Reset</button>

      <h3>Target GPA and what-if grades</h3>
      <p>Mark future grades as projected in the table. Change those grades to explore scenarios without changing which courses count as completed. Grades are saved in this browser.</p>
      <label>Target CODA GPA: <input type="number" min="2" max="4.333" step="0.01" value={target} onChange={e => setTarget(e.target.value)} /></label>
      <p>Remaining or projected credits: {16 - fixedCredits}</p>
      {linkedFuture && <p>Enter a scenario grade for Calculus II to see the linked AP conversion. A fixed-grade target calculation is not reliable while that grade can change.</p>}
      {!linkedFuture && target !== "" && Number(target) >= 2 && Number(target) <= 4.333 && <p>
        {needed === null ? (gpa >= Number(target) ? "Target reached with entered grades." : "No remaining courses to reach this target.") : needed > 4.333 ? "Target cannot be reached with the remaining credits alone." : "Required weighted average on remaining credits: " + Math.max(2, needed).toFixed(3)}
      </p>}
      <p>Assumes completed effective grades remain fixed, including estimated AP conversions. Each success course still needs at least a C. Changing linked AP grades may change the result.</p>

      <h3>Additional Eligibility Checklist</h3>

      {requirements.map(requirement => (
        <div key={requirement}>
          <label>
            <input
              type="checkbox"
              checked={!!checks[requirement]}
              onChange={e => setChecks({
                ...checks,
                [requirement]: e.target.checked
              })}
            />
            {requirement}
          </label>
        </div>
      ))}

      <p>
        {requirements.filter(item => checks[item]).length}
        /{requirements.length} items checked.
      </p>

      <p>
        This checklist is for Engineering First-Year students. Other students have different requirements. It does not establish official CODA eligibility.
        Biomedical Engineering also requires an essay.
      </p>

      <p>
        The conversions follow the published credit charts linked below. The physics chart predates combined PY 205; confirm how your credit applies with an advisor.
        Only enter a second attempt for an applicable NC State retake.
      </p>

      <a href="https://engr.ncsu.edu/academics/undergraduate/coda/">
        Official CODA Requirements
      </a>
      <p>
        <a href="https://engr.ncsu.edu/wp-content/uploads/sites/412/2022/02/EngineeringNewStudentOrientation_Math_Spring2022.pdf">Math credit chart</a>{" | "}
        <a href="https://engr.ncsu.edu/wp-content/uploads/sites/412/2022/02/EngineeringNewStudentOrientation_Physics_Spring2022.pdf">Physics credit chart</a>{" | "}
        <a href="https://engr.ncsu.edu/wp-content/uploads/sites/412/2022/02/ChemistryChart_CH101.102_Spring2022.pdf">Chemistry credit chart</a>
      </p>
    </section>
  );
}
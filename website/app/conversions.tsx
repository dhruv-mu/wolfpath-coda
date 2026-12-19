
export const points: Record<string, number> = {
  "A+": 4.333,
  "A": 4,
  "A-": 3.667,
  "B+": 3.333,
  "B": 3,
  "B-": 2.667,
  "C+": 2.333,
  "C": 2,
  "C-": 1.667,
  "D+": 1.333,
  "D": 1,
  "D-": 0.667,
  "F": 0
};

export function higher(a: string, b: string) {
  if (points[b] > points[a]) {
    return b;
  }

  return a;
}

export function convertAP(
  exam: string,
  score: number,
  next: string,
  path: string,
  calc3: string
): Record<string, string> {
  if (exam === "Calculus AB") {
    if (score === 4) return { "MA 141": "B" };
    if (score === 5) return { "MA 141": "A" };
  }

  if (exam === "Calculus BC") {
    if (score === 3) {
      return { "MA 141": higher("B", next) };
    }

    if (score === 4 && path === "MA 241") {
      return { "MA 141": higher("A-", next) };
    }

    if (score === 4 && path === "MA 242") {
      return {
        "MA 141": "A-",
        "MA 241": higher("C+", calc3)
      };
    }

    if (score === 5) {
      return {
        "MA 141": "A",
        "MA 241": "A"
      };
    }
  }

  if (exam === "Chemistry") {
    if (score === 3) {
      return { "CH 101": "C+", "CH 102": "A" };
    }

    if (score === 4) {
      return { "CH 101": "B", "CH 102": "A" };
    }

    if (score === 5) {
      return { "CH 101": "A", "CH 102": "A" };
    }
  }

  if (exam === "Physics C: Mechanics") {
    if (score === 4) {
      return { "PY 205": "B", "PY 206": "A" };
    }

    if (score === 5) {
      return { "PY 205": "A", "PY 206": "A" };
    }
  }

  return {};
}

export function convertTransfer(
  course: string,
  grade: string
): Record<string, string> {
  if (!(points[grade] >= 2)) {
    return {};
  }

  if (course === "MAT 271") {
    return { "MA 141": grade };
  }

  if (course === "MAT 272") {
    return { "MA 241": grade };
  }

  if (course === "CHM 151") {
    return {
      "CH 101": grade,
      "CH 102": "A"
    };
  }

  if (course === "PHY 251") {
    return {
      "PY 205": grade,
      "PY 206": grade
    };
  }

  return {};
}
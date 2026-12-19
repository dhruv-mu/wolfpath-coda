export function requiredAverage(target: number, earnedPoints: number, remaining: number) {
  return remaining > 0 ? (target * 16 - earnedPoints) / remaining : null;
}

export function classify(value: number, low: number, high: number) {
  return value < low ? "Below range" : value > high ? "Above range" : "Within range";
}

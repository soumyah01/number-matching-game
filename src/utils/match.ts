// src/utils/match.ts
export function isMatch(a: number, b: number): boolean {
  if (a === b) return true;        // same number
  if (a + b === 10) return true;   // sum = 10
  return false;
}

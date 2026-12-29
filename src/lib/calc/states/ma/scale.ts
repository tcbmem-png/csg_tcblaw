/**
 * Massachusetts Child Support Guidelines worksheet (CJD 304, 12/01/2025), Tables A, B and C.
 * Read from the court's own electronic worksheet December 29, 2026.
 */

/** Table A: from this weekly income, a base amount plus a rate on income above a point. */
export const MA_TABLE_A = [
  { from: 0, base: 15, rate: 0, above: 0 },
  { from: 302, base: 15, rate: 0.2, above: 301 },
  { from: 392, base: 0, rate: 0.22, above: 0 },
  { from: 1001, base: 220, rate: 0.21, above: 1000 },
  { from: 1601, base: 346, rate: 0.18, above: 1600 },
  { from: 2401, base: 490, rate: 0.14, above: 2400 },
  { from: 3501, base: 644, rate: 0.11, above: 3500 },
  { from: 5001, base: 809, rate: 0.1, above: 5000 },
] as const;

/** The most combined income Table A covers: $450,000 a year. */
export const MA_TOP = 8654;
/** Low income, the shaded part of the chart. */
export const MA_LOW = 391;
/** Section II.E.1: child care counted for each child, a week. */
export const MA_CARE_LIMIT = 430;

/** Table B, for 0 to 5 children. */
export const MA_TABLE_B = [0, 1, 1.4, 1.68, 1.85, 1.94] as const;

/** Table C: rows are children under 18, columns are children 18 or older. */
export const MA_TABLE_C = [
  [0, 0.25, 0.25, 0.25, 0.25, 0.25],
  [0, 0.07, 0.11, 0.13, 0.14],
  [0, 0.04, 0.06, 0.07],
  [0, 0.02, 0.03],
  [0, 0.01],
  [0],
] as const;

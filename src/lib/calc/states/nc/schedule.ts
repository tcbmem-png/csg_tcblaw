// North Carolina Schedule of Basic Child Support Obligations.
// Source: AOC-A-162, Rev. 1/27, effective January 1, 2027, nccourts.gov,
//   read December 29, 2026.
// Checked: every $50 from $1,600 to $50,000, 969 rows, read out of the PDF by
//   program and hash-matched to this file.
//
// Tuple form: [rowIncome, ch1, ch2, ch3, ch4, ch5, ch6]
//   The first printed row covers $0 to $1,600, so it is stored at both ends.
import type { BcsoRow } from "../../core/schedule";
import rows from "./schedule.rows.json";

export const NC_SCHEDULE_EFFECTIVE_DATE = "2027-01-01";
export const NC_SCHEDULE_MAX_CHILDREN = 6;
export const NC_SCHEDULE_CAP = 50000;
export const NC_BCSO_SCHEDULE: readonly BcsoRow[] = rows;

/** Last shaded row in each column, from the shading in the PDF. */
export const NC_SHADED_THROUGH: Record<number, number> = {
  1: 2000,
  2: 2500,
  3: 2900,
  4: 3200,
  5: 3550,
  6: 3850,
};

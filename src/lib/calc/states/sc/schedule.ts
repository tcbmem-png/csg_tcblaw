// South Carolina Schedule of Basic Child Support Obligations.
// Source: DSS Booklet 2819 (Nov. 24), 2024 Edition, dss.sc.gov, read December 29,
//   2026. Incorporated by S.C. Code Regs. 114-4750, amended eff. February 23, 2024.
// Checked: every $50 from $750 to $40,000, 786 rows, read out of the PDF by
//   program and hash-matched to this file.
//
// Tuple form: [rowIncome, ch1, ch2, ch3, ch4, ch5, ch6]
import type { BcsoRow } from "../../core/schedule";
import rows from "./schedule.rows.json";

export const SC_SCHEDULE_EFFECTIVE_DATE = "2024-02-23";
export const SC_SCHEDULE_MAX_CHILDREN = 6;
export const SC_SCHEDULE_CAP = 40000;
export const SC_BCSO_SCHEDULE: readonly BcsoRow[] = rows;

/** Last shaded row in each column, from the shading in the PDF. */
export const SC_SHADED_THROUGH: Record<number, number> = {
  1: 1300,
  2: 1500,
  3: 1700,
  4: 1800,
  5: 1950,
  6: 2050,
};

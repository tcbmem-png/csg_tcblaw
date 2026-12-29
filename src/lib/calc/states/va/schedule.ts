// Virginia Schedule of Monthly Basic Child Support Obligations.
// Source: Va. Code § 20-108.2(B), read from law.lis.virginia.gov on
//   December 29, 2026 (history through 2025, c. 702).
// Checked: 844 rows, column sums for each block of 60 rows match the Code page.
//
// Tuple form: [rowIncome, ch1, ch2, ch3, ch4, ch5, ch6]
//   The Code's first row covers $0 to $350, so it is stored at both ends.
import type { BcsoRow } from "../../core/schedule";
import rows from "./schedule.rows.json";

export const VA_SCHEDULE_EFFECTIVE_DATE = "2025-07-01";
export const VA_SCHEDULE_MAX_CHILDREN = 6;
export const VA_SCHEDULE_CAP = 42500;
export const VA_BCSO_SCHEDULE: readonly BcsoRow[] = rows;

// Kentucky child support guidelines table.
// Source: KRS 403.212(9), effective July 1, 2025 (2024 Ky. Acts ch. 219, sec. 6),
//   read December 29, 2026.
// Checked: 301 rows, every $100 from $0 to $30,000, never falling across or down.
//   34 cells spread over the table match the Commonwealth's calculator.
//
// Tuple form: [rowIncome, ch1, ch2, ch3, ch4, ch5, ch6 or more]
import type { BcsoRow } from "../../core/schedule";
import rows from "./schedule.rows.json";

export const KY_SCHEDULE_EFFECTIVE_DATE = "2025-07-01";
export const KY_SCHEDULE_MAX_CHILDREN = 6;
export const KY_SCHEDULE_CAP = 30000;
export const KY_BCSO_SCHEDULE: readonly BcsoRow[] = rows;

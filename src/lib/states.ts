// Single source of truth for the 50-state registry that drives the homepage
// tile-grid map, the text list, the header's active-state detection, and the
// sitemap. Flipping a state from "planned" -> "available" here updates every
// surface.

export type StateStatus = "available" | "coming_soon" | "planned";

/**
 * Verification posture for an "available" calculator. Defaults to "verified".
 * Setting "under_review" surfaces a banner on /xx and a small marker on the
 * homepage tile + list. Single field, no per-state code paths.
 */
export type StateReviewStatus = "verified" | "under_review";

/** Calculation model used by a state guideline. Drives the tile hue. */
export type StateModel = "income_shares" | "percentage" | "melson";

export interface StateEntry {
  /** USPS 2-letter code, uppercase. */
  code: string;
  /** Full state name. */
  name: string;
  /** Calculation model label (available + coming_soon). */
  model?: string;
  /** Controlling rule citation (available + coming_soon). */
  cite?: string;
  status: StateStatus;
  /** Internal route for the calculator (available) or roadmap stub. */
  route?: string;
  /** [col, row] in the 11x8 tile grid. */
  tile: [number, number];
  /** Verification posture for available calculators. Defaults to "verified". */
  reviewStatus?: StateReviewStatus;
  /** Plain-English note shown on the /xx banner when under_review. */
  reviewNote?: string;
  /** Calculation-model family (hue on the map). */
  modelKey: StateModel;
  /** Plain-English note on a recent correction; renders the corner flag (LA, GA). */
  correction?: string;
  /** Active verification flag; renders the diagonal hatch (AR, AL, FL). */
  verifyStatus?: "in_verification";
  /** Hybrid/edge cases that need a model confirmation (e.g. DC). */
  confirm?: boolean;
  /** Effective date of the state's current schedule (ISO YYYY-MM-DD). */
  scheduleEffectiveDate?: string;
}

export const TILE_COLS = 11;
export const TILE_ROWS = 8;

const MODEL_LABELS: Record<StateModel, string> = {
  income_shares: "Income shares",
  percentage: "Percentage of income",
  melson: "Melson formula",
};

/** Display label for a state's model. NY is "Percentage of combined income". */
export function modelLabel(s: StateEntry): string {
  if (s.code === "NY") return "Percentage of combined income";
  return MODEL_LABELS[s.modelKey];
}

export const STATES: StateEntry[] = [
  // Row 0
  {
    code: "AK",
    name: "Alaska",
    model: "Percentage of Income Model",
    cite: "Alaska Civil Rule 90.3",
    status: "available",
    route: "/ak",
    tile: [0, 0],
    modelKey: "percentage",
    reviewStatus: "under_review",
    reviewNote:
      "The formula comes straight from Civil Rule 90.3 and the court's own forms. We have not compared results with the state's calculator yet.",
    scheduleEffectiveDate: "2023-10-16",
  },
  {
    code: "ME",
    name: "Maine",
    model: "Income Shares Model",
    cite: "19-A M.R.S. §§ 2001 to 2012",
    status: "available",
    route: "/me",
    tile: [10, 0],
    modelKey: "income_shares",
    reviewNote:
      "Matches the state's worksheet page on 75 of 76 made-up families. That page can use a higher low-income amount than the statute allows, so this page uses the lower one and shows both.",
    scheduleEffectiveDate: "2023-01-01",
  },

  // Row 1
  {
    code: "VT",
    name: "Vermont",
    model: "Income Shares Model",
    cite: "15 V.S.A. §§ 650 to 663",
    status: "available",
    route: "/vt",
    tile: [9, 1],
    modelKey: "income_shares",
    reviewNote:
      "Matches the state's calculator to the cent for 289 of 300 made-up families. In the other 11 that calculator goes below zero or skips the form's $50. The page also applies the § 657(c) limit, which it leaves out.",
    scheduleEffectiveDate: "2024-01-02",
  },
  {
    code: "NH",
    name: "New Hampshire",
    model: "Income Shares Model",
    cite: "RSA 458-C",
    status: "available",
    route: "/nh",
    tile: [10, 1],
    modelKey: "income_shares",
    reviewNote: "Checked against the state's own calculator on 46 made-up families.",
    scheduleEffectiveDate: "2026-04-01",
  },

  // Row 2
  {
    code: "WA",
    name: "Washington",
    model: "Income Shares Model",
    cite: "Ch. 26.19 RCW",
    status: "available",
    route: "/wa",
    tile: [0, 2],
    modelKey: "income_shares",
    scheduleEffectiveDate: "2026-01-01",
  },
  {
    code: "ID",
    name: "Idaho",
    model: "Income Shares Model",
    cite: "Idaho R. Fam. Law P. 120",
    status: "available",
    route: "/id",
    tile: [1, 2],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "The percentages come straight from the Idaho court rule, and the rule's own examples come out the same. We have not found an official online calculator to compare.",
    scheduleEffectiveDate: "2026-11-16",
  },
  {
    code: "MT",
    name: "Montana",
    model: "Melson Formula",
    cite: "ARM 37.62.101",
    status: "available",
    route: "/mt",
    tile: [2, 2],
    modelKey: "melson",
    reviewStatus: "under_review",
    reviewNote:
      "The math follows the state's Worksheets A to E line by line, with its 2026 tables. We have not found a working official calculator to compare against.",
    scheduleEffectiveDate: "2026-02-01",
  },
  {
    code: "ND",
    name: "North Dakota",
    model: "Percentage of Income Model",
    cite: "N.D. Admin. Code ch. 75-02-04.1",
    status: "available",
    route: "/nd",
    tile: [3, 2],
    modelKey: "percentage",
    reviewNote: "Checked against the formulas in the state's spreadsheet calculator.",
    scheduleEffectiveDate: "2023-07-01",
  },
  {
    code: "MN",
    name: "Minnesota",
    model: "Income Shares Model",
    cite: "Minn. Stat. ch. 518A",
    status: "available",
    route: "/mn",
    tile: [4, 2],
    modelKey: "income_shares",
    reviewNote: "Checked against the state's own calculator on 44 made-up families.",
    scheduleEffectiveDate: "2023-01-01",
  },
  {
    code: "WI",
    name: "Wisconsin",
    model: "Percentage of Income Model",
    cite: "Wis. Admin. Code ch. DCF 150",
    status: "available",
    route: "/wi",
    tile: [5, 2],
    modelKey: "percentage",
    reviewStatus: "under_review",
    reviewNote:
      "The percentages come straight from the Wisconsin Administrative Code, and the rule's own examples come out the same. We have not found an official online calculator to compare.",
    scheduleEffectiveDate: "2026-03-01",
  },
  {
    code: "MI",
    name: "Michigan",
    model: "Income Shares Model",
    cite: "2025 MCSF; MCL 552.605",
    status: "available",
    route: "/mi",
    tile: [6, 2],
    modelKey: "income_shares",
    reviewNote:
      "Matches the state's own calculator on 44 made-up families when worked its way. Where the manual or tax law differs, the page follows them.",
    scheduleEffectiveDate: "2025-01-01",
  },
  {
    code: "NY",
    name: "New York",
    model: "Percentage of Combined Income",
    cite: "Family Court Act § 413",
    status: "available",
    route: "/ny",
    tile: [8, 2],
    modelKey: "percentage",
    scheduleEffectiveDate: "2026-03-01",
  },
  {
    code: "MA",
    name: "Massachusetts",
    model: "Income Shares Model",
    cite: "Child Support Guidelines § II",
    status: "available",
    route: "/ma",
    tile: [9, 2],
    modelKey: "income_shares",
    reviewNote:
      "Matches the court's own electronic worksheet for all 300 made-up families, to the dollar.",
    scheduleEffectiveDate: "2025-12-01",
  },
  {
    code: "RI",
    name: "Rhode Island",
    model: "Income Shares Model",
    cite: "Admin. Order 2023-02",
    status: "available",
    route: "/ri",
    tile: [10, 2],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "We found no official online calculator to check against. The page matches eight of the nine worked examples in the court's order. The ninth has a rounding slip.",
    scheduleEffectiveDate: "2023-07-01",
  },

  // Row 3
  {
    code: "OR",
    name: "Oregon",
    model: "Income Shares Model",
    cite: "OAR ch. 137, div. 50",
    status: "available",
    route: "/or",
    tile: [0, 3],
    modelKey: "income_shares",
    reviewNote: "Checked against the state's own calculator on 53 made-up families.",
    scheduleEffectiveDate: "2026-07-01",
  },
  {
    code: "NV",
    name: "Nevada",
    model: "Percentage of Income Model",
    cite: "NAC 425.140",
    status: "available",
    route: "/nv",
    tile: [1, 3],
    modelKey: "percentage",
    reviewStatus: "under_review",
    reviewNote:
      "The percentages come straight from the Nevada Administrative Code. We have not compared results with the state's own calculator, which asks for a name and an email address.",
    scheduleEffectiveDate: "2025-07-07",
  },
  {
    code: "WY",
    name: "Wyoming",
    model: "Income Shares Model",
    cite: "Wyo. Stat. § 20-2-304",
    status: "available",
    route: "/wy",
    tile: [2, 3],
    modelKey: "income_shares",
    reviewNote: "Checked against the state's own calculator on 23 made-up families.",
    scheduleEffectiveDate: "2018-07-01",
  },
  {
    code: "SD",
    name: "South Dakota",
    model: "Income Shares Model",
    cite: "SDCL §§ 25-7-6.1 to 25-7-6.27",
    status: "available",
    route: "/sd",
    tile: [3, 3],
    modelKey: "income_shares",
    reviewNote: "Checked against the state's own calculator on 54 made-up families.",
    scheduleEffectiveDate: "2026-07-01",
  },
  {
    code: "IA",
    name: "Iowa",
    model: "Income Shares Model",
    cite: "Iowa Ct. R. ch. 9",
    status: "available",
    route: "/ia",
    tile: [4, 3],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "Two copies of the court's schedule agree, and the math follows the rule's own worksheets. We have not found an official online calculator to compare.",
    scheduleEffectiveDate: "2026-01-01",
  },
  {
    code: "IL",
    name: "Illinois",
    model: "Income Shares Model",
    cite: "750 ILCS 5/505",
    status: "available",
    route: "/il",
    tile: [5, 3],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "Matches the state's calculator under the 2026 rules. The state has not posted a worksheet for the shared care rule that starts January 1, 2027.",
    scheduleEffectiveDate: "2027-01-01",
  },
  {
    code: "IN",
    name: "Indiana",
    model: "Income Shares Model",
    cite: "Indiana Child Support Rules and Guidelines",
    status: "available",
    route: "/in",
    tile: [6, 3],
    modelKey: "income_shares",
    reviewNote:
      "Checked against the courts' own calculator on 50 made-up families. 48 match; 2 differ by $1 or $2 a week, where a parent's deductions exceed their income.",
    scheduleEffectiveDate: "2024-01-01",
  },
  {
    code: "OH",
    name: "Ohio",
    model: "Income Shares Model",
    cite: "Ohio R.C. Chapter 3119",
    status: "available",
    route: "/oh",
    tile: [7, 3],
    modelKey: "income_shares",
    reviewNote:
      "Checked against the state's calculator on 54 made-up families and 600 schedule rows.",
    scheduleEffectiveDate: "2026-04-01",
  },
  {
    code: "PA",
    name: "Pennsylvania",
    model: "Income Shares Model",
    cite: "Pa.R.Civ.P. 1910.16-1 to 1910.16-7",
    status: "available",
    route: "/pa",
    tile: [8, 3],
    modelKey: "income_shares",
    reviewNote: "Checked against the state's own estimator on 46 made-up families.",
    scheduleEffectiveDate: "2026-01-01",
  },
  {
    code: "NJ",
    name: "New Jersey",
    model: "Income Shares Model",
    cite: "Rule 5:6A, App. IX",
    status: "available",
    route: "/nj",
    tile: [9, 3],
    modelKey: "income_shares",
    reviewNote:
      "Checked against the state's QuickCalc on 299 made-up families. All but 9 are within $2 when the schedule is read its way.",
    scheduleEffectiveDate: "2026-06-01",
  },
  {
    code: "CT",
    name: "Connecticut",
    model: "Income Shares Model",
    cite: "Regs. § 46b-215a-2c",
    status: "available",
    route: "/ct",
    tile: [10, 3],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "We found no official online calculator to check against. The page follows worksheet CCSG-1 line by line.",
    scheduleEffectiveDate: "2026-08-01",
  },

  // Row 4
  {
    code: "CA",
    name: "California",
    model: "Income Shares Model",
    cite: "Cal. Fam. Code §§ 4050-4076",
    status: "available",
    route: "/ca",
    tile: [0, 4],
    modelKey: "income_shares",
    reviewNote:
      "Checked against the state's certified Guideline Calculator on 14 made-up families.",
    scheduleEffectiveDate: "2024-09-01",
  },
  {
    code: "UT",
    name: "Utah",
    model: "Income Shares Model",
    cite: "Utah Code Title 81, Chapter 6",
    status: "available",
    route: "/ut",
    tile: [1, 4],
    modelKey: "income_shares",
    reviewNote: "Checked against the state's own calculator on 59 made-up families.",
    scheduleEffectiveDate: "2023-01-01",
  },
  {
    code: "CO",
    name: "Colorado",
    model: "Income Shares Model",
    cite: "C.R.S. § 14-10-115",
    status: "available",
    route: "/co",
    tile: [2, 4],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "This uses the rules that took effect March 1, 2026, with the schedule read from the act itself. Five worked examples published by Colorado law firms match. The calculator the state uses asks for an account, so we have not compared against it.",
    scheduleEffectiveDate: "2026-03-01",
  },
  {
    code: "NE",
    name: "Nebraska",
    model: "Income Shares Model",
    cite: "Neb. Ct. R. § 4-201",
    status: "available",
    route: "/ne",
    tile: [3, 4],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "The calculator the courts link to asks people to sign up, so this page has not been compared against it.",
    scheduleEffectiveDate: "2026-01-01",
  },
  {
    code: "MO",
    name: "Missouri",
    model: "Income Shares Model",
    cite: "Mo. Sup. Ct. R. 88.01, Form 14",
    status: "available",
    route: "/mo",
    tile: [4, 4],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "The court's 2026 schedule was copied and fingerprinted, and the math follows Form 14 line by line. We have not found an official online calculator to compare.",
    scheduleEffectiveDate: "2026-01-01",
  },
  {
    code: "KY",
    name: "Kentucky",
    model: "Income Shares Model",
    cite: "KRS 403.212",
    status: "available",
    route: "/ky",
    tile: [5, 4],
    modelKey: "income_shares",
    scheduleEffectiveDate: "2025-07-01",
  },
  {
    code: "WV",
    name: "West Virginia",
    model: "Income Shares Model",
    cite: "W. Va. Code § 48-13-101 et seq.",
    status: "available",
    route: "/wv",
    tile: [6, 4],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "The table was copied from the Code and fingerprinted, and the math follows both of its worksheets line by line. The state has no calculator of its own to compare.",
    scheduleEffectiveDate: "2023-08-08",
  },
  {
    code: "VA",
    name: "Virginia",
    model: "Income Shares Model",
    cite: "Va. Code § 20-108.2",
    status: "available",
    route: "/va",
    tile: [7, 4],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "The schedule and rules here come straight from the Code of Virginia. We found no official Virginia calculator to compare against, so the results have not been matched to a state tool yet.",
    scheduleEffectiveDate: "2025-07-01",
  },
  {
    code: "MD",
    name: "Maryland",
    model: "Income Shares Model",
    cite: "Md. Code, Family Law § 12-204",
    status: "available",
    route: "/md",
    tile: [8, 4],
    modelKey: "income_shares",
    reviewNote: "Checked against the state's own calculator on 56 made-up families.",
    scheduleEffectiveDate: "2022-07-01",
  },
  {
    code: "DE",
    name: "Delaware",
    model: "Melson Formula",
    cite: "Del. Fam. Ct. Civ. R. 500 to 510",
    status: "available",
    route: "/de",
    tile: [9, 4],
    modelKey: "melson",
    reviewNote: "Checked against the Family Court's own spreadsheet on 80 made-up families.",
    scheduleEffectiveDate: "2026-02-01",
  },

  // Row 5
  {
    code: "AZ",
    name: "Arizona",
    model: "Income Shares Model",
    cite: "Arizona Child Support Guidelines, A.R.S. § 25-320",
    status: "available",
    route: "/az",
    tile: [1, 5],
    modelKey: "income_shares",
    reviewNote: "Checked against the court's own calculator on 72 made-up families.",
    scheduleEffectiveDate: "2022-01-01",
  },
  {
    code: "NM",
    name: "New Mexico",
    model: "Income Shares Model",
    cite: "NMSA 1978, § 40-4-11.1; 8.50.108.10 NMAC",
    status: "available",
    route: "/nm",
    tile: [2, 5],
    modelKey: "income_shares",
    reviewNote: "Checked against the courts' own calculator on 72 made-up families.",
    scheduleEffectiveDate: "2024-01-01",
  },
  {
    code: "KS",
    name: "Kansas",
    model: "Income Shares Model",
    cite: "Kansas Child Support Guidelines, Order 2025-RL-121",
    status: "available",
    route: "/ks",
    tile: [3, 5],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "The court prints its schedules as pictures. All 1,200 rows were copied and checked against its own ratios, and the math follows the worksheet line by line. We have not found a free official calculator to compare.",
    scheduleEffectiveDate: "2025-07-01",
  },
  {
    code: "AR",
    name: "Arkansas",
    model: "Income Shares Model",
    cite: "Ark. Sup. Ct. Admin. Order No. 10",
    status: "available",
    route: "/ar",
    tile: [4, 5],
    modelKey: "income_shares",
    verifyStatus: "in_verification",
    scheduleEffectiveDate: "2020-07-01",
  },
  {
    code: "TN",
    name: "Tennessee",
    model: "Income Shares Model",
    cite: "Tenn. Comp. R. & Regs. 1240-02-04",
    status: "available",
    route: "/tn",
    tile: [5, 5],
    modelKey: "income_shares",
    scheduleEffectiveDate: "2021-10-01",
  },
  {
    code: "NC",
    name: "North Carolina",
    model: "Income Shares Model",
    cite: "N.C.G.S. § 50-13.4(c); AOC-A-162",
    status: "available",
    route: "/nc",
    tile: [6, 5],
    modelKey: "income_shares",
    reviewStatus: "under_review",
    reviewNote:
      "This uses the new guidelines for cases heard on or after January 1, 2027. The schedule comes straight from the court's own form. We have not found an official calculator on the new schedule to compare against yet.",
    scheduleEffectiveDate: "2027-01-01",
  },
  {
    code: "SC",
    name: "South Carolina",
    model: "Income Shares Model",
    cite: "S.C. Code Regs. 114-4710",
    status: "available",
    route: "/sc",
    tile: [7, 5],
    modelKey: "income_shares",
    scheduleEffectiveDate: "2024-02-23",
  },

  // Row 6
  {
    code: "HI",
    name: "Hawaii",
    model: "Melson Formula",
    cite: "HRS § 576D-7",
    status: "available",
    route: "/hi",
    tile: [0, 6],
    modelKey: "melson",
    reviewStatus: "under_review",
    reviewNote:
      "The math follows the Judiciary's 2024 worksheets line by line and rebuilds its income table to the cent. It has not been compared with the Judiciary's own Excel worksheet yet.",
    scheduleEffectiveDate: "2024-04-01",
  },
  {
    code: "OK",
    name: "Oklahoma",
    model: "Income Shares Model",
    cite: "43 O.S. §§ 118 to 119",
    status: "available",
    route: "/ok",
    tile: [3, 6],
    modelKey: "income_shares",
    reviewNote: "Checked against the state's own spreadsheet on 120 made-up families.",
    scheduleEffectiveDate: "2025-05-01",
  },
  {
    code: "LA",
    name: "Louisiana",
    model: "Income Shares Model",
    cite: "La. R.S. § 9:315 et seq.",
    status: "available",
    route: "/la",
    tile: [4, 6],
    modelKey: "income_shares",
    correction:
      "Updated to Louisiana's 2025 child-support schedule (we had been running the 2021 table).",
    scheduleEffectiveDate: "2025-01-01",
  },
  {
    code: "MS",
    name: "Mississippi",
    model: "Statutory percentage guideline",
    cite: "Miss. Code Ann. § 43-19-101",
    status: "available",
    route: "/ms",
    tile: [5, 6],
    modelKey: "percentage",
  },
  {
    code: "AL",
    name: "Alabama",
    model: "Income Shares Model",
    cite: "Ala. R. Jud. Admin. 32",
    status: "available",
    route: "/al",
    tile: [6, 6],
    modelKey: "income_shares",
    verifyStatus: "in_verification",
    scheduleEffectiveDate: "2022-05-01",
  },
  {
    code: "GA",
    name: "Georgia",
    model: "Income Shares Model",
    cite: "O.C.G.A. § 19-6-15",
    status: "available",
    route: "/ga",
    tile: [7, 6],
    modelKey: "income_shares",
    correction:
      "Corrected the parenting-time (Schedule C) calculation against Georgia's 2026 guidelines.",
    scheduleEffectiveDate: "2026-01-01",
  },

  // Row 7
  {
    code: "TX",
    name: "Texas",
    model: "Percentage of Income Model",
    cite: "Tex. Fam. Code ch. 154",
    status: "available",
    route: "/tx",
    tile: [3, 7],
    modelKey: "percentage",
    scheduleEffectiveDate: "2025-09-01",
  },
  {
    code: "FL",
    name: "Florida",
    model: "Income Shares Model",
    cite: "Fla. Stat. § 61.30",
    status: "available",
    route: "/fl",
    tile: [8, 7],
    modelKey: "income_shares",
    verifyStatus: "in_verification",
    scheduleEffectiveDate: "2023-07-01",
  },
];

/** A page whose banner says "Being verified" says so on the map and list too. */
for (const s of STATES) {
  if (s.reviewStatus === "under_review") s.verifyStatus = "in_verification";
}

export const GITHUB_ISSUES_URL = "https://github.com/tcbmem-png/csg_tcblaw/issues";

/** Live calculators in the order they were added, then by name. */
const LIVE_ORDER = ["TN", "MS", "AR", "AL", "LA", "GA", "FL"];
export const LIVE_STATES: StateEntry[] = STATES.filter((s) => s.status === "available").sort(
  (a, b) => {
    const [x, y] = [LIVE_ORDER.indexOf(a.code), LIVE_ORDER.indexOf(b.code)];
    if (x !== -1 || y !== -1) return (x === -1 ? 99 : x) - (y === -1 ? 99 : y);
    return a.name.localeCompare(b.name);
  },
);

/** "Tennessee, Mississippi, ... and Virginia", so page copy never goes stale. */
export function liveStateNames(): string {
  const names = LIVE_STATES.map((s) => s.name);
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function getStateByCode(code: string): StateEntry | undefined {
  const upper = code.toUpperCase();
  return STATES.find((s) => s.code === upper);
}

export function getStateByRoute(route: string): StateEntry | undefined {
  return STATES.find((s) => s.route === route);
}

/**
 * Detect the active state from a pathname. Matches /xx and /xx/anything,
 * for any state in the registry that has a route.
 */
export function detectState(pathname: string): StateEntry | null {
  const match = pathname.match(/^\/([a-zA-Z]{2})(?:\/|$)/);
  if (!match) return null;
  const candidate = `/${match[1].toLowerCase()}`;
  return getStateByRoute(candidate) ?? null;
}

export interface StateSitemapEntry {
  path: string;
  priority: string;
}

/**
 * Sitemap entries derived from available states. Sub-paths like
 * /tn/how-it-works are NOT registry-driven — they stay in the sitemap file.
 */
export const STATE_SITEMAP_ENTRIES: StateSitemapEntry[] = STATES.filter(
  (s) => s.status === "available" && s.route,
).map((s) => ({ path: s.route!, priority: "0.9" }));

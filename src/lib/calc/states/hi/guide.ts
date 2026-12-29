import type { StateGuide } from "@/components/state-pages/guide";
import { HI_EFFECTIVE_DATE } from "./calc";

export const HI_GUIDE: StateGuide = {
  code: "HI",
  name: "Hawaii",
  cite: "HRS § 576D-7; 2024 Child Support Guidelines",
  scheduleEffectiveDate: HI_EFFECTIVE_DATE,
  intro:
    "Hawaii lets each parent keep enough to live on, covers each child's basic needs, then gives the children a part of the income that is left.",
  steps: [
    {
      title: "Net income",
      cite: "Guidelines § V.J.4, V.U; Worksheet, line 2",
      body: "Gross income, less 2022 taxes for a single person, less $1,693 a month for the parent's own needs. The state prints it as a table. It is not take-home pay.",
    },
    {
      title: "What the children need",
      cite: "§ V.C, V.S; lines 4 to 7",
      body: "$455 a month for each child, plus the child care and health insurance the parents pay.",
    },
    {
      title: "Standard of living adjustment",
      cite: "§ V.J.6, V.V; lines 8 to 12",
      body: "Each parent's gross income over $1,303, together, less the children's needs. The children get 10% of what is left for one child, 20% for two, and 30% for three or more.",
    },
    {
      title: "Each parent's part",
      cite: "Lines 3, 13 and 14",
      body: "The total is split by each parent's share of net income, rounded to a whole percent.",
    },
    {
      title: "The least and the most",
      cite: "§ V.K, V.M",
      body: "At least $91 a month for each child. Otherwise, no more than the parent's net income.",
    },
    {
      title: "Credit for costs already paid",
      cite: "Lines 15 to 17",
      body: "A parent takes off the child care and insurance they pay themselves.",
    },
    {
      title: "Equal time",
      cite: "§ V.H.1; Extensive Time-Sharing Worksheet, lines 18 to 21",
      body: "Each parent owes six months of support. The difference is spread over the year. That comes to half the gap between the two amounts.",
    },
    {
      title: "More than 143 overnights",
      cite: "§ V.H.2; lines 22 to 29",
      body: "Support moves in 40 even steps, from the usual amount at 143 overnights to the equal time amount at 183.",
    },
    {
      title: "Some children with each parent",
      cite: "§ V.H.6; lines 30 to 35",
      body: "Each parent's amount is divided by child. Each owes for the children in the other home, and the smaller comes off the larger.",
    },
    {
      title: "Reasons to change the number",
      cite: "§ II.B.2",
      body: "The court needs an exceptional circumstance, such as supporting other children, a child's special needs, private school, being unable to earn, or an agreement. Travel costs, stepchildren and heavy debt don't count.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "§ V.J.1",
      body: "Income from all sources: pay, overtime, bonuses, spousal support, pensions, Social Security, veterans benefits, military allowances, unemployment, workers' compensation, rent, gifts and winnings.",
    },
    {
      title: "What does not",
      cite: "§ V.J.2",
      body: "Spousal support paid, TANF, SSI, SNAP, Section 8, WIC, general assistance, Pell Grants and adoption assistance.",
    },
    {
      title: "Self-employment",
      cite: "§ III.D",
      body: "Gross income less ordinary and necessary costs, with self-employment tax worked out separately.",
    },
    {
      title: "Income a parent could earn",
      cite: "§ V.J.3",
      body: "The exception, not the rule. The court has to make findings first. Time in prison or jail is not treated as choosing not to work.",
    },
  ],
  sources: [
    "The guidelines, the worksheets and the Table of Incomes were read on the Hawaii State Judiciary's site on December 29, 2026.",
    "The table is made by a formula, and this page uses it. All 34 rows we checked, spread across the table, match to within a cent.",
    "For self-employment, the guidelines print a federal tax step for income up to $14,171 that doesn't agree with their own table. This page uses the table's rates.",
    "The formulas in the Judiciary's Excel worksheets were run on 400 made-up families. Worked their way, 398 match to the dollar. The other two are a gap in the worksheet's tax steps at exactly $4,000 of self-employment income, and $1 of rounding.",
    "The Excel worksheets part from the guidelines' own text in three places: self-employment income, the $91 a child in shared time, and pay over $200,000 a year. This page follows the text and shows the worksheet's number beside it.",
  ],
  limits: [
    "Other children a parent supports. The guidelines treat that as an exceptional circumstance",
    "Cash medical support, which can be ordered at 10% of net income when there is no insurance (§ III.C.5)",
    "The step that raises untaxed spousal support to a before-tax amount (note 16)",
    "The qualified business income deduction, and business dividends",
    "Social Security paid for a child because of a parent (§ III.B)",
    "Adult children in school (§ III.A)",
    "Past-due support",
  ],
};

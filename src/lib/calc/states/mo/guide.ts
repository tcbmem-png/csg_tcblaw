import type { StateGuide } from "@/components/state-pages/guide";
import { MO_EFFECTIVE_DATE } from "./calc";

export const MO_GUIDE: StateGuide = {
  code: "MO",
  name: "Missouri",
  cite: "Supreme Court Rule 88.01, Form 14",
  scheduleEffectiveDate: MO_EFFECTIVE_DATE,
  intro:
    "Missouri adds the parents' gross incomes together and looks up one amount for all the children. Each parent carries a share. The parent who pays gets a credit for overnights.",
  steps: [
    {
      title: "Start with gross income",
      cite: "Form 14, lines 1 to 2b",
      body: "Monthly income before taxes. Add court-ordered maintenance received. Take off maintenance paid and support ordered for children not in this case.",
    },
    {
      title: "Take off for other children at home",
      cite: "Form 14, line 2c",
      body: "Look up what the schedule gives for those children on this parent's income alone. That comes off, less any support received for them.",
    },
    {
      title: "Look up the amount and split it",
      cite: "Form 14, lines 4 and 5",
      body: "Add the two incomes and find the nearest row. Each parent's share matches their share of the income.",
    },
    {
      title: "Low income",
      cite: "Form 14, line 5",
      body: "Part of the schedule is shaded. If the paying parent's own income falls there, the form is run a second time on that income alone, and the lower result counts. The shading ends at $1,750 a month for one child, $2,200 for two and $2,550 for three.",
    },
    {
      title: "Add child care, insurance and other costs",
      cite: "Form 14, lines 6 to 10",
      body: "Work-related child care, the children's health insurance, and medical or school costs that were agreed on or ordered are split by share. The paying parent gets credit for what they already pay. The receiving parent's child care is lowered first for the tax credit.",
    },
    {
      title: "Credit for overnights",
      cite: "Form 14, line 11",
      body: "6% of the schedule amount at 36 overnights a year, 10% at 92, 25% at 137, and 34% from 181. A court can go to 50%. The credit is held back when the receiving parent's adjusted income is at or under a set figure: $1,750 a month for one child, $2,200 for two.",
    },
    {
      title: "Equal time",
      cite: "Form 14 directions, In General D",
      body: "The parent with more gross income is presumed to be the one who pays. Evidence about who covers most of the children's fixed expenses can change that.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "Rule 88.01; § 452.340.1, RSMo",
      body: "The amount is presumed right. A court that orders a different one must find it unjust or inappropriate, and address the statute's factors in writing.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "Form 14 directions, line 1",
      body: "Wages, commissions, severance, pensions, interest, dividends, trust income, Social Security, workers' compensation, unemployment, disability, veterans' disability, and military allowances.",
    },
    {
      title: "What a court may count",
      cite: "Form 14 directions, line 1",
      body: "Overtime, bonuses, second jobs, capital gains that keep coming, prizes, retained earnings and large job benefits, in whole or in part.",
    },
    {
      title: "What does not",
      cite: "Form 14 directions, line 1",
      body: "TANF, Medicaid, SSI, food stamps and other help based on income, disability benefits a child receives, and support for children not in this case.",
    },
    {
      title: "Self-employment",
      cite: "Form 14 directions, line 1",
      body: "Receipts, less the ordinary and necessary expenses of producing them. Depreciation and other expenses that are not cash may be left out.",
    },
    {
      title: "Income a parent could earn",
      cite: "Form 14 directions, line 1, Comment H",
      body: "A court can use what a parent would probably earn, looking at work history, skills, health, local jobs and whether a child needs that parent at home. A paying parent sentenced to six months or more is counted at actual income.",
    },
  ],
  sources: [
    "The math follows the court's Form 14, its 24 pages of directions, and its schedule, all updated December 30, 2025 and in force January 1, 2026. We read them on courts.mo.gov on December 29, 2026.",
    "Every schedule amount was copied from the court's file and checked by fingerprint.",
    "We found no official calculator to compare against, so this page says Being verified. The directions' own examples are part of our tests.",
    "Two of those examples print $1,040 for $7,000 a month and one child. The schedule in force says $1,131. This page uses the schedule.",
  ],
  limits: [
    "Children who live with different parents. The form is run once for each home and the difference is owed",
    "Support for someone who is not a parent",
    "The extra credit, up to 50%, a court can give for overnights",
    "Limits on what counts for other children when an order is being changed (lines 2a to 2c)",
    "The child care tax credit in the form is from the 2023 federal form. The federal credit has changed since",
  ],
};

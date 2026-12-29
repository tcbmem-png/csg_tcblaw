import type { StateGuide } from "@/components/state-pages/guide";
import { DE_EFFECTIVE_DATE } from "./calc";

export const DE_GUIDE: StateGuide = {
  code: "DE",
  name: "Delaware",
  cite: "Del. Fam. Ct. Civ. R. 500 to 510",
  scheduleEffectiveDate: DE_EFFECTIVE_DATE,
  intro:
    "Delaware uses the Melson formula, named for the judge who wrote it. It works by the month, on income before taxes. Each parent keeps enough to live on. Then the children's basic needs are covered. Then the children share in whatever each parent has left.",
  steps: [
    {
      title: "Start with gross income",
      cite: "Form 509, lines 1 to 4",
      body: "All income before taxes. Income that is not taxed counts for a quarter more. Union dues, required retirement, some retirement savings, disability insurance and alimony under an order come off.",
    },
    {
      title: "Leave each parent enough to live on",
      cite: "Form 509, line 5",
      body: "The first $1,600 a month is each parent's own. If a parent supports other children too, only 70% of what is left counts.",
    },
    {
      title: "Cover the children's basic needs",
      cite: "Form 509, lines 11 to 14; Rule 503",
      body: "$800 a month for one child in a home and $420 for each one more. A child who lives equally in both homes counts as half in each. Child care, some tuition, and half or three quarters of the health insurance premium are added. The parents split the total by share.",
    },
    {
      title: "Share the standard of living",
      cite: "Form 509, lines 15 to 18; Rule 504",
      body: "From what each parent has left, 12% goes to one child, 17% to two, 21% to three, and 2% more for each child after that. If a parent has more than $16,000 a month left, 30% of the extra comes off first.",
    },
    {
      title: "Credit what a parent already covers",
      cite: "Form 509, lines 20 to 22",
      body: "The children's costs in a parent's own home, and child care or insurance that parent pays, come off. Overnights lower support by 10% from 80 nights a year and 30% from 125.",
    },
    {
      title: "Set a ceiling and a floor",
      cite: "Form 509, lines 23, 24; Rule 506",
      body: "A parent is not ordered to pay more than half of the income left after their own needs, or 35% with children in three or more households. The least is $160 for one child and $240 for more, unless children live in both homes or the parent has a disability.",
    },
    {
      title: "Medical costs",
      cite: "Form 509i, line 25",
      body: "Costs insurance does not pay are split by share, in steps of 10% rounded toward half.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "Form 509i",
      body: "The amount is presumed right. A court can set another if the formula is not in the child's best interest or is unfair to a parent.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "Form 509i, line 1",
      body: "Wages, commissions, bonuses, overtime a parent is likely to keep getting, self-employment, Social Security disability and retirement, and most other income on a federal tax return.",
    },
    {
      title: "What does not",
      cite: "Form 509i, line 1",
      body: "SSI, adoption subsidies, and most repayments of work expenses. A second job may be left out, case by case.",
    },
    {
      title: "Income that is not taxed",
      cite: "Form 509i, line 2",
      body: "Veterans' benefits, military allowances and similar income count at 125%, to match what a taxed paycheck would be. Social Security does not get this increase.",
    },
    {
      title: "Self-employment",
      cite: "Form 509i, line 3",
      body: "A parent who shows self-employment tax was paid takes off 7% of that income. Wages and self-employment together count up to $15,375 a month.",
    },
    {
      title: "Income a parent could earn",
      cite: "Form 509i",
      body: "A parent without proof of income, or working less than they could by choice, can be treated as earning at least $2,390 a month.",
    },
  ],
  sources: [
    "The Family Court's 2026 calculation form (Form 509) and its instructions (Form 509i, Rev. 2/26) were read on December 29, 2026, with Family Court Civil Rules 503, 504 and 506.",
    "Every line is rounded to the whole dollar, as the instructions say.",
    "This page's math matches the Family Court's own spreadsheet, line by line, on all 80 made-up families we ran through its formulas.",
    "One line differs on purpose. The instructions count wages and self-employment together toward the $15,375 maximum for the 7% deduction. The spreadsheet leaves wages out. The page follows the instructions, which changes the result only when a self-employed parent makes more than that a month.",
  ],
  limits: [
    "Support asked for by someone who is not a parent, which uses 50% and one parent's income",
    "Payments on back support",
    "Military housing allowance above the Dover rate, which is capped",
    "Which second jobs, tuition or special costs a court will count",
  ],
};

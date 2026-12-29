import type { StateGuide } from "@/components/state-pages/guide";
import { AZ_EFFECTIVE_DATE } from "./calc";

export const AZ_GUIDE: StateGuide = {
  code: "AZ",
  name: "Arizona",
  cite: "Arizona Child Support Guidelines, A.R.S. § 25-320",
  scheduleEffectiveDate: AZ_EFFECTIVE_DATE,
  intro:
    "Arizona adds the parents' incomes together and looks up one amount for all the children. Each parent carries a share. Days with the children, and costs a parent already pays, come off that share.",
  steps: [
    {
      title: "Find each parent's adjusted income",
      cite: "Section II",
      body: "Start with monthly income before taxes. Subtract court-ordered spousal maintenance and child support a parent pays. Add maintenance a parent receives. A parent with other children at home subtracts the schedule's amount for them.",
    },
    {
      title: "Look up the basic amount",
      cite: "Section III.A",
      body: "Add the two adjusted incomes and use the closest row. The schedule runs from $750 to $30,000 a month together, for one to six children.",
    },
    {
      title: "Add for older children and real costs",
      cite: "Section III.B",
      body: "Children 12 or older add 10% for their part. Then add the children's health insurance, child care, and any schooling or special costs the court allows.",
    },
    {
      title: "Split it by income",
      cite: "Section IV",
      body: "Each parent's share matches their part of the combined income.",
    },
    {
      title: "Take off parenting time",
      cite: "Section V",
      body: "The parent with fewer days gets a set percentage off, from 2.5% at 20 days a year to 50% at 164 days or more. Under 20 days, nothing comes off. When children have different schedules, use the average.",
    },
    {
      title: "Take off what that parent already pays",
      cite: "Sections VI, X.A",
      body: "Insurance, child care and other costs that parent pays directly come off too. If the result falls below zero, the other parent pays the difference.",
    },
    {
      title: "Check the self-support reserve",
      cite: "Section VIII",
      body: "The paying parent should keep 80% of full-time minimum wage: $2,170 a month in 2027. If the award would cut into that, the court may lower it. The court looks at the other home before it does.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "Section IX",
      body: "The court orders a different amount when the guideline would be inappropriate or unjust, after weighing the child's best interests, with written findings. Parents can also agree to a different amount if the court approves.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "Section II.A",
      body: "Income from any source before deductions, including spousal maintenance received. Seasonal or uneven pay is averaged over the year.",
    },
    {
      title: "What does not",
      cite: "Section II.A",
      body: "Child support received, benefits based on need, benefits meant for a child, and a new spouse's income.",
    },
    {
      title: "Full-time work",
      cite: "Section II.A",
      body: "The court generally counts no more than full-time work. It presumes a parent can earn at least full-time minimum wage, and can decide otherwise. A parent in jail or prison is not treated as earning it.",
    },
    {
      title: "Self-employment",
      cite: "Section II.A",
      body: "Gross receipts, less ordinary and necessary business expenses and half of the self-employment tax.",
    },
  ],
  sources: [
    "The guidelines, effective January 1, 2022, were read on December 29, 2026. All 586 rows of the schedule were checked against the published copy.",
    "We ran 72 made-up families through the formulas in the court's own spreadsheet, version 2.2.1, that day. 71 matched to the dollar.",
    "The other one: a parent with under 20 days pays costs larger than their whole share. The spreadsheet stops at zero. The guidelines say the other parent pays the difference (Section X.A.2), so we show that.",
    "The spreadsheet's reserve check can cut too much when the parent with more time is the one paying. We compare the reserve with what that parent owes, as Section VIII says.",
    "Older children and parenting time: the guidelines' text takes the percentage from the basic amount alone. The spreadsheet, and one of the guidelines' own examples, add the older-child part first. We follow the spreadsheet and show the other figure when it differs.",
    "The reserve uses Arizona's minimum wage from January 1, 2027, $15.65 an hour.",
  ],
  limits: [
    "Some children living mostly with each parent. The court runs two worksheets and nets them (Section V.F)",
    "Extra tax adjustment to spousal maintenance (Section II.B)",
    "Social Security or other benefits paid for a child on a parent's record, which can be credited (Section X.B)",
    "Income a court would assign to a parent who could earn more",
    "Who claims the children on taxes (Section XI)",
    "An amount above $30,000 a month together, or for more than six children, which a parent can ask for",
  ],
};

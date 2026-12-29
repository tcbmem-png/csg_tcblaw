import type { StateGuide } from "@/components/state-pages/guide";
import { NC_SCHEDULE_EFFECTIVE_DATE } from "./schedule";

export const NC_GUIDE: StateGuide = {
  code: "NC",
  name: "North Carolina",
  cite: "N.C.G.S. § 50-13.4(c); AOC-A-162",
  scheduleEffectiveDate: NC_SCHEDULE_EFFECTIVE_DATE,
  intro:
    "North Carolina combines both parents' adjusted gross incomes, reads a basic obligation from the statewide schedule, and divides it by income share. The guidelines used here apply to cases heard on or after January 1, 2027. The result is a rebuttable presumption, and a court that departs from it makes written findings. Page numbers below are to the guidelines, form AOC-A-162, Rev. 1/27.",
  steps: [
    {
      title: "Start with each parent's gross income",
      cite: "AOC-A-162, pp. 3-4",
      body: "Gross income is actual income from any source, before deductions. Child support a parent actually pays under an existing order, a separation agreement or an established voluntary arrangement comes off. So does the parent's responsibility for other children living in that parent's home, which is the schedule amount for those children on that parent's income alone. Payments on arrears do not come off.",
    },
    {
      title: "Read the schedule",
      cite: "AOC-A-162, p. 4",
      body: "Add the two adjusted incomes and find the row for the number of children. Between two rows the amount is worked out proportionally. The schedule stops at $50,000 a month. Above that, the court sets support case by case.",
    },
    {
      title: "Add child care, health insurance and extraordinary expenses",
      cite: "AOC-A-162, pp. 4-5",
      body: "Reasonable child care costs due to employment or job search and the children's part of health insurance premiums are added and divided by income share. A court can add other extraordinary expenses, such as schooling for a child's particular needs or transportation between homes, when it finds them reasonable, necessary and in the child's best interest.",
    },
    {
      title: "Worksheet A: one parent has primary custody",
      cite: "AOC-A-162, p. 5; Worksheet A, AOC-CV-627",
      body: "Used when the children live with one parent 243 nights or more. The other parent owes that parent's share of the total, less what that parent pays directly for the expenses above.",
    },
    {
      title: "Check the shaded area",
      cite: "AOC-A-162, p. 2",
      body: "The schedule shades the incomes where a paying parent has little left after basic needs, set from a reserve of $1,330 a month. If the paying parent's own income is in the shaded area, support is the schedule amount on that income alone, and child care and insurance are left out. The shading runs to $2,000 a month for one child, $2,500 for two, $2,900 for three, $3,200 for four, $3,550 for five and $3,850 for six. Under $1,600, the minimum order is $100 a month unless the court deviates.",
    },
    {
      title: "Worksheet B: shared custody",
      cite: "AOC-A-162, pp. 5-6; Worksheet B, AOC-CV-628",
      body: "Used when the child lives with each parent at least 123 nights a year and each parent covers the child's expenses during that time. The basic obligation is multiplied by 1.5. Each parent's share is applied to the part of the year spent with the other parent, and the parent with the higher amount pays the difference. The shaded area does not apply.",
    },
    {
      title: "Uninsured medical costs",
      cite: "AOC-A-162, p. 5",
      body: "The schedule already includes $250 per child per year in uninsured medical and dental costs. A court may divide costs above that between the parents. They come up as they come up, so the calculator does not ask for them.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "N.C.G.S. § 50-13.4(c)",
      body: "A court can deviate when it finds that the guideline amount would not meet, or would exceed, the child's reasonable needs considering each parent's ability to pay, or would otherwise be unjust or inappropriate.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "AOC-A-162, p. 3",
      body: "Income from any source, including wages, self-employment, rent, retirement and pensions, interest, trusts, annuities, capital gains, Social Security, workers' compensation, unemployment and disability benefits, gifts, prizes, and alimony or maintenance from someone who is not a party to the case.",
    },
    {
      title: "What does not",
      cite: "AOC-A-162, p. 3",
      body: "Means-tested public assistance such as TANF and Supplemental Security Income, adoption assistance, and amounts an employer pays directly for insurance or retirement that are not withheld from pay. The income of a new spouse is not counted.",
    },
    {
      title: "Irregular or one-time income",
      cite: "AOC-A-162, p. 3",
      body: "A court may average it over a period of time, or order a percentage of it as support.",
    },
    {
      title: "Self-employment and rental income",
      cite: "AOC-A-162, p. 3",
      body: "Gross receipts less ordinary and necessary business expenses. Accelerated depreciation is not an allowed expense. A company car, free housing or reimbursed meals count when they are significant and lower personal living costs.",
    },
    {
      title: "Potential income",
      cite: "AOC-A-162, p. 3",
      body: "A court may use potential income when it finds that voluntary unemployment or underemployment comes from bad faith or a deliberate effort to keep support down. It may not for a parent who is physically or mentally incapacitated.",
    },
    {
      title: "Benefits paid for a child",
      cite: "AOC-A-162, p. 3",
      body: "Social Security or veterans' benefits a child receives because of a parent's disability or retirement count as that parent's income, and come off that parent's support when they are paid to the other parent. The calculator does not take that credit.",
    },
    {
      title: "Alimony paid",
      cite: "AOC-A-162, p. 4",
      body: "It is not subtracted from the paying parent's income. A court may consider it as a reason to vary from the final amount.",
    },
  ],
  sources: [
    "The schedule and rules come from the North Carolina Child Support Guidelines, AOC-A-162, Rev. 1/27, effective January 1, 2027, read on nccourts.gov on December 29, 2026.",
    "All 969 schedule rows were read out of the official PDF by program and match this calculator's copy exactly. The shaded area was read from the shading in the same file.",
    "The line order follows the court's Worksheets A and B, AOC-CV-627 and AOC-CV-628, in their January 2019 versions, checked against the 2027 text.",
    "The test cases are worked by hand. We have not found an official calculator on the 2027 schedule yet, so the results have not been compared with one.",
    "The guidelines do not say what happens when a paying parent's income is between the last shaded row and the next row. This calculator treats the shading as ending at the last shaded row.",
  ],
  limits: [
    "Split custody, Worksheet C, AOC-CV-629",
    "Combined income above $50,000 a month",
    "Benefits paid to a child because of a parent's disability or retirement",
    "Cases heard before January 1, 2027, which use the 2023 guidelines",
    "Fill in the court's worksheet forms",
  ],
};

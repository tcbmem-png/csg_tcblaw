import type { StateGuide } from "@/components/state-pages/guide";
import { SC_SCHEDULE_EFFECTIVE_DATE } from "./schedule";

export const SC_GUIDE: StateGuide = {
  code: "SC",
  name: "South Carolina",
  cite: "S.C. Code Regs. 114-4710 to 114-4750",
  scheduleEffectiveDate: SC_SCHEDULE_EFFECTIVE_DATE,
  intro:
    "South Carolina combines both parents' gross incomes, reads a basic obligation from the statewide schedule, and divides it by income share. The guideline amount is the amount to be awarded unless a court makes specific written findings for a different one.",
  steps: [
    {
      title: "Start with each parent's gross income",
      cite: "Regs. 114-4720(A)(2), (7), (8)",
      body: "Gross income is income from any source, before taxes. Alimony between these two parents comes off the income of the parent who pays it and goes onto the income of the one who receives it. Alimony or child support actually paid under another court order comes off too.",
    },
    {
      title: "Credit other children at home",
      cite: "Regs. 114-4720(A)(9)",
      body: "A parent with other natural or adopted children at home gets a credit: 75 percent of the schedule amount for those children, on that parent's income alone. Stepchildren do not count unless a court order makes the parent legally responsible for them. Enter the number of children and the calculator works out the credit.",
    },
    {
      title: "Read the schedule",
      cite: "Regs. 114-4720(A)(10), 114-4710(A)(2)-(3)",
      body: "Add the two incomes and find the row for the number of children. For incomes between two rows, this follows the state's calculator and uses the nearest row. The schedule runs from $750 to $40,000 a month. Below $750, a court decides case by case, ordinarily at least $100 a month. Above $40,000, a court decides case by case.",
    },
    {
      title: "Add insurance, regular medical costs and child care",
      cite: "Regs. 114-4720(A)(12)-(14)",
      body: "The children's part of a health premium, extraordinary medical costs that come up regularly, and child care due to work or a job search are added and divided by income share.",
    },
    {
      title: "Net out the child care tax credit",
      cite: "Regs. 114-4720(A)(14)",
      body: "When the residential parent's gross income is above a set line, child care is reduced to reflect the tax credit: by 27 percent of the cost, up to $68 for one child or $135 for two or more. The line is $3,200 a month for one child, $4,600 for two, $6,000 for three, $6,785 for four, $7,650 for five and $8,400 for six.",
    },
    {
      title: "Worksheet A: one parent has primary custody",
      cite: "Regs. 114-4720(A)(15)",
      body: "The paying parent owes that parent's share of the total, less what that parent pays directly for the expenses above.",
    },
    {
      title: "Check the shaded area",
      cite: "Regs. 114-4720(A)(11)",
      body: "The schedule shades the incomes where a paying parent has little left, set from a reserve of $1,010.50 a month. If the paying parent's own income is in the shaded area, support is read on that income alone, with no insurance or child care. The shading runs to $1,300 a month for one child, $1,500 for two, $1,700 for three, $1,800 for four, $1,950 for five and $2,050 for six.",
    },
    {
      title: "Worksheet C: shared custody",
      cite: "Regs. 114-4730(A)",
      body: "A court may use this when each parent has more than 109 court-ordered nights a year and both contribute to expenses. The basic obligation is multiplied by 1.5. Each parent's share is applied to the part of the year spent with the other parent, and the two are offset. From 110 to 128 nights, the amount steps down from Worksheet A toward Worksheet C.",
    },
    {
      title: "Uninsured medical costs",
      cite: "Regs. 114-4720(A)(12)",
      body: "The schedule already includes $250 per child per year in uninsured medical costs. Reasonable costs above that are divided by income share as they come up.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "Regs. 114-4710(B)",
      body: "Listed reasons include education costs, property division, consumer debts, more than six children, extraordinary medical or travel costs, mandatory retirement and union fees, a child's own significant income, a large gap between the parents' incomes, alimony, and an agreement of the parties. The court makes written findings.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "Regs. 114-4720(A)(2)",
      body: "Wages, commissions, royalties, bonuses, rents less allowable business expenses, dividends, severance, pensions, interest, trusts, annuities, capital gains, Social Security, workers' compensation, unemployment, veterans' benefits and alimony. A court may also count what an asset could earn.",
    },
    {
      title: "What does not",
      cite: "Regs. 114-4720(A)(3)",
      body: "Means-tested public assistance such as TANF, SSI and food stamps, income of other household members, and in-kind income. A company car, free housing or reimbursed meals from self-employment or a business count when they are significant and lower personal living costs.",
    },
    {
      title: "Self-employment",
      cite: "Regs. 114-4720(A)(4)",
      body: "Gross receipts less ordinary and necessary expenses, including the employer's share of FICA. Accelerated depreciation and investment tax credits are added back.",
    },
    {
      title: "Potential income",
      cite: "Regs. 114-4720(A)(5)",
      body: "A court that finds a parent voluntarily unemployed or underemployed uses potential income. It looks at work history, skills, health, the local job market and other circumstances. It may not make that finding when incarceration prevents employment.",
    },
    {
      title: "Proof of income",
      cite: "Regs. 114-4720(A)(6)",
      body: "Ordinarily the financial declaration required by the Family Court rules. Pay stubs, employer statements, business receipts, tax returns and sworn testimony can support it.",
    },
  ],
  sources: [
    "The schedule comes from the Department of Social Services' guidelines booklet, Booklet 2819 (Nov. 24), 2024 Edition, read on dss.sc.gov on December 29, 2026. All 786 rows were read out of the PDF by program and match this calculator's copy exactly.",
    "The rules come from S.C. Code Regs. 114-4710 to 114-4750, as amended effective February 23, 2024.",
    "We ran 83 made-up families through the state's own calculator on December 29, 2026. This one matches 72 of them to within a cent. The other 11 differ for the two reasons below.",
    "Low-income difference, on purpose: the regulation says support \"must be calculated using the obligor's income only\" when that income is in the shaded area. The state's calculator does not do this. This one does.",
    "Child care difference, on purpose: this calculator counts alimony received as part of the residential parent's gross income when it checks the child care line, because the regulation defines gross income that way. The state's calculator leaves it out of that check.",
    "The regulation does not settle how to read incomes between rows or how to round. This follows the state's calculator: the nearest $50 row, and income shares to a tenth of a percent.",
    "For 110 to 128 nights, the regulation divides by 18 and so does the state's calculator. The booklet's printed table divides by 19. This uses 18. At 128 nights itself the regulation's text would use Worksheet C in full; this follows the state's calculator.",
  ],
  limits: [
    "Split custody",
    "Custody with someone other than a parent",
    "Combined income above $40,000 a month",
    "The actual child care tax credit from a tax return, which a court can use in place of the formula",
    "The self-support reserve with shared custody",
    "Fill in the court's worksheet forms",
  ],
};

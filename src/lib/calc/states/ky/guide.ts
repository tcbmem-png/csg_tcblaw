import type { StateGuide } from "@/components/state-pages/guide";
import { KY_SCHEDULE_EFFECTIVE_DATE } from "./schedule";

export const KY_GUIDE: StateGuide = {
  code: "KY",
  name: "Kentucky",
  cite: "KRS 403.211 to 403.2122",
  scheduleEffectiveDate: KY_SCHEDULE_EFFECTIVE_DATE,
  intro:
    "Kentucky combines both parents' adjusted gross incomes, reads an obligation from the table in the statute, and divides it by income share. The result is a rebuttable presumption. A court that orders a different amount has to make a finding that says why. Each step below names the section that authorizes it.",
  steps: [
    {
      title: "Start with each parent's gross income",
      cite: "KRS 403.212(3)(b), (i)",
      body: "Gross income is income from any source, before taxes. Three things come off first, to the extent they are actually paid: maintenance, support under an order for prior-born children, and support for other prior-born children the parent is legally responsible for.",
    },
    {
      title: "Read the table",
      cite: "KRS 403.212(9)",
      body: "Add the two adjusted incomes and find the row for the number of children. The table runs in $100 steps from $0 to $30,000 a month, with one column for six or more children. The statute does not say what to do between rows. The Commonwealth's calculator uses the nearest row, and $50 goes up, so this one does too.",
    },
    {
      title: "Divide it by income share",
      cite: "KRS 403.212(5)(a)",
      body: "Each parent's share is that parent's part of the combined income, taken here to a tenth of a percent, as the Commonwealth's calculator does. The minimum is $60 a month.",
    },
    {
      title: "Check the self-support reserve",
      cite: "KRS 403.212(5)(b), (c)",
      body: "A paying parent with adjusted income at or under $1,100 with one child, $1,300 with two, $1,400 with three, $1,500 with four or five, or $1,600 with six or more is also run through the table on that income alone. The lower amount is the one owed.",
    },
    {
      title: "Add child care and health coverage",
      cite: "KRS 403.211(6), (7)",
      body: "Reasonable and necessary child care for work, job search or education, and the cost of the children's health coverage, are divided by income share on top of the table amount. A parent who pays a cost directly is credited for it.",
    },
    {
      title: "Check for the shared parenting time credit",
      cite: "KRS 403.2122",
      body: "From 88 days a year, the paying parent's amount drops by a percentage of the full table amount: 15 percent at 88 to 115 days, 20.5 at 116 to 129, 25 at 130 to 142, 30.5 at 143 to 152, 36 at 153 to 162, 42 at 163 to 172, 48.5 at 173 to 181, and 50 at 182 to 182.5. A day is more than 12 consecutive hours in a 24-hour period. At equal time, the parent with the higher income is the one who pays. The credit and the self-support reserve are not combined. The lower result applies.",
    },
    {
      title: "Uninsured medical costs",
      cite: "KRS 403.211(9), (10)",
      body: "Unless the parents agree otherwise, the first $250 a year is covered by the parent who carries the children's health insurance. Uninsured costs above that are divided by income share as they come up. They are not part of the monthly amount, so the calculator does not ask for them.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "KRS 403.211(2), (3)",
      body: "The statute lists a child's extraordinary medical, dental, educational or special needs, a parent's own extraordinary needs, the child's own resources, combined income above the table, an informed agreement between the parents, a parent not keeping to the time-sharing schedule, and similar extraordinary factors.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "KRS 403.212(3)(b)",
      body: "Income from any source, including wages, retirement and pensions, commissions, bonuses, dividends, severance, interest, trust income, annuities, capital gains, Social Security, workers' compensation, unemployment and disability benefits, Supplemental Security Income, gifts, prizes, and alimony or maintenance received.",
    },
    {
      title: "What does not",
      cite: "KRS 403.212(3)(b); KRS 403.211(16)",
      body: "Means-tested public assistance and food stamps. Money a child receives because of a parent's disability is not income to either parent. It is credited against that parent's support.",
    },
    {
      title: "Self-employment and rental income",
      cite: "KRS 403.212(3)(c)",
      body: "Gross receipts less ordinary and necessary expenses. Straight-line depreciation is the only kind allowed. Company cars, free housing, reimbursed meals and similar benefits count when they are significant and lower personal living costs.",
    },
    {
      title: "Support for prior-born children",
      cite: "KRS 403.212(3)(i)",
      body: "Support paid under an order for prior-born children is subtracted to the extent it is paid. For a prior-born child living with the parent, the deduction is what the guidelines would give for that child. Enter either figure on the second income line, with any maintenance paid.",
    },
    {
      title: "Potential income",
      cite: "KRS 403.212(3)(e)",
      body: "A court can use potential income for a parent it finds voluntarily unemployed or underemployed. It cannot for a parent who is incarcerated, who is physically or mentally incapacitated, or who is caring for a child of the parents age three or younger.",
    },
    {
      title: "One parent with all of the income",
      cite: "KRS 403.211(7)(b)",
      body: "A parent with 100 percent of the combined income subtracts the health premiums that parent pays from gross income. The calculator does this when the other parent's income is zero.",
    },
  ],
  sources: [
    "The table and rules were read from KRS 403.212, effective July 1, 2025, and KRS 403.211 and 403.2122, effective July 15, 2024, on December 29, 2026.",
    "The results were compared with the Commonwealth's own child support calculator on December 29, 2026: 42 made-up families, each matching to within a cent. Another 34 table amounts were read back through it and match.",
    "The statute is silent on reading between table rows and on rounding income shares. Both follow the Commonwealth's calculator.",
    "Where the shared time credit is larger than a parent's share, the Commonwealth's calculator has the other parent pay the difference. For a parent under the self-support reserve it shows a negative figure instead. This calculator shows zero there.",
    "One difference: when a parent with no income pays the children's premium, the Commonwealth's calculator leaves the premium out. KRS 403.211(7)(a) divides it by income share, so this one includes it.",
  ],
  limits: [
    "Split custody, where each parent has a different child (KRS 403.212(8))",
    "Combined income above $30,000 a month, where the amount is up to the court (KRS 403.212(7)); the $30,000 row is shown",
    "Finding whether child care is reasonable and necessary, or whether coverage is reasonable in cost and accessible",
    "Fill in the child support obligation worksheet",
  ],
};

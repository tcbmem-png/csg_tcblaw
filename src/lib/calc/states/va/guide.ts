import type { StateGuide } from "@/components/state-pages/guide";
import { VA_SCHEDULE_EFFECTIVE_DATE } from "./schedule";

export const VA_GUIDE: StateGuide = {
  code: "VA",
  name: "Virginia",
  cite: "Va. Code § 20-108.2",
  scheduleEffectiveDate: VA_SCHEDULE_EFFECTIVE_DATE,
  intro:
    "Virginia combines both parents' gross incomes, reads a basic obligation from the schedule in the Code, and divides it by income share. The result is presumed correct. A court can order a different amount only with written findings. Each step below names the subsection that authorizes it.",
  steps: [
    {
      title: "Start with each parent's gross income",
      cite: "Va. Code § 20-108.2(C)",
      body: "Gross income is income from all sources. Spousal support paid under an order or written agreement, half of self-employment tax, and support actually paid for other children under an order or agreement come off first.",
    },
    {
      title: "Read the schedule",
      cite: "Va. Code § 20-108.2(B)",
      body: "Add the two incomes and find the row for the number of children. Between two rows the amount is worked out proportionally. Above $42,500 a month, a percentage of the excess is added: 2.6 percent for one child, 3.4 for two, 3.8 for three, 4.2 for four, 4.6 for five, 5.0 for six.",
    },
    {
      title: "Add health care and child care",
      cite: "Va. Code § 20-108.2(E), (F), (G)(1)",
      body: "The children's share of health, vision and dental premiums, and the custodial parent's work-related child care, are added to the schedule amount. The total is divided by income share. The noncustodial parent is credited for premiums that parent pays directly.",
    },
    {
      title: "Check for shared custody",
      cite: "Va. Code § 20-108.2(G)(3)",
      body: "When each parent has the child more than 90 days a year, the schedule amount is multiplied by 1.4. Each parent's income share is applied to the part that matches the other parent's days, and the two amounts are offset. If the sole custody amount is lower, the lower amount applies. A day is 24 hours. An overnight of less than 24 hours is presumed to count as half a day for each parent.",
    },
    {
      title: "Check the minimum",
      cite: "Va. Code § 20-108.2(B)",
      body: "In a sole custody case the presumed minimum is $68 a month. A court may go lower for a parent at or under 150 percent of the federal poverty level who shows no ability to pay. Some parents are exempt, including those medically verified as totally and permanently disabled with no evidence of potential to pay.",
    },
    {
      title: "Uninsured medical and dental costs",
      cite: "Va. Code § 20-108.2(D)",
      body: "Reasonable and necessary unreimbursed medical and dental expenses are paid in proportion to income as they come up. They are never added to the monthly amount, so the calculator does not ask for them. The income shares it shows are the split.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "Va. Code § 20-108.1(B)",
      body: "The Code lists fifteen factors, among them support for other family members, visitation travel, imputed income, a child's special needs, and a written agreement. The finding must state the guideline amount and why the order differs.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "Va. Code § 20-108.2(C)",
      body: "All income from all sources, including wages, commissions, bonuses, dividends, severance, pensions, interest, trust income, capital gains, Social Security, workers' compensation, unemployment, disability and veterans' benefits, spousal support received, rental income, gifts and prizes.",
    },
    {
      title: "What does not",
      cite: "Va. Code § 20-108.2(C)(1)-(4)",
      body: "Public assistance, Supplemental Security Income, child support received, and second-job income earned to pay down a child support arrearage under an order.",
    },
    {
      title: "Self-employment and rental income",
      cite: "Va. Code § 20-108.2(C)",
      body: "Reasonable business expenses come off first, and the parent claiming them has to prove them. For rental property, acquisition cost, depreciation and mortgage principal are not deductible. Half of self-employment tax is subtracted.",
    },
    {
      title: "Support for other children",
      cite: "Va. Code § 20-108.2(C)",
      body: "Support actually paid under an order or written agreement for other children is presumed deductible. For another child living in a parent's home, the presumed deduction is the schedule amount for that child on that parent's income alone. Enter either figure on the second income line.",
    },
    {
      title: "Imputed income",
      cite: "Va. Code § 20-108.1(B)(3)",
      body: "A court may impute income to a parent who is voluntarily unemployed or underemployed. It may not do so for a custodial parent when a child is not in school, child care is not available, and its cost is not in the calculation. Incarceration for 180 or more days in a row is not voluntary unemployment.",
    },
  ],
  sources: [
    "The schedule and rules were read from the Code of Virginia on law.lis.virginia.gov on December 29, 2026, with history through 2025, c. 702.",
    "All 844 schedule rows were checked against the Code page by column totals.",
    "The $68 minimum is the figure the Virginia Department of Social Services publishes. The Code calls it the statutory minimum.",
    "Virginia does not publish an official online calculator that we could find, so this one has not been matched against a state tool. Its test cases are worked by hand from the Code, and the shared custody formula reproduces a worksheet the Division of Child Support Enforcement showed the Guidelines Review Panel in 2017.",
  ],
  limits: [
    "Split custody, where each parent has primary custody of a different child (§ 20-108.2(G)(2))",
    "Different shared schedules for different children (§ 20-108.2(G)(4) to (6))",
    "Finding whether the poverty-level exceptions apply",
    "Fill in the court's worksheet forms",
  ],
};

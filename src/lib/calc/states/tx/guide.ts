import type { StateGuide } from "@/components/state-pages/guide";
import { TX_EFFECTIVE_DATE } from "./calc";

export const TX_GUIDE: StateGuide = {
  code: "TX",
  name: "Texas",
  cite: "Tex. Fam. Code ch. 154",
  scheduleEffectiveDate: TX_EFFECTIVE_DATE,
  intro:
    "Texas looks at one parent's income: the parent who pays. It takes a percentage of that parent's monthly net resources, set by the number of children. Each step below names the section that authorizes it.",
  steps: [
    {
      title: "Start with the paying parent's gross resources",
      cite: "Tex. Fam. Code §§ 154.061, 154.062(b)",
      body: "Add up the paying parent's income from all sources, on a yearly basis where that is feasible, and divide by twelve.",
    },
    {
      title: "Subtract taxes",
      cite: "Tex. Fam. Code §§ 154.061(b), 154.062(d)(1)-(3)",
      body: "Social Security tax, state income tax, and federal income tax come off. Federal tax is figured for a single person with the standard deduction, whatever the parent's real filing status. The Attorney General publishes tax charts each year for this step.",
    },
    {
      title: "Subtract the other allowed items",
      cite: "Tex. Fam. Code § 154.062(d)(4)-(6)",
      body: "Union dues, and the cost of health and dental insurance or cash medical support ordered for the children. A mandatory retirement contribution counts only when the parent pays no Social Security tax. The result is monthly net resources.",
    },
    {
      title: "Apply the percentage",
      cite: "Tex. Fam. Code § 154.125(b), (c)",
      body: "20 percent for one child, 25 for two, 30 for three, 35 for four, 40 for five. For six or more, not less than the amount for five. When net resources are under $1,000 a month, each percentage is five points lower.",
    },
    {
      title: "Stop at the limit",
      cite: "Tex. Fam. Code §§ 154.125(a), (a-1), 154.126",
      body: "The percentages apply to the first $11,700 of monthly net resources, the figure in effect since September 1, 2025. Above that, a court may order more based on the parties' income and the child's proven needs. The limit changes every six years.",
    },
    {
      title: "Account for other children",
      cite: "Tex. Fam. Code §§ 154.128, 154.129",
      body: "When the paying parent has a legal duty to support children outside this case, the percentage is lower. The Code gives the computation and a table of the results. Past seven children the calculator uses the computation.",
    },
    {
      title: "Add medical and dental support",
      cite: "Tex. Fam. Code §§ 154.181-154.183",
      body: "If the other parent carries the children's insurance, the paying parent pays back the cost as additional support, up to 9 percent of gross for health and 1.5 percent for dental.",
    },
    {
      title: "Subtract the child's benefits",
      cite: "Tex. Fam. Code §§ 154.132, 154.133",
      body: "Benefits the child draws because of the paying parent's disability or old-age Social Security come off the guideline amount.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "Tex. Fam. Code §§ 154.123, 154.130",
      body: "The guideline amount is presumed right. The Code lists seventeen factors a court weighs before ordering something else, including time with the child, child care costs, the other parent's resources, and travel. An order that varies from the guideline must say why.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "Tex. Fam. Code § 154.062(b)",
      body: "Wages, commissions, overtime, tips and bonuses, interest, dividends and royalties, self-employment income, net rent, severance, retirement, pensions, trust income, annuities, capital gains, Social Security other than SSI, most VA disability benefits, unemployment, workers' compensation, gifts and prizes, spousal maintenance and alimony.",
    },
    {
      title: "What does not",
      cite: "Tex. Fam. Code § 154.062(c)",
      body: "Return of principal or capital, accounts receivable, TANF and other federal public assistance, and foster care payments.",
    },
    {
      title: "Self-employment",
      cite: "Tex. Fam. Code § 154.065",
      body: "Income from a proprietorship, partnership, joint venture, close corporation or contract work, less ordinary and necessary expenses. A court may leave out depreciation, tax credits, or other business expenses it finds inappropriate for child support. The state's tax charts say not to use them for owners of pass-through entities, so enter that parent's own tax figure.",
    },
    {
      title: "Rent",
      cite: "Tex. Fam. Code § 154.062(b)(4)",
      body: "Rent after operating expenses and mortgage payments. Depreciation does not come off.",
    },
    {
      title: "Shared insurance plans",
      cite: "Tex. Fam. Code § 154.062(e)",
      body: "If the plan covers other minor children too, divide the cost by the number of children covered and count the share for the children in this case.",
    },
    {
      title: "Earning less than possible",
      cite: "Tex. Fam. Code § 154.066",
      body: "If the paying parent is intentionally unemployed or underemployed, a court may use earning potential. Incarceration may not be treated as intentional unemployment.",
    },
    {
      title: "No proof of income",
      cite: "Tex. Fam. Code § 154.068",
      body: "With no evidence of a parent's resources, the court presumes a 40-hour week at the federal minimum wage, $1,256.67 a month. That presumption does not apply to a parent who is jailed under an order of more than 90 days.",
    },
  ],
  sources: [
    "The percentages and rules were read from Texas Family Code chapter 154 on December 29, 2026.",
    "Every cell of both § 154.129 tables is checked by an automated test.",
    "Taxes use 2027 figures: Rev. Proc. 2026-35 and the 2027 Social Security wage base of $192,300. The Attorney General's own calculator was already using them on December 29, 2026.",
    "We ran 26 cases through the Attorney General's calculator that day, and the support amount matched to the cent in every one.",
    "The state's tool covers one source of income and insurance carried by the paying parent. Insurance paid back to the other parent, benefits paid to the child, and other income are worked from the Code and have not been matched to a state tool.",
  ],
  limits: [
    "Decide a child's proven needs when net resources are over $11,700",
    "Set the amount of cash medical support when no insurance is available",
    "Split uninsured medical costs (§ 154.183(c))",
    "Weigh the § 154.123 factors, including time with the child",
    "Compute taxes for owners of pass-through entities or for income that is taxed in a special way",
  ],
};

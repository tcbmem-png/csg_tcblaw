import type { StateGuide } from "@/components/state-pages/guide";
import { NY_EFFECTIVE_DATE } from "./calc";

export const NY_GUIDE: StateGuide = {
  code: "NY",
  name: "New York",
  cite: "Family Court Act § 413; Domestic Relations Law § 240(1-b)",
  scheduleEffectiveDate: NY_EFFECTIVE_DATE,
  intro:
    "New York adds both parents' incomes, takes a percentage set by the number of children, and divides that amount in proportion to income. The noncustodial parent pays their share. A court can order a different amount when the result would be unjust or inappropriate, and it writes down why.",
  steps: [
    {
      title: "Find each parent's income",
      cite: "FCA § 413(1)(b)(5)",
      body: "Start with yearly income before taxes. Subtract Social Security and Medicare tax, New York City or Yonkers income tax, maintenance paid, court-ordered support paid for other children, public assistance, SSI, and unreimbursed work expenses. Federal and state income tax are not subtracted.",
    },
    {
      title: "Add the two together",
      cite: "FCA § 413(1)(c)(1)",
      body: "The total is the combined parental income.",
    },
    {
      title: "Apply the percentage",
      cite: "FCA § 413(1)(b)(3), (c)(2)",
      body: "17 percent for one child, 25 for two, 29 for three, 31 for four, and no less than 35 for five or more. The percentage applies to combined income up to $193,000, the amount in effect since March 1, 2026.",
    },
    {
      title: "Divide by income",
      cite: "FCA § 413(1)(c)(2), (f)",
      body: "Each parent's share is their part of the combined income. The noncustodial parent pays their share.",
    },
    {
      title: "Income above $193,000",
      cite: "FCA § 413(1)(c)(3)",
      body: "For combined income above that amount, the court uses the percentage, the factors in paragraph (f), or both. The calculator stops at $193,000 unless you ask it to go on, and shows both numbers.",
    },
    {
      title: "Low income",
      cite: "FCA § 413(1)(d)",
      body: "If paying would leave the noncustodial parent below the poverty level for one person ($15,960 in 2026), the amount is $25 a month, unless the court finds that unjust. If it would leave them above that but below the self-support reserve ($21,546), the amount is $50 a month or their income minus the reserve, whichever is greater. Child care, health and education costs are then up to the court.",
    },
    {
      title: "Add child care and health insurance",
      cite: "FCA § 413(1)(c)(4), (5)",
      body: "Child care that lets the custodial parent work or study, and the children's health insurance, are divided in proportion to income. The noncustodial parent's share is added. If the noncustodial parent pays the premium, the other parent's share is subtracted. Health costs insurance does not cover are divided the same way.",
    },
    {
      title: "Shared time",
      cite: "Bast v. Rossoff, 91 N.Y.2d 723 (1998); Baraby v. Baraby, 250 A.D.2d 201 (3d Dep't 1998)",
      body: "New York has no formula that lowers support for time spent with the child. The parent with the children most of the time is the custodial parent. When time is equal, courts treat the parent with the larger share of the obligation as the noncustodial parent. A court can still adjust the result.",
    },
    {
      title: "Reasons to order a different amount",
      cite: "FCA § 413(1)(f)",
      body: "Both parents' and the child's resources, the child's health and needs, the standard of living the child would have had, taxes, nonmonetary contributions, a parent's education, one parent earning much less than the other, other children, the cost of visits, and anything else the court finds relevant.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "FCA § 413(1)(b)(5)(i)-(iii)",
      body: "Gross income as it should appear on the most recent federal tax return, plus investment income, pay put off by choice, workers' compensation, disability, unemployment, Social Security, veterans and retirement benefits, fellowships, annuities, and maintenance received from the other parent.",
    },
    {
      title: "What is subtracted",
      cite: "FCA § 413(1)(b)(5)(vii)",
      body: "Unreimbursed employee business expenses that do not lower personal costs, maintenance paid, child support actually paid under an order or written agreement for other children, public assistance, SSI, New York City or Yonkers income tax, and FICA tax actually paid.",
    },
    {
      title: "Self-employment",
      cite: "FCA § 413(1)(b)(5)(vi)",
      body: "Depreciation beyond the straight-line amount is added back, and so are entertainment and travel deductions that lower personal costs.",
    },
    {
      title: "Income a court may assume",
      cite: "FCA § 413(1)(b)(5)(iv), (v)",
      body: "A court may count other resources, such as perks, fringe benefits, or money from family and friends, and may impute income when a parent cut their income to avoid support. It looks at the parent's own circumstances and makes written findings. Incarceration is not voluntary unemployment.",
    },
  ],
  sources: [
    "The rule is Family Court Act § 413 on the New York Senate's site, read on December 29, 2026. Its text was last revised October 4, 2024.",
    "The $193,000 amount, the poverty level and the self-support reserve come from the state's Child Support Standards Chart, LDSS 4515, released March 1, 2026.",
    "We checked 110 amounts printed on that chart, at 22 incomes from $16,200 to $150,000, for one child through five. All match.",
    "The chart covers one parent's income. The two-parent, child care and insurance steps are worked by hand from the statute. The court system's online calculator asks for both parties' names, so we did not run it.",
    "The low-income order of steps follows the court system's Child Support Worksheet, form UD-8(3).",
  ],
  limits: [
    "Working out maintenance between the parents, which changes both incomes",
    "Split custody, where each parent has different children most of the time",
    "Health costs insurance does not cover, and education costs",
    "Cash medical support when the child has Medicaid or Child Health Plus",
    "Adjustments under paragraph (f)",
  ],
};

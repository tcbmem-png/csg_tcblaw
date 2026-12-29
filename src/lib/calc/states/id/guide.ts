import type { StateGuide } from "@/components/state-pages/guide";
import { ID_EFFECTIVE_DATE } from "./calc";

const S = "I.R.F.L.P. 120";

export const ID_GUIDE: StateGuide = {
  code: "ID",
  name: "Idaho",
  cite: "Idaho R. Fam. Law P. 120",
  scheduleEffectiveDate: ID_EFFECTIVE_DATE,
  intro:
    "Idaho adds the parents' incomes together, before taxes, and takes a percentage that shrinks as income grows. Each parent carries a share equal to their share of the income.",
  steps: [
    {
      title: "Find each parent's Guidelines Income",
      cite: `${S}(e), (f)`,
      body: "Start with gross income from any source. Subtract support this parent pays for other children or a former spouse, alimony ordered in this case, and an amount for the parent's other children living at home.",
    },
    {
      title: "Apply the percentages",
      cite: `${S}(i)(1)`,
      body: "Add the two incomes for the year. Each band of income has its own percentage. For one child it is 18 percent of the first $10,000, 17 percent of the next, and so on down to 5 percent. The rule rounds each band to the dollar.",
    },
    {
      title: "Split it by income",
      cite: `${S}(i)(3)`,
      body: "When one parent has 25 percent of the overnights or less, that parent pays their share of the amount.",
    },
    {
      title: "Shared custody",
      cite: `${S}(i)(4)`,
      body: "When each parent has the child more than 25 percent of the overnights, multiply the amount by 1.5. Each parent's share is multiplied by the other parent's part of the year, and the smaller comes off the larger. No one pays more than they would with every child in the other home.",
    },
    {
      title: "Split custody",
      cite: `${S}(i)(6)`,
      body: "When each parent has at least one child, divide the amount by the number of children. An equal number in each home counts 1.5 times. Each parent owes their share for the children in the other home, and the smaller comes off the larger.",
    },
    {
      title: "Low income",
      cite: `${S}(c)(4)`,
      body: "Support should rarely be zero. The rule presumes at least $50 a month for each child. When the paying parent earns under $800 a month, the court looks at both parents' income and living expenses.",
    },
    {
      title: "Costs on top",
      cite: `${S}(g)`,
      body: "Work-related child care, health insurance and uncovered medical bills can be shared by income, usually paid straight between the parents. The court also looks at travel costs and at who claims the child on their taxes.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}(b)(3)`,
      body: "A court may order a different amount if the evidence shows this one is inappropriate. It must state the Guidelines amount and its reasons.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}(e)(1)(A)`,
      body: "Income from any source, before taxes: wages, commissions, bonuses, dividends, pensions, interest, Social Security, workers' compensation, unemployment, disability, alimony, veterans' benefits, and education grants. Child support received is not income.",
    },
    {
      title: "Overtime and second jobs",
      cite: `${S}(e)(1)(B)`,
      body: "Left out when the court finds the extra work is voluntary, on top of a full-time job held at least 48 weeks a year, and not taken on because of the child support case.",
    },
    {
      title: "Business and rent",
      cite: `${S}(e)(1)(C)`,
      body: "Receipts minus ordinary and necessary expenses. Straight-line depreciation and half of the self-employment tax may come off.",
    },
    {
      title: "Benefits from work",
      cite: `${S}(e)(2)`,
      body: "A company car, free housing, or room and board count when they are significant and lower the parent's living costs.",
    },
    {
      title: "Earning less than possible",
      cite: `${S}(e)(3)`,
      body: "A parent who is voluntarily unemployed or underemployed is counted at what they could earn. That does not apply to a parent who cannot work, and usually not to one caring for a child under six months. Jail is not voluntary unemployment.",
    },
    {
      title: "Other children",
      cite: `${S}(f)(3)-(5)`,
      body: "For a child from another relationship at home, subtract the Guidelines amount on that parent's income alone. In a case to change an existing order, children born or adopted after the order do not count.",
    },
    {
      title: "Benefits paid for the child",
      cite: `${S}(g)(5)`,
      body: "Disability or retirement benefits paid to the receiving parent on the paying parent's record may come off the support. The calculator does not subtract them.",
    },
  ],
  sources: [
    "Everything comes from Rule 120 on the Idaho Supreme Court's site, read on December 29, 2026. The rule was last amended November 16, 2026.",
    "Mixed custody follows the court's worksheet, form CAO FL 1-12.",
    "The rule's worked examples come out the same here. We have not found an official online calculator to compare.",
    "One oddity. For the last band, $150,000 to $440,000 a year, the dollar totals printed in the rule do not match its percentages. For one child it prints $1,258 a month, and 5 percent is $1,208. For four children it calls the band $20,000 wide. This page uses the percentages and a $290,000 band.",
  ],
  limits: [
    "Who claims the child on their taxes, and the credit between parents that follows (Rule 120(g)(3))",
    "Income over $440,000 a year together, which is left to the court",
    "Lower support during visits of fourteen days or more (Rule 120(i)(5))",
    "Which income a court would assign to a parent who could earn more",
    "Travel costs",
  ],
};

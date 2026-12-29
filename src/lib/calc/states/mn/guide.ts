import type { StateGuide } from "@/components/state-pages/guide";
import { MN_EFFECTIVE_DATE } from "./calc";

const S = "Minn. Stat. § 518A.";

export const MN_GUIDE: StateGuide = {
  code: "MN",
  name: "Minnesota",
  cite: "Minn. Stat. ch. 518A",
  scheduleEffectiveDate: MN_EFFECTIVE_DATE,
  intro:
    "Minnesota adds the parents' incomes together and looks up one amount in a table. Each parent carries a share equal to their share of the income. Then the overnights are counted.",
  steps: [
    {
      title: "Find each parent's income for support",
      cite: `${S}29, ${S}33`,
      body: "Start with gross monthly income. Subtract spousal maintenance and child support this parent is ordered to pay. For other children with no order, subtract 75 percent of the table amount on that parent's income alone.",
    },
    {
      title: "Look up the amount",
      cite: `${S}35`,
      body: "Add the two incomes and find the row for the number of children. The table stops at $20,000 a month together.",
    },
    {
      title: "Split it by income",
      cite: `${S}34(b)`,
      body: "Each parent's share of the amount matches their share of the income. The state's worksheet rounds the shares to a whole percent, and so does this page.",
    },
    {
      title: "Count the overnights",
      cite: `${S}36`,
      body: "Each parent's court-ordered overnights are cubed, multiplied by the other parent's share, and compared. More nights bring support down slowly at first, then faster near half. With equal time and equal incomes, no basic support is paid unless the children's expenses are not shared equally.",
    },
    {
      title: "Add child care",
      cite: `${S}40`,
      body: "Work and school child care is split by income after the estimated tax credits come off. When child care assistance is paid, a parent with low income pays no more than their own sliding fee copayment.",
    },
    {
      title: "Add medical support",
      cite: `${S}41`,
      body: "Premiums for the children are split by income. When the children have public coverage, the parent they do not live with pays an amount from the MinnesotaCare premium scale, or nothing under 200 percent of the poverty guideline.",
    },
    {
      title: "Check what the parent can pay",
      cite: `${S}42`,
      body: "Subtract a self-support reserve, 120 percent of the poverty guideline for one person, from the paying parent's income. If less is left than the support, support comes down to what is left. Medical goes first, then child care, then basic support. The minimum is $50 a month for one child, and $10 more for each child up to six. It does not apply to a parent in jail or on certain public assistance.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}43`,
      body: "The court looks at each parent's resources, the child's needs, debts, taxes, and more. With 10 to 45 percent of the time, a parent may be excused from basic support when the gap in incomes would make the order harmful to the child.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}29(a)`,
      body: "Any periodic payment: wages, commissions, self-employment, workers' compensation, unemployment, pensions, disability, and spousal maintenance received. Retirement contributions do not come off.",
    },
    {
      title: "What does not",
      cite: `${S}29(e), (f), (h)`,
      body: "Child support received, a new spouse's income, and need-based public assistance. Adoption, foster care and kinship payments are presumed not to count.",
    },
    {
      title: "Overtime",
      cite: `${S}29(b)`,
      body: "Pay for more than 40 hours a week can be left out when the extra work is voluntary, began after the case was filed, and meets the other conditions in the statute.",
    },
    {
      title: "Paid by the week",
      cite: `${S}29(d)`,
      body: "Multiply weekly income by 4.33 to get the month.",
    },
    {
      title: "Self-employment",
      cite: `${S}30`,
      body: "Gross receipts, less the cost of goods and the ordinary and necessary expenses of the business.",
    },
    {
      title: "Earning less than possible",
      cite: `${S}32`,
      body: "A parent who is voluntarily unemployed, underemployed or working part-time is counted at what they could earn. Incapacity and jail are not voluntary. No income is assigned to a parent on TANF or MFIP.",
    },
    {
      title: "Benefits paid for the child",
      cite: `${S}31`,
      body: "Social Security and veterans' benefits paid for the child count as income to the parent whose record they come from. When the other parent receives them, they come off that parent's support.",
    },
  ],
  sources: [
    "The table and the rules come from the 2026 Minnesota Statutes at revisor.mn.gov, read on December 29, 2026. Every row of the table was compared with that page.",
    "We ran 44 made-up families through the state's calculator, version 5.3, that day. Every guideline amount matched to the dollar. So did the final amounts, but for the case below.",
    "One difference. When a parent owes only child care or medical support, and has nothing left after the self-support reserve, the state's calculator still charges the full amount. This page applies the ability-to-pay rule in § 518A.42 and brings it to zero.",
    "When each parent owes the other, the state lists the two amounts. This page lists both and shows the difference.",
    "The self-support reserve is $1,596 a month, from the 2026 poverty guideline. The child care credit estimates follow the state calculator's tables.",
  ],
  limits: [
    "Split custody, with a child living mostly in each home. Each parent's support is worked out separately and the smaller comes off (§ 518A.34(c))",
    "Different overnight schedules for different children. The state averages them",
    "Which income a court would assign to a parent who could earn more",
    "More than six children",
    "Uninsured medical bills, which are split by income",
    "Children living with someone other than a parent",
  ],
};

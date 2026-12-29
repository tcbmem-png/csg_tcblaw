import type { StateGuide } from "@/components/state-pages/guide";
import { OR_EFFECTIVE_DATE } from "./calc";

const S = "OAR 137-050-";

export const OR_GUIDE: StateGuide = {
  code: "OR",
  name: "Oregon",
  cite: "OAR ch. 137, div. 50",
  scheduleEffectiveDate: OR_EFFECTIVE_DATE,
  intro:
    "Oregon adds the parents' incomes together and looks up one amount on its scale. Each parent carries a share, kept within what they can pay. Then each gets credit for the nights the children are with them.",
  steps: [
    {
      title: "Find each parent's adjusted income",
      cite: `${S}0720`,
      body: "Start with gross monthly income. Add spousal support owed to the parent. Subtract spousal support they owe, union dues, and their own health coverage. A parent with other minor children gets a deduction from the scale for them.",
    },
    {
      title: "Set aside the self-support reserve",
      cite: `${S}0745`,
      body: "Each parent keeps 130 percent of the poverty guideline for one person, $1,729 a month from July 1, 2026. What is left is the most that parent can be asked to pay.",
    },
    {
      title: "Look up the scale amount and split it",
      cite: `${S}0725`,
      body: "Add the two adjusted incomes and find the row for the number of children. Each parent's share matches their share of the income, up to what they have available. The scale stops at $30,000 a month together.",
    },
    {
      title: "Add child care",
      cite: `${S}0735`,
      body: "Work-related care for children under 13, or older with a disability, is split by income. The rule caps the cost that counts for each child, by the child's age and the provider's area.",
    },
    {
      title: "Add health coverage or cash medical",
      cite: `${S}0750`,
      body: "Coverage is reasonable in cost when it is within 4 percent of the parents' adjusted incomes and within what they have left. A parent at or under full-time pay at Oregon's highest minimum wage adds nothing. The premium is split. With no such coverage, the paying parent owes cash medical support instead.",
    },
    {
      title: "Credit the nights",
      cite: `${S}0730`,
      body: "Average the overnights over two years and across the children. A formula turns them into a percentage, slow at first, then steep near half. That percentage of the parents' basic support is the credit. Without a written plan or order, the parent with primary custody is credited with every night.",
    },
    {
      title: "Compare the two parents",
      cite: `${S}0710`,
      body: "From each parent's total, subtract the credit and what they already pay for child care and coverage. The parent left with more owes that amount to the other, rounded to the dollar.",
    },
    {
      title: "Check the minimum",
      cite: `${S}0755`,
      body: "The order is presumed to be at least $100 a month. Exceptions include exactly equal nights, disability benefits as the only income, public benefits, and incarceration.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}0760`,
      body: "The presumed amount can be rebutted when it is unjust or inappropriate. The rule lists the reasons, such as other resources, special needs, and the cost of travel for parenting time.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}0715`,
      body: "Actual income from any source, before taxes: wages, self-employment, unemployment, disability, retirement and more. A parent who has no income, or less than they could earn, can be counted at potential income.",
    },
    {
      title: "What does not",
      cite: `${S}0715`,
      body: "Child support, food stamps, benefits paid for the children, and adoption, guardianship and foster care payments.",
    },
    {
      title: "Paid by the week",
      cite: `${S}0715`,
      body: "Multiply weekly pay by 52, or pay every two weeks by 26, then divide by 12.",
    },
    {
      title: "Self-employment",
      cite: `${S}0715`,
      body: "Gross receipts, less the costs of doing business. Half of the self-employment tax can come off.",
    },
    {
      title: "Benefits paid for the child",
      cite: `${S}0740`,
      body: "Social Security or veterans' benefits paid for the child because of the paying parent's disability or retirement come off that parent's support, dollar for dollar.",
    },
  ],
  sources: [
    "The rules and the scale are the ones in effect from July 1, 2026, read on December 29, 2026 in the Oregon Department of Justice's guidelines commentary. All 581 rows of the scale were checked against that document.",
    "We ran 53 made-up families through the state's calculator, version 3.6.13, that day. Every result matched to the dollar, cash support and cash medical.",
    "The self-support reserve is $1,729 a month, from the 2026 poverty guideline. The highest Oregon minimum wage is $16.80 an hour in the Portland metro area, or $2,912 a month full time, from July 1, 2026.",
  ],
  limits: [
    "The caps on child care costs for each child, from $629 to $1,705 a month by age and area (OAR 137-050-0735). Enter no more than the cap",
    "A child attending school, 18 to 20, who is paid a share directly",
    "Children living with someone other than a parent, or in state care",
    "Which income a court or the program would assign to a parent who could earn more",
    "Whether cash medical support is left out for a stated reason",
    "More than ten children",
  ],
};

import type { StateGuide } from "@/components/state-pages/guide";
import { RI_EFFECTIVE_DATE } from "./calc";

export const RI_GUIDE: StateGuide = {
  code: "RI",
  name: "Rhode Island",
  cite: "Fam. Ct. Admin. Order 2023-02",
  scheduleEffectiveDate: RI_EFFECTIVE_DATE,
  intro:
    "Rhode Island adds both parents' gross monthly income, after a few set deductions, looks up one amount for the children, and splits it by share. Orders are usually set by the week.",
  steps: [
    {
      title: "Start with gross monthly income",
      cite: "FC-78, line 1",
      body: "Income before taxes. Weekly pay is multiplied by 4.3.",
    },
    {
      title: "Take off the required deductions",
      cite: "FC-78, line 2",
      body: "Support already ordered for others, the children's health insurance, other children at home, and each parent's share of work-related child care.",
    },
    {
      title: "Other children at home",
      cite: "Order 2023-02, Ex. 5",
      body: "Half the schedule amount for those children, at that parent's own income.",
    },
    {
      title: "Look up the amount and split it",
      cite: "FC-78, lines 4 to 9",
      body: "Combined income always rounds up to the next $50. Each parent's share is a whole percent.",
    },
    {
      title: "Child care",
      cite: "FC-78, lines 2d and 7; Ex. 6",
      body: "The cost, less the federal tax credit, counts twice: each parent's share comes off income, and the cost is added to the schedule amount.",
    },
    {
      title: "Health insurance",
      cite: "FC-78, lines 2b and 12; Ex. 2 to 4",
      body: "The parent who pays the premium takes it off income. If that is the parent with the children, or the children have state coverage, the other parent may be ordered to pay cash medical: 5% of gross income, up to the actual cost.",
    },
    {
      title: "Shared time",
      cite: "Order 2023-02; Ex. 8",
      body: "The schedule already assumes at least 20% of overnights with the other parent. When each parent has at least 49% of the time, each one's share is figured and the smaller comes off the larger.",
    },
    {
      title: "Some children with each parent",
      cite: "Order 2023-02, Ex. 7",
      body: "The amount for all the children first comes off income, by where they live. Then each parent owes a share for the children in the other home, and the smaller comes off the larger.",
    },
    {
      title: "Low income",
      cite: "Order 2023-02, schedule",
      body: "The shaded rows are lower, to leave the paying parent something to live on. They are read at the parents' combined income. The first row is $50 a month.",
    },
    {
      title: "Above $40,000 a month together",
      cite: "Order 2023-02, Ex. 9",
      body: "The last row grows with income. At $41,250 the parents are at 103% of the table, so the amount is 103% of the last row.",
    },
    {
      title: "Reasons to change the number",
      cite: "R.I. Gen. Laws § 15-5-16.2(a)",
      body: "If the guideline amount would be unfair to the child or a parent, the court says why and looks at the child's needs and resources, both parents' resources, and how the child would have lived.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "FC-78, line 1",
      body: "Each parent's income from all sources before taxes, by the month.",
    },
    {
      title: "What the court may also take off",
      cite: "FC-78, line 3",
      body: "Retirement payments, life insurance, a parent's own large medical costs, tax exemptions, and debts assigned from the marriage. These are up to the court.",
    },
    {
      title: "Income a parent could earn",
      cite: "Admin. Order 2017-01",
      body: "The court can look at a parent's assets, work history, skills, education, health, record and local jobs.",
    },
    {
      title: "Time in jail or prison",
      cite: "R.I. Gen. Laws § 15-5-16.2(a)",
      body: "It is not treated as choosing to be out of work.",
    },
  ],
  sources: [
    "The rules, schedule and examples are from Family Court Administrative Order 2023-02, effective July 1, 2023, read December 29, 2026. It is the order the state still posts. The next review starts by May 2027.",
    "The order is posted as a scan, so the 774 rows were read from the image and checked for gaps and jumps.",
    "We found no official online calculator. The page matches eight of the order's nine worked examples. In Exhibit 5 the order prints a share of 46% where its own figures come to 45.46%. The page uses 45%, so $127 a week, not $130.",
    "The child care credit uses the federal rates in effect from 2026, for one filer. Exhibit 6 shows the older rates and is marked as an example only. A parent who owes little tax may get less.",
    "The order does not say what happens when the paying parent pays for child care directly. The page takes that parent's own payment off their share.",
  ],
  limits: [
    "Below $1,350 a month together the schedule has no row. The page uses the first one, $50",
    "More than six children",
    "Other children at home, when the court counts their other parent's income too",
    "Less than 20% of overnights with the paying parent",
    "Cash medical when the children live with both parents, or some with each",
    "Past-due support and interest",
  ],
};

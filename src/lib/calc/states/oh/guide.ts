import type { StateGuide } from "@/components/state-pages/guide";
import { OH_EFFECTIVE_DATE } from "./calc";

export const OH_GUIDE: StateGuide = {
  code: "OH",
  name: "Ohio",
  cite: "Ohio R.C. Chapter 3119",
  scheduleEffectiveDate: OH_EFFECTIVE_DATE,
  intro:
    "Ohio works by the year. It adds the parents' incomes together, looks up one amount for all the children, and splits it by share. Then it checks what the paying parent would owe on their own income, and uses the smaller amount.",
  steps: [
    {
      title: "Start with yearly gross income",
      cite: "Worksheet, lines 1 to 13",
      body: "Before taxes. Take off a set amount for other children, what the parent pays for the children's health insurance, and court-ordered spousal support.",
    },
    {
      title: "Look up the amount",
      cite: "R.C. 3119.021; Worksheet, line 18",
      body: "The schedule runs from $8,400 to $336,000 a year together, in steps of $600. Between two steps a court can use either one or the matching part of the difference. This page takes the matching part, as the state's calculator does. The state built these amounts from 2023 prices and updates them every four years.",
    },
    {
      title: "Protect a parent with low income",
      cite: "R.C. 3119.021; Worksheet, lines 15 and 18",
      body: "The schedule has a shaded area that keeps back enough to live on. The paying parent's amount is looked up again on their income alone. The smaller number is used, and never less than $960 a year.",
    },
    {
      title: "Court-ordered time, 90 nights or more",
      cite: "R.C. 3119.051; Worksheet, line 19",
      body: "Support drops by 10% when a court order gives the paying parent 90 nights a year or more.",
    },
    {
      title: "Child care",
      cite: "R.C. 3119.05(P); Worksheet, line 21",
      body: "Work-related care for children through 12, up to a yearly limit for each age, less tax credits. Each parent carries their share. A paying parent in the shaded area carries half at most.",
    },
    {
      title: "Cash medical support",
      cite: "R.C. 3119.30; Worksheet, line 23",
      body: "$510.21 a year for each child, split by share, is added for ordinary medical costs.",
    },
    {
      title: "Some children with each parent",
      cite: "JFS 07769",
      body: "A separate worksheet finds what each parent owes for the children in the other's home. The larger less the smaller is the support. This page does not work that out.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "R.C. 3119.22, 3119.23, 3119.231",
      body: "The amount is presumed right. A court can change it when it would be unjust and not in the children's best interest. With more than 90 nights, it must consider a change. At 147 nights or more, it must explain a no.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "R.C. 3119.01",
      body: "Income from all sources: pay, overtime, bonuses, commissions, rent, dividends, pensions, interest, trusts, Social Security, workers' compensation, unemployment, disability and spousal support received.",
    },
    {
      title: "What does not",
      cite: "R.C. 3119.01",
      body: "Benefits based on need, such as SSI, food assistance and Ohio Works First. Child support for other children. One-time income that will not continue. A new spouse's income.",
    },
    {
      title: "Overtime, bonuses and commissions",
      cite: "R.C. 3119.05(D)",
      body: "The average of the last three years, or last year's amount if that is lower.",
    },
    {
      title: "Self-employment",
      cite: "Worksheet, line 3",
      body: "Receipts, less ordinary and necessary expenses, less 6.2% or the actual difference in Social Security and Medicare tax.",
    },
    {
      title: "Income a parent could earn",
      cite: "R.C. 3119.01(C)(18), 3119.05(I), (J)",
      body: "When a parent chooses not to work or to work less, a court can use what they could earn. It cannot do that while a parent is incarcerated, and usually cannot for a parent on need-based benefits, or one who has looked hard for work and found none.",
    },
  ],
  sources: [
    "R.C. 3119.021, OAC 5101:12-1-17 and the state's guideline manual (JFS 07766) were read on December 29, 2026.",
    "The schedule is the one the state adopted by rule (JFS 07767, Rev. 6/2023), which R.C. 3119.021(A) tells courts to use. It is rebuilt from the statute's percentages and checked at 600 rows. For three children between about $166,000 and $181,000 together, the adopted schedule prints amounts $11 to $13 a year above the statute's own percentage (8.018%). This page uses the adopted schedule.",
    "We ran 54 made-up families through the state's calculator that day, with one to seven children. Every line matched to the cent, on the credit rates that calculator uses.",
    "Child care tax credits use the federal rates in force from 2026 (26 U.S.C. § 21) and Ohio's credit (R.C. 5747.054), for one filer. The state's calculator still uses the older federal rates. When child care counts, the page shows both results.",
  ],
  limits: [
    "Split parenting, where each parent has at least one of the children (JFS 07769)",
    "More than $336,000 a year together, where a court decides case by case, usually starting from the top of the schedule (R.C. 3119.04)",
    "The 2% processing charge added to payments through the state",
    "More than ten children",
  ],
};

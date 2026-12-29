import type { StateGuide } from "@/components/state-pages/guide";
import { WY_EFFECTIVE_DATE } from "./calc";

const S = "W.S. § 20-2-30";

export const WY_GUIDE: StateGuide = {
  code: "WY",
  name: "Wyoming",
  cite: "Wyo. Stat. § 20-2-304",
  scheduleEffectiveDate: WY_EFFECTIVE_DATE,
  intro:
    "Wyoming adds the parents' net incomes together and reads a table for the number of children. Each parent carries a share of that amount equal to their share of the income.",
  steps: [
    {
      title: "Find each parent's net income",
      cite: `${S}3(a)(iii)`,
      body: "Start with income from any source. Subtract income tax, Social Security, the children's health coverage, support paid under other orders, and a required pension.",
    },
    {
      title: "Read the table",
      cite: `${S}4(a)`,
      body: "Add the two net incomes and find the row. Each row gives a base amount and a percentage of the income above it. There is one table each for one, two, three, four, and five or more children.",
    },
    {
      title: "Split it by income",
      cite: `${S}4(a)`,
      body: "A parent with 60 percent of the income has 60 percent of the amount. The parent the children do not live with pays their share.",
    },
    {
      title: "Shared time",
      cite: `${S}4(c)`,
      body: "This applies when each parent has the children more than 25 percent of the nights and both contribute substantially to the children's expenses. Multiply the table amount by 150 percent. Each parent's share is multiplied by the other parent's part of the year, and the smaller result comes off the larger.",
    },
    {
      title: "Some children with each parent",
      cite: `${S}4(d)`,
      body: "Divide the table amount by the number of children. Each parent owes their income share of that for every child living with the other. The smaller comes off the larger.",
    },
    {
      title: "Self-support reserve",
      cite: `${S}4(f)`,
      body: "The paying parent keeps the federal poverty line for one person, $1,330 a month in 2026. If less than the support amount is left after that, support is what is left.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}7`,
      body: "The amount is presumed right. A court may order something else if it finds the amount unjust or inappropriate and says why. The statute lists the reasons, including the child's age, day care, special needs, travel for visits, insurance, and time with each parent. Parents may not agree to less while public benefits are paid for the child.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}3(a)(ii)`,
      body: "Money or its equivalent from any source: wages, commissions, contract pay, workers' compensation, unemployment, disability, annuities and retirement. Reasonable business expenses that were not paid back are subtracted.",
    },
    {
      title: "What does not",
      cite: `${S}3(a)(ii)`,
      body: "Means-tested help such as Pell grants, POWER, SNAP and SSI. Overtime counts only when the last 24 months show it can be expected to continue.",
    },
    {
      title: "What comes off",
      cite: `${S}3(a)(iii)`,
      body: "Personal income tax, Social Security, the cost of health coverage for all dependent children, current support paid under earlier orders, other court-ordered support being paid, and mandatory pension deductions. Payments on back support do not come off.",
    },
    {
      title: "Earning less than possible",
      cite: `${S}7(b)(xi)`,
      body: "Income may be assigned to a parent who is voluntarily unemployed or underemployed. The court looks at work history, education, local jobs and wages, and whether the parent could really earn it.",
    },
    {
      title: "Benefits paid to the child",
      cite: `${S}4(e)`,
      body: "Social Security or veterans' benefits paid for the child on the paying parent's record count as that parent's income, then come off what they owe. The calculator does not subtract them.",
    },
  ],
  sources: [
    "The tables come from Wyo. Stat. § 20-2-304, read on December 29, 2026. The last change we found to the section took effect in 2018.",
    "We ran all 35 rows of the tables and 23 made-up families through the state's calculator at childsupport.wyoming.gov that day. Every result matched to the cent, or one cent off.",
    "One difference. With shared time, the state's calculator never goes above the amount without shared time. The statute and the court's worksheet have no such limit. This page follows the statute, and shows the state's figure when the two differ.",
    "When you start from gross pay, federal taxes are estimated at 2027 rates for a single person with the standard deduction and no credits. Wyoming has no income tax.",
  ],
  limits: [
    "Whether both parents contribute substantially to the children's expenses, which shared time requires",
    "Which income a court would assign to a parent who could earn more",
    "Different overnight schedules for different children",
    "Tax credits, joint returns and itemized deductions",
    "The reasons a court may depart from the amount (§ 20-2-307)",
  ],
};

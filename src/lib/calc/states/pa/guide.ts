import type { StateGuide } from "@/components/state-pages/guide";
import { PA_EFFECTIVE_DATE } from "./calc";

const S = "Pa.R.Civ.P. 1910.16-";

export const PA_GUIDE: StateGuide = {
  code: "PA",
  name: "Pennsylvania",
  cite: "Pa.R.Civ.P. 1910.16-1 to 1910.16-7",
  scheduleEffectiveDate: PA_EFFECTIVE_DATE,
  intro:
    "Pennsylvania adds the parents' take-home incomes together and looks up one amount for all the children. Each parent carries a share. A parent with low income gets a second look, and a parent with 40% of the nights pays less.",
  steps: [
    {
      title: "Find each parent's net income",
      cite: `${S}2(c)`,
      body: "Start with monthly income from every source. Subtract income taxes, Social Security and Medicare, unemployment and local services taxes, required retirement, required union dues, and alimony paid to the other parent. Nothing else comes off.",
    },
    {
      title: "Look up the basic amount and split it",
      cite: `${S}3, -4(a)`,
      body: "Add the two net incomes and find the row. Each parent's share matches their share of the income. The parent the children do not live with pays their share.",
    },
    {
      title: "Check a low income",
      cite: `${S}2(e)(1)`,
      body: "The rules set aside $1,255 a month for the paying parent to live on. When that parent's income falls in the shaded part of the schedule, support is figured twice: on their income alone, and on both. The smaller amount is used. At $1,255 or less, a court looks at what each parent actually has and spends first.",
    },
    {
      title: "Count the nights at 40%",
      cite: `${S}4(c)(1)`,
      body: "At 40% of the nights, 146 a year, the paying parent's share drops by 10 percentage points. It drops one more for each percent above that, up to 20 at equal time.",
    },
    {
      title: "Equal time",
      cite: `${S}4(c)(2)`,
      body: "The parent with the higher income pays. Basic support cannot leave the other parent with more than half of the two incomes together.",
    },
    {
      title: "Some children with each parent",
      cite: `${S}4(d)(1)`,
      body: "Each parent owes support for the children living with the other. The smaller amount comes off the larger.",
    },
    {
      title: "Split the added costs",
      cite: `${S}6`,
      body: "Child care needed for work or school, health insurance, and medical bills over $250 a year for each person are split by share. So are private school, camp and activities a court finds reasonable.",
    },
    {
      title: "Income over $30,000 a month together",
      cite: `${S}3.1`,
      body: "The top row, plus 4% to 6.3% of the income above it. A court then weighs what the children reasonably need. It cannot go below the amount at $30,000.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}5`,
      body: "The amount is presumed right. A court can order a different one and must give its reasons.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}2(a)`,
      body: "Income from any source, usually averaged over at least six months: wages, business income, interest, pensions, Social Security, disability, workers' compensation, unemployment and lump sums.",
    },
    {
      title: "What may count",
      cite: `${S}2(a)(7)`,
      body: "Alimony received, in whole or in part, when a court finds it appropriate.",
    },
    {
      title: "What does not",
      cite: `${S}2(b)`,
      body: "Public assistance, SSI, and foster care payments for another child.",
    },
    {
      title: "Income a parent could earn",
      cite: `${S}2(d)(4)`,
      body: "When a parent does not have suitable work, a court uses what they could earn, up to one full-time job. It weighs child care, health, skills, the local job market and more. Incarceration is not treated as a choice.",
    },
  ],
  sources: [
    "The rules and the schedule were read on pacodeandbulletin.gov on December 29, 2026. They took effect January 1, 2026. Every row of the schedule was checked.",
    "We ran 46 made-up families through the state's online estimator that day. Its schedule amounts, shares and costs matched to the cent or two. The rules' own examples come out the same, apart from rounding. The examples round shares to a whole percent.",
    "The state's estimator leaves out the low-income step in Rule 1910.16-2(e)(1)(ii). For a paying parent with low income, it can show a much higher figure. We follow the rule and show both.",
    "The online Code does not show the schedule's shading. We worked out where it ends from the amounts themselves. They follow the $1,255 reserve up to $1,650 for one child, $2,000 for two, $2,300 for three, $2,550 for four, $2,800 for five and $3,100 for six.",
    "Between two rows we use the nearer one, as the state's estimator does. The rules do not say.",
    "Net income worked out from gross uses 2027 federal tax figures, a single filer, the standard deduction, Pennsylvania's 3.07% income tax and a 1% local tax. If you know the real net figure, use that.",
  ],
  limits: [
    "Spousal support and alimony pendente lite, which change both incomes when ordered together (Rule 1910.16-4(a)(1)(Part B))",
    "Social Security paid to a child because a parent is disabled or retired (Rule 1910.16-2(b)(2))",
    "Children in more than one family, when a parent's basic support passes half of their income (Rule 1910.16-7)",
    "Different schedules for different children (Rule 1910.16-4(d)(2))",
    "Part of a mortgage on the family home (Rule 1910.16-6(e))",
    "Children living with someone other than a parent",
  ],
};

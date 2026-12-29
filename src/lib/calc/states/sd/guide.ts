import type { StateGuide } from "@/components/state-pages/guide";
import { SD_EFFECTIVE_DATE } from "./calc";

const S = "SDCL § 25-7-6.";

export const SD_GUIDE: StateGuide = {
  code: "SD",
  name: "South Dakota",
  cite: "SDCL §§ 25-7-6.1 to 25-7-6.27",
  scheduleEffectiveDate: SD_EFFECTIVE_DATE,
  intro:
    "South Dakota adds the parents' take-home incomes together and looks up one amount for all the children. Each parent carries a share. A low income gets a second look, and nights can bring the amount down.",
  steps: [
    {
      title: "Find each parent's net income",
      cite: `${S}7`,
      body: "Start with monthly gross income. Subtract income tax at a single taxpayer's rate, Social Security and Medicare, retirement up to 10% of gross, work costs an employer does not repay, and other support orders paid.",
    },
    {
      title: "Look up the amount and split it",
      cite: `${S}2`,
      body: "Add the two net incomes and find the row. Each parent's share matches their share of the income. The parent the children do not live with pays theirs.",
    },
    {
      title: "Check a low income",
      cite: `${S}2`,
      body: "Part of the schedule is in bold. It leaves $871 a month for the paying parent to live on. When that parent's own income lands there, support is looked up twice: on their income alone, and as a share of both. The smaller amount is used.",
    },
    {
      title: "Six nights a month or more",
      cite: `${S}14`,
      body: "A court may take 38% to 66% off basic support for the nights the child spends with the paying parent. It does not have to. That parent must show the added costs.",
    },
    {
      title: "Shared parenting, 180 nights each",
      cite: `${S}27`,
      body: "A court may use a cross credit. The schedule amount is raised by half and split by income. Each part is counted for the nights in the other home, and the parent with the larger part pays the difference.",
    },
    {
      title: "Some children with each parent",
      cite: `${S}23`,
      body: "Each parent owes support for the children living with the other. The smaller amount comes off the larger.",
    },
    {
      title: "Health insurance and medical bills",
      cite: `${S}16`,
      body: "The cost of covering the child is split by share. So are medical bills over $250 a year. The parent the child lives with pays the first $250.",
    },
    {
      title: "Child care",
      cite: `${S}18`,
      body: "A court may split child care needed for work, a job search or school. When the federal tax credit is available, it counts at 25% of the eligible cost.",
    },
    {
      title: "Income over $30,000 a month together",
      cite: `${S}9`,
      body: "The schedule stops. A court sets the amount from the child's actual needs and standard of living.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}10`,
      body: "Either parent can ask. Support that takes more than half of the paying parent's net income is presumed a hardship. Special needs, later children and agreements can count too.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}3`,
      body: "Wages, commissions and bonuses, self-employment, pensions, Social Security, veterans and disability benefits, interest, rent, capital gains, unemployment, workers' compensation and military allowances. Seasonal pay is averaged over the year.",
    },
    {
      title: "What may be left out",
      cite: `${S}3, 6.22`,
      body: "Overtime, commissions and bonuses that are not regular. Income from a second job is presumed left out.",
    },
    {
      title: "A full-time minimum",
      cite: `${S}4`,
      body: "Each parent is presumed able to earn the state minimum wage for at least 1,820 hours a year. At $12.30 an hour, the rate from January 1, 2027, that is about $1,866 a month before taxes.",
    },
    {
      title: "Income a parent could earn",
      cite: `${S}26`,
      body: "A court can use what an unemployed or underemployed parent could earn. It cannot do that for a parent who is disabled and unable to work, or sentenced to more than 180 days.",
    },
    {
      title: "Benefits paid to the child",
      cite: `${S}21`,
      body: "Social Security or veterans benefits a child receives because of the paying parent are credited against support.",
    },
  ],
  sources: [
    "The statutes and the schedule were read on sdlegislature.gov on December 29, 2026, with the changes that took effect July 1, 2026. Every row of the schedule was checked.",
    "We ran 54 made-up families through the state's online calculator that day. Given the same net incomes, every schedule amount, share, insurance split and total matched to the dollar.",
    "The shared parenting steps follow the state's own Shared Parenting Child Support Obligation Worksheet. The 2025 Child Support Commission's sixteen example amounts come out the same.",
    "Nights a month and some children with each parent follow the statute. The state has no calculator for them to check against.",
    "Insurance costs are held to 8% of a parent's net income, as the state's calculator does.",
    "Net income worked out from gross uses 2027 federal tax figures for a single filer. The state's calculator still uses 2026 withholding tables, and stops Social Security tax at $168,600 a year, the 2024 limit. It also takes off all retirement, not just the first 10%.",
  ],
  limits: [
    "A mix of shared and primary custody for different children. See Burkard v. Burkard, 2024 S.D. 38, which leaves the formula to the court",
    "Benefits a child receives because of a parent (SDCL § 25-7-6.21)",
    "Long-distance visitation costs and other reasons to depart from the number (SDCL § 25-7-6.10)",
    "Medical bills over $250 a year (SDCL § 25-7-6.16)",
    "More than six children. The schedule stops at six",
    "Children living with someone other than a parent",
  ],
};

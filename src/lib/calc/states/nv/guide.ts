import type { StateGuide } from "@/components/state-pages/guide";
import { NV_EFFECTIVE_DATE } from "./calc";

export const NV_GUIDE: StateGuide = {
  code: "NV",
  name: "Nevada",
  cite: "NAC 425.100 to 425.170",
  scheduleEffectiveDate: NV_EFFECTIVE_DATE,
  intro:
    "Nevada takes a percentage of the paying parent's gross monthly income, in three tiers, set by the number of children. With joint physical custody, both parents' amounts are worked out and one is subtracted from the other. The result is presumed to meet the child's basic needs. A court that orders a different amount makes findings.",
  steps: [
    {
      title: "Decide who owes support",
      cite: "NAC 425.115(2)-(4)",
      body: "If one parent has primary physical custody, the other parent owes. If custody is joint, each parent owes. If the children live under different arrangements, each parent's amount is based on the number of children that parent owes support for.",
    },
    {
      title: "Apply the percentages",
      cite: "NAC 425.140",
      body: "On the first $6,000 of gross monthly income: 16 percent for one child, 22 for two, 26 for three, 28 for four. From $6,000 to $10,000: 8, 11, 13 and 14 percent. Above $10,000: 4, 6, 6 and 7 percent. Each child past four adds 2 points, 1 point and half a point.",
    },
    {
      title: "Low income",
      cite: "NAC 425.145",
      body: "If a court finds that a parent's total economic circumstances limit the ability to pay, it uses a separate schedule based on the federal poverty guidelines. The courts publish it each year by March 31. The 2026 schedule covers $998 to $1,995 a month. Below that, the court sets an amount based on the parent's circumstances. The calculator uses this schedule only when you ask it to.",
    },
    {
      title: "Add child care and medical support",
      cite: "NAC 425.117, 425.130, 425.135",
      body: "The court considers reasonable child care costs and medical support and divides them equitably. The code gives no formula, so the calculator takes the amount to add and does not guess a split.",
    },
    {
      title: "Offset",
      cite: "NAC 425.115(3)-(4)",
      body: "When both parents owe, the parent with the higher total pays the difference.",
    },
    {
      title: "Reasons to adjust the number",
      cite: "NAC 425.150",
      body: "Special educational needs, support of others, services either parent contributes, public assistance paid for the child, transportation for visits, the two households' relative income, other necessary expenses, and the paying parent's ability to pay. The court makes specific findings.",
    },
    {
      title: "Agreements",
      cite: "NAC 425.110",
      body: "Parents can agree in writing to a different amount. The agreement states both incomes and the guideline amount, among other things, and a court must approve it.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "NAC 425.025(1)",
      body: "Wages, commissions, and overtime or bonuses that are substantial and consistent, interest and investment income, Social Security disability and old-age benefits, pensions, workers' compensation, unemployment, military allowances and veterans' benefits, alimony received, and other income whether or not it is taxed. Voluntary retirement contributions are not subtracted.",
    },
    {
      title: "What does not",
      cite: "NAC 425.025(2)",
      body: "Child support received, foster or kinship care payments, food assistance, county cash benefits, SSI, other public assistance, and injury awards not meant to replace income.",
    },
    {
      title: "Self-employment and business income",
      cite: "NAC 425.025(1)(k), (n)",
      body: "Self-employment income is counted after legitimate business expenses, and before income tax, retirement contributions and personal expenses. Undistributed income counts when a parent controls the business or can reach its earnings.",
    },
    {
      title: "Income a court may assume",
      cite: "NAC 425.125, 425.155(2)",
      body: "A court may impute income to a parent who is unemployed or underemployed without good cause, after looking at that parent's circumstances. It may not impute income because a parent is incarcerated or involuntarily institutionalized.",
    },
  ],
  sources: [
    "The rules come from chapter 425 of the Nevada Administrative Code on the Legislature's site, in the version revised November 2, 2026, read on December 29, 2026. The last changes to these sections took effect July 7, 2025.",
    "The low-income amounts come from the 2026 schedule published by the Administrative Office of the Courts on nvcourts.gov. The schedule follows a formula, and the formula reproduces all 174 amounts we checked.",
    "The test cases are worked by hand from the code. The state's own calculator asks for a name and an email address, so we did not run it.",
  ],
  limits: [
    "How a court would divide child care and medical support",
    "Income below $998 a month under the low-income schedule",
    "Benefits paid to a child on a parent's Social Security record",
    "Adjustments under NAC 425.150",
    "Orders made before February 1, 2020",
  ],
};

import type { StateGuide } from "@/components/state-pages/guide";
import { KS_EFFECTIVE_DATE } from "./calc";

export const KS_GUIDE: StateGuide = {
  code: "KS",
  name: "Kansas",
  cite: "Kansas Child Support Guidelines, Order 2025-RL-121",
  scheduleEffectiveDate: KS_EFFECTIVE_DATE,
  intro:
    "Kansas adds the parents' gross incomes together and looks up an amount for each child by age. Older children cost more. Each parent carries a share.",
  steps: [
    {
      title: "Start with gross income",
      cite: "Guidelines II and III",
      body: "Monthly income before taxes. Take off support paid in other cases and court-ordered maintenance paid. Add maintenance received. Maintenance ordered after 2018 is raised for taxes first.",
    },
    {
      title: "Look up each child",
      cite: "Guidelines IV.D; Appendix II",
      body: "There is a schedule for each number of children, with three ages: 0 to 5, 6 to 11, and 12 to 18. Use the age at the nearest birthday. The amounts for all the children are added.",
    },
    {
      title: "Split it",
      cite: "Worksheet lines D.3 and D.5",
      body: "Each parent's share matches their share of the income. The parent the children do not mainly live with pays theirs.",
    },
    {
      title: "Add insurance and child care",
      cite: "Guidelines IV.I to IV.K",
      body: "The children's health premiums and work-related child care, less the tax credit, are split by share. The paying parent gets credit for what they already pay.",
    },
    {
      title: "Time at 35% or more",
      cite: "Guidelines IV.H",
      body: "A court may lower the paying parent's share: 10% at 35 to 39% of the children's time, 20% at 40 to 44%, and 30% at 45 to 49%. Hours at school or day care are not counted.",
    },
    {
      title: "Equal time",
      cite: "Guidelines VI.B to VI.F",
      body: "The parent with the larger share pays half the difference between the two shares. If the parents have no approved plan to share clothing, school and activity costs, one parent buys those, and the other adds 7%, 10.5% or 15% of the schedule amount.",
    },
    {
      title: "Ability to pay",
      cite: "Guidelines VI.G",
      body: "The court takes the federal poverty guideline for one person, $1,330 a month in 2026, from the paying parent's income. If what is left is less than the support, the court sets the amount.",
    },
    {
      title: "Reasons to change the number",
      cite: "Guidelines I.B.2, V and VI",
      body: "The number is presumed right. A court can adjust it for long-distance travel, income taxes, special needs, support past 18 or the parents' overall finances, with written reasons.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "Guidelines II.C",
      body: "Income from all sources, regular or not: wages, bonuses, commissions, overtime, military and Guard pay and allowances, VA disability, Social Security Disability, other disability pay and workers' compensation.",
    },
    {
      title: "What does not",
      cite: "Guidelines II.C.1",
      body: "Help based on need, such as SSI, the Earned Income Credit, food stamps, TANF, Medicaid and housing help. Support received for other children. Gifts and inheritances, as a rule.",
    },
    {
      title: "Self-employment",
      cite: "Guidelines II.D",
      body: "Income less reasonable business expenses, including the extra self-employment tax. Depreciation counts only if it is shown to be reasonably needed to produce the income.",
    },
    {
      title: "Income a parent could earn",
      cite: "Guidelines II.B",
      body: "A court can count what a parent is able to earn, with written findings, after looking at work history, skills, health, local jobs and more. Being in jail or prison is not by itself treated as choosing not to work.",
    },
  ],
  sources: [
    "The math follows the Kansas Child Support Guidelines in force since July 1, 2025. We read them on kscourts.gov on December 29, 2026.",
    "The court prints its schedules as pictures. All 1,200 rows were copied and checked against the court's own rule that the younger ages are 84% and 94% of the oldest.",
    "The courts' website offers a worksheet to fill in but no free public calculator we could compare against, so this page says Being verified.",
  ],
  limits: [
    "Children who live with different parents, or some on equal time and some not. Two worksheets are run and the difference is owed",
    "Summer or other stretches of 14 days or more, which can lower support by up to 50%",
    "The parenting time cut based on actual costs",
    "The cost of living difference when a parent lives in another state",
    "Social Security paid to the child on a parent's record, and court collection fees",
    "Adjustments a court can make under Section V",
  ],
};

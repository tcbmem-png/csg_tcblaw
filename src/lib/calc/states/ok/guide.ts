import type { StateGuide } from "@/components/state-pages/guide";
import { OK_EFFECTIVE_DATE } from "./calc";

export const OK_GUIDE: StateGuide = {
  code: "OK",
  name: "Oklahoma",
  cite: "43 O.S. §§ 118 to 119",
  scheduleEffectiveDate: OK_EFFECTIVE_DATE,
  intro:
    "Oklahoma adds the parents' gross incomes together and looks up one amount for all the children. Each parent carries a share. When each parent has at least 121 overnights a year, a factor takes the time into account.",
  steps: [
    {
      title: "Start with gross income",
      cite: "43 O.S. §§ 118A, 118B",
      body: "Monthly income before taxes. Take off self-employment tax, court-ordered alimony from an earlier case, court-ordered payments on marital debt, and support paid for children living elsewhere.",
    },
    {
      title: "Take off for other children at home",
      cite: "43 O.S. § 118C(D)",
      body: "Look up what the schedule gives for those children on this parent's income alone. Three quarters of it comes off.",
    },
    {
      title: "Look up the amount and split it",
      cite: "43 O.S. §§ 118D(C), 119",
      body: "Add the two incomes and find the row at or just under the total. Each parent's share matches their share of the income.",
    },
    {
      title: "121 overnights with each parent",
      cite: "43 O.S. § 118E",
      body: "The amount is multiplied by 2 at 121 to 131 overnights, 1.75 at 132 to 143, and 1.5 from 144. Each parent's share is weighed by the time the children spend with the other. The larger pays the difference, and never more than without the adjustment. A parent with more than 205 overnights does not pay base support.",
    },
    {
      title: "Add child care, insurance and travel",
      cite: "43 O.S. §§ 118D(G), 118F(H), 118G",
      body: "Child care for work or school, the children's health insurance, and visitation travel if ordered are split by share. Each parent gets credit for what they pay.",
    },
    {
      title: "Cash medical support",
      cite: "43 O.S. § 118F(F); OAC 340:25-5-168",
      body: "When a child has no health insurance, $115 a month for that child is split by share. It stays within 5% of the paying parent's gross income. Below a set income nothing is added: $5,288 a month for one child, $6,663 for two, and $1,375 more for each child after that.",
    },
    {
      title: "Benefits the children get",
      cite: "43 O.S. § 118B(F), (G)",
      body: "Social Security or veterans' benefits paid to the children on a parent's record count as that parent's income. If that parent pays support, the benefits come off it.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "43 O.S. §§ 118(A), 118H",
      body: "The amount is presumed right. A court that orders a different one must explain in writing why it is better for the children.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "43 O.S. § 118B(A)",
      body: "Wages, tips, commissions, bonuses, severance and military pay, and also dividends, pensions, rent, interest, Social Security, workers' compensation, unemployment, disability, prizes and alimony from someone else.",
    },
    {
      title: "What does not",
      cite: "43 O.S. § 118B(B)",
      body: "Support received for other children, adoption assistance, foster care payments, a child's own income, and public assistance based on need, such as TANF, SSI and food stamps.",
    },
    {
      title: "Self-employment",
      cite: "43 O.S. § 118B(D)",
      body: "Receipts, less ordinary and reasonable expenses. Fast depreciation is not one of them. The form takes off 7.65% for the employer's half of the tax.",
    },
    {
      title: "Income a parent could earn",
      cite: "43 O.S. § 118B(C)",
      body: "A court can use this month's income, last year's average, or what a parent could earn. It can look to minimum wage for at least 25 hours a week. It usually cannot assume income for a parent who is permanently disabled or has been incarcerated for more than 180 days.",
    },
  ],
  sources: [
    "The schedule and every line of the math come from Human Services' own calculator, the Child Support Computation spreadsheet dated May 1, 2025, which the state still posted on December 29, 2026.",
    "We ran 120 made-up families through that spreadsheet's formulas that day, each with either parent paying. Every line matched to the cent.",
    "43 O.S. §§ 118 to 118H and 119 were read on Justia's 2025 copy. The schedule there starts and ends at the same amounts.",
    "The state's quadrennial review page gives May 1, 2026 as the date of the current guidelines. We found no newer schedule or form, so this page uses the ones the state posts.",
  ],
  limits: [
    "Families where each parent has at least one of the children most of the time. The statute runs the guidelines for each home and orders the difference (§ 118D(D))",
    "Support for someone who is not a parent, when both parents owe",
    "The extra a court may add above $15,000 a month together or for more than six children",
    "Medical bills insurance does not cover, which the parents split by share",
  ],
};

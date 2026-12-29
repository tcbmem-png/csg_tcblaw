import type { StateGuide } from "@/components/state-pages/guide";
import { MD_EFFECTIVE_DATE } from "./calc";

const S = "Md. Code, Family Law § 12-";

export const MD_GUIDE: StateGuide = {
  code: "MD",
  name: "Maryland",
  cite: "Md. Code, Family Law §§ 12-201 to 12-204",
  scheduleEffectiveDate: MD_EFFECTIVE_DATE,
  intro:
    "Maryland adds the parents' incomes together and looks up one amount for all the children. Each parent carries a share. When each parent has the children at least 92 nights a year, a second formula counts the nights.",
  steps: [
    {
      title: "Find each parent's adjusted income",
      cite: `${S}201`,
      body: "Start with actual monthly income before taxes. Subtract child support and alimony already being paid. A parent with other children at home more than 92 nights a year can subtract 75% of the schedule amount for them. Alimony awarded in the same case moves from one parent's income to the other's.",
    },
    {
      title: "Look up the basic amount and split it",
      cite: `${S}204(a), (e)`,
      body: "Add the two adjusted incomes and find the row. Between two rows, use the higher one. Each parent's share matches their share of the income. The schedule runs to $30,000 a month and six children.",
    },
    {
      title: "Add the costs",
      cite: `${S}204(g) to (i)`,
      body: "Work-related child care, the children's health insurance and extraordinary medical costs are split by the same shares. So are special schooling and travel between homes, by agreement or court order. A parent gets credit for what they pay directly.",
    },
    {
      title: "When the children live with one parent",
      cite: `${S}204(l)`,
      body: "The other parent pays their share of the basic amount and the costs, less what they already pay directly.",
    },
    {
      title: "When the children live with both",
      cite: `${S}204(f), (m)`,
      body: "Shared custody means more than 25% of the nights with each parent, 92 or more. The basic amount is multiplied by one and a half. Each parent owes their share for the time the children spend with the other. The smaller amount comes off the larger.",
    },
    {
      title: "Few nights, a little more",
      cite: `${S}204(m)(2)`,
      body: "A parent with 92 to 109 nights owes 2% to 10% more, so support does not drop all at once at the 92nd night.",
    },
    {
      title: "Never more than without shared custody",
      cite: `${S}204(m)(5)`,
      body: "Shared custody support cannot be higher than the same parent would owe if the children lived with the other parent.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}202`,
      body: "The amount is presumed right. A court can order a different one when the evidence shows the guidelines would be unjust or inappropriate. It must say why in writing or on the record.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}201(b)`,
      body: "Income from any source: wages, commissions, bonuses, self-employment, pensions, interest, Social Security, workers' compensation, unemployment, disability and alimony received.",
    },
    {
      title: "What may count",
      cite: `${S}201(b)`,
      body: "Severance pay, capital gains, gifts and prizes, depending on the case.",
    },
    {
      title: "What does not",
      cite: `${S}201(b)`,
      body: "Benefits based on need, such as cash assistance, SSI and food stamps.",
    },
    {
      title: "Self-employment",
      cite: `${S}201(b)`,
      body: "Gross receipts, less the ordinary and necessary expenses of making the income.",
    },
    {
      title: "Income a parent could earn",
      cite: `${S}204(b)`,
      body: "A court can use potential income when a parent is poor by choice. Not for a parent who is incarcerated, who cannot work because of a disability, or who is caring for their child under 2.",
    },
  ],
  sources: [
    "The statutes and the schedule were read on mgaleg.maryland.gov on December 29, 2026. Every row of the schedule was checked against the statute.",
    "We ran 56 made-up families through the state's calculator that day, primary and shared custody. 46 matched to within two cents before the cap described below. The other ten are explained by the last two notes.",
    "The state's calculator does not apply the shared custody cap. Its worksheet has a note that points to it. We apply it and show both figures.",
    "In shared custody, the state's calculator looks up the basic amount before it subtracts for other children. The statute and line 4 of the court's Worksheet B use income after. We follow the statute.",
    "The state's calculator gives no amount for one income, or two together, under about $1,150. The statute's first row covers $0 to $1,200, so we use it.",
  ],
  limits: [
    "What a court would order above $30,000 a month together. The last row is shown there",
    "More than six children. The amount for six is shown",
    "Income a court would assign to a parent who could earn more",
    "Benefits paid to the child because a parent is disabled or retired, which are credited to that parent (§ 12-204(j))",
    "Some children living with each parent",
    "Children living with someone other than a parent",
  ],
};

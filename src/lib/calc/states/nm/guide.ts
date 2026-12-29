import type { StateGuide } from "@/components/state-pages/guide";
import { NM_EFFECTIVE_DATE } from "./calc";

const S = "NMSA 1978, § 40-4-11.1";

export const NM_GUIDE: StateGuide = {
  code: "NM",
  name: "New Mexico",
  cite: "NMSA 1978, § 40-4-11.1; 8.50.108.10 NMAC",
  scheduleEffectiveDate: NM_EFFECTIVE_DATE,
  intro:
    "New Mexico adds the parents' gross incomes together and looks up one amount for all the children. Each parent carries a share. A low income is looked at alone. When each parent has the children at least 35% of the time, a second worksheet counts the days.",
  steps: [
    {
      title: "Start with gross income",
      cite: `${S}(C)`,
      body: "Monthly income before taxes. Take off alimony paid, support paid for earlier children under a court order, and a reasonable amount for earlier children at home.",
    },
    {
      title: "Look up the amount and split it",
      cite: `${S}(G)`,
      body: "Add the two incomes and find the row. Each parent's share matches their share of the income.",
    },
    {
      title: "Add insurance, child care and other costs",
      cite: `${S}(J), (K)`,
      body: "The children's health and dental insurance and work-related child care are split by share. So can be uninsured medical costs over $100 a year for each child, special schooling and long-distance visits. Each parent gets credit for what they pay.",
    },
    {
      title: "Check a low income",
      cite: "8.50.108.10(B) NMAC",
      body: "The schedule has a shaded area. When the paying parent's income falls in it, only that income counts. They owe the full amount in that row, and none of the added costs. The area ends at $1,800 for one child, $2,200 for two, $2,500 for three, $2,700 for four, $2,900 for five and $3,100 for six.",
    },
    {
      title: "35% of the time with each parent",
      cite: `${S}(F)(4), (H)(2)`,
      body: "From 128 days a year each, Worksheet B applies. The schedule amount is raised by half and split by income. Each parent keeps the part for the days the children are with them, and the larger remainder pays the difference. The low-income step does not apply.",
    },
    {
      title: "Income over $40,000 a month together",
      cite: "8.50.108.10 NMAC",
      body: "The top row, plus 5.4% to 11.6% of the income above it.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}(A), (L)`,
      body: "The amount is presumed right. A court that orders a different one must say why. Support over 40% of the paying parent's gross income is presumed a substantial hardship.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}(C)(2)`,
      body: "Income from any source: wages, tips, commissions, bonuses, dividends, pensions, interest, capital gains, Social Security, workers' compensation, unemployment, disability, prizes, alimony received, and in-kind benefits that cut living costs.",
    },
    {
      title: "What does not",
      cite: `${S}(C)(2)(a)`,
      body: "Public assistance based on need, SSI, a child's own earnings, and child support received for other children. A new spouse's income is not counted.",
    },
    {
      title: "Self-employment and rent",
      cite: `${S}(C)(2)(b)`,
      body: "Receipts, less the ordinary and necessary costs of earning them. A court can leave out costs it finds inappropriate.",
    },
    {
      title: "Income a parent could earn",
      cite: `${S}(D), (E)`,
      body: "A court can use what a parent could earn when they choose not to work or to work less. It weighs jobs, skills, health and care for a child under six. It cannot do this for a parent incarcerated for 180 days or longer.",
    },
  ],
  sources: [
    "The statute was read on womenslaw.org, updated April 16, 2026, and the rule at Cornell's Legal Information Institute, both on December 29, 2026.",
    "The schedule and its shaded area come from the New Mexico courts' own calculator. Rows at four incomes were checked against the copy the Third Judicial District Court publishes.",
    "We ran 72 made-up families through the courts' calculator that day, on both worksheets. Every schedule amount and award matched to the cent.",
    "The statute's instructions say to round income to the nearest $50. The schedule now runs in ranges, $1,501 to $1,550 and so on, so we use the range the income falls in, as the courts' calculator does.",
    "Worksheet B rounds each parent's days to a whole percent of the year, as the courts' calculator does.",
  ],
  limits: [
    "Visits of a month or longer, when a court may lower support for that time (§ 40-4-11.1(H)(1))",
    "Different schedules for different children, or some children living with each parent",
    "More than six children. The schedule stops at six",
    "The amount for earlier children at home, which a court sets (§ 40-4-11.1(C)(2)(e))",
    "Children living with someone other than a parent",
  ],
};

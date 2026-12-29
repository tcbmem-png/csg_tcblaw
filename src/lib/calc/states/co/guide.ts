import type { StateGuide } from "@/components/state-pages/guide";
import { CO_EFFECTIVE_DATE } from "./calc";

export const CO_GUIDE: StateGuide = {
  code: "CO",
  name: "Colorado",
  cite: "C.R.S. § 14-10-115",
  scheduleEffectiveDate: CO_EFFECTIVE_DATE,
  intro:
    "Colorado adds both parents' gross income, looks up one amount for the children, splits it by share, and gives each parent a credit for their overnights. New rules took effect March 1, 2026.",
  steps: [
    {
      title: "Adjust each parent's gross income",
      cite: "§ 14-10-115(5), (6); JDF 1821, lines 1 and 2",
      body: "Support paid for other children comes off, and so does 75% of the schedule amount for other children at home. Maintenance moves from the parent who pays it to the parent who gets it.",
    },
    {
      title: "Maintenance that isn't taxed",
      cite: "§ 14-10-115(3), (5); JDF 1821, section 4",
      body: "It is raised first: times 1.25 when the parents have $10,000 a month or less together, times 1.33 above that. For a different former spouse it is always 1.25.",
    },
    {
      title: "Look up the amount and split it",
      cite: "§ 14-10-115(7)(a), (b)",
      body: "Both incomes together find one amount on the schedule. Between rows it is worked out in proportion. Each parent has a share that matches their share of income.",
    },
    {
      title: "Credit for overnights",
      cite: "§ 14-10-115(8)(b), (h)",
      body: "Every overnight counts. A table turns overnights into a credit, from almost nothing for a few to 50% at half the year. The credit comes off that parent's share. There is no longer a 93-night cliff.",
    },
    {
      title: "Self-support reserve",
      cite: "§ 14-10-115(3)(g.5), (7)(a)(V)",
      body: "The reserve is the state minimum wage for 29 hours a week. Above it, a parent owes no more than part of what is left over the reserve: 80% for one child, up to 95% for six.",
    },
    {
      title: "Income between $650 and the reserve",
      cite: "§ 14-10-115(7)(a)(III)(B), (C)",
      body: "The basic amount drops to $50 for one child, $70 for two, and up to $150 for six. With costs added, the total stops at 10% of income.",
    },
    {
      title: "Up to full-time minimum wage",
      cite: "§ 14-10-115(7)(a)(IV)",
      body: "The total stops at 20% of income.",
    },
    {
      title: "Income of $650 or less",
      cite: "§ 14-10-115(7)(a)(III)(A)",
      body: "Support is $10 a month, or less if overnights bring it under $10.",
    },
    {
      title: "Child care, insurance and medical costs",
      cite: "§ 14-10-115(9), (10); JDF 1821, lines 8 to 12",
      body: "Split by share. A parent who already pays more than their share gets the difference back in the support amount.",
    },
    {
      title: "Children on different schedules",
      cite: "§ 14-10-115(8)(b), (c)",
      body: "Add up the overnights for each child and divide by the number of children. The same steps follow, even when some children live with each parent.",
    },
    {
      title: "Above $40,000 a month together",
      cite: "§ 14-10-115(7)(a)(VII)",
      body: "The schedule stops. The court decides, and the basic amount can't be less than the top row.",
    },
    {
      title: "Reasons to change the number",
      cite: "§ 14-10-115(8)(e)",
      body: "The court can order a different amount when the guideline would be unfair, and must say why.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "§ 14-10-115(5)(a)(I)",
      body: "Income from any source, before taxes: pay, tips, commissions, bonuses, pensions, Social Security, unemployment, workers' compensation, disability, interest, gifts, and maintenance received.",
    },
    {
      title: "What does not",
      cite: "§ 14-10-115(5)(a)(II)",
      body: "Child support received, public assistance based on need, income from a second job past 40 hours a week, and Social Security paid for a child.",
    },
    {
      title: "Self-employment",
      cite: "§ 14-10-115(5)(a)(III)",
      body: "Gross receipts less ordinary and necessary business costs.",
    },
    {
      title: "Income a parent could earn",
      cite: "§ 14-10-115(5)(b)",
      body: "Counted when a parent chooses not to work or to work less. Not for a parent who can't work, or who cares for a child of both parents under 24 months.",
    },
  ],
  sources: [
    "The schedule and the parenting time table are from House Bill 25-1159, on the legislature's site. All 800 rows and all 367 credits were read from it and checked by fingerprint on December 29, 2026.",
    "The steps follow the courts' worksheet, JDF 1821, revised December 1, 2026.",
    "The free calculator we found that the state uses asks for an account, so this page has not been compared with it. Five worked examples that Colorado law firms have published for the 2026 rules match to the dollar.",
    "The reserve uses the state minimum wage: $15.16 in 2026 and $15.71 from January 1, 2027.",
  ],
  limits: [
    "Cities with a higher minimum wage. The reserve uses the state's",
    "Maintenance that is taxed, from orders before 2019. It moves over dollar for dollar",
    "Social Security paid for a child because of the paying parent, which comes off that parent's share (§ 14-10-115(11)(c))",
    "The limit on the deduction for support paid for other children, which can't pass the schedule amount (§ 14-10-115(6))",
    "Past-due support",
    "More than six children",
  ],
};

import type { StateGuide } from "@/components/state-pages/guide";
import { UT_EFFECTIVE_DATE } from "./calc";

const S = "Utah Code § 81-6-";

export const UT_GUIDE: StateGuide = {
  code: "UT",
  name: "Utah",
  cite: "Utah Code Title 81, Chapter 6",
  scheduleEffectiveDate: UT_EFFECTIVE_DATE,
  intro:
    "Utah adds the parents' incomes together and looks up one amount for all the children. Each parent carries a share. What happens next depends on where the children live: with one parent, with both, or some with each.",
  steps: [
    {
      title: "Find each parent's adjusted income",
      cite: `${S}204`,
      body: "Start with gross monthly income. Subtract alimony and child support ordered earlier. A parent with other children at home with a current spouse can subtract a share for them.",
    },
    {
      title: "Look up the base amount and split it",
      cite: `${S}304`,
      body: "Add the two adjusted incomes and find the row. Each parent's share matches their share of the income. The table stops at $100,000 a month together and at six children.",
    },
    {
      title: "When the children live with one parent",
      cite: `${S}205`,
      body: "The other parent pays their share. If that parent earns $2,450 a month or less, the low income table is checked too, and the smaller amount is used. The least is $30 a month.",
    },
    {
      title: "When the children live with both",
      cite: `${S}206`,
      body: "Joint custody means at least 111 overnights a year with each parent. The parent with fewer nights starts with their share. Each night over 110 takes off a little, and each night over 130 takes off about three times as much. If the result falls below zero, the other parent pays.",
    },
    {
      title: "When some children live with each",
      cite: `${S}207`,
      body: "Each parent owes their share for the children living with the other. The smaller amount comes off the larger.",
    },
    {
      title: "Add the minimal child care award",
      cite: `${S}209, -306`,
      body: "New for orders entered or changed on or after January 1, 2027. The paying parent adds a set amount for each child under 13, by age and income, from $204 to $450 a month. It does not apply when support comes from the low income table. A court can change it, or set it at zero when there will be no child care costs.",
    },
    {
      title: "Split the real costs in half",
      cite: `${S}208, -209`,
      body: "The parents share equally the children's health premium, uninsured medical costs, and actual work-related child care.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}202`,
      body: "The amount is presumed right. A court can order a different one when the evidence shows the guideline would be unjust, inappropriate, or not in the child's best interest.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}203`,
      body: "Income from nearly any source before taxes: wages, self-employment, pensions, interest, unemployment, workers' compensation, disability and more.",
    },
    {
      title: "One full-time job",
      cite: `${S}203`,
      body: "Earned income is limited to the equivalent of one full-time job.",
    },
    {
      title: "What does not",
      cite: `${S}203`,
      body: "Benefits based on need, such as cash assistance, SSI, Medicaid, food stamps and housing help.",
    },
    {
      title: "Self-employment",
      cite: `${S}203`,
      body: "Gross receipts, less the expenses the business needs to run.",
    },
    {
      title: "Benefits paid for the child",
      cite: `${S}203`,
      body: "Social Security paid to a child on a parent's record is credited to that parent.",
    },
  ],
  sources: [
    "The statutes and both tables were read on le.utah.gov on December 29, 2026. Every row of the tables was checked against the statute.",
    "We ran 59 made-up families through the state's calculator, version 6_2_1, that day: sole, joint and split custody, low incomes, and other children at home. Every result matched to the dollar.",
    "The state's calculator does not work out the 2027 child care award. That part follows the statute's table alone. The table's first two rows overlap between $4,573 and $4,752. We use the first row there.",
    "The state's worksheets round percentages to the tenth. So do we.",
  ],
  limits: [
    "Children born after an earlier order. When it is changed, they can only soften an increase (§ 81-6-202(8))",
    "Lower support while the children are on extended visits, 12 or 25 of 30 days in a row (§ 81-6-211)",
    "How a court would treat the child care award together with actual child care costs",
    "Income a court would assign to a parent who could earn more",
    "A pause in support during a long incarceration (§ 81-6-211.5)",
    "Children living with someone other than a parent",
    "A set amount above $100,000 a month together, or for more than six children. The table's last figure is the least",
  ],
};

import type { StateGuide } from "@/components/state-pages/guide";
import { MA_EFFECTIVE_DATE } from "./calc";

export const MA_GUIDE: StateGuide = {
  code: "MA",
  name: "Massachusetts",
  cite: "Child Support Guidelines, § II",
  scheduleEffectiveDate: MA_EFFECTIVE_DATE,
  intro:
    "Massachusetts works in weekly amounts and starts from gross income. The Trial Court's worksheet, CJD 304, finds one amount for the children and splits it by share. These guidelines took effect December 1, 2025.",
  steps: [
    {
      title: "Find each parent's available income",
      cite: "§§ I, II.H to II.K; lines 2a to 3a",
      body: "Gross weekly income, less support paid for others and what the parent pays for health, dental and vision insurance.",
    },
    {
      title: "Look up the amount for one child",
      cite: "Table A; line 3e",
      body: "Both parents' available income together. The first dollars count for more, from 22% at low incomes to 10% near the top.",
    },
    {
      title: "Adjust for number and age",
      cite: "Tables B and C; lines 3f to 4c",
      body: "Two children are 1.4 times one child, three are 1.68, four are 1.85, five are 1.94. Children 18 or older bring it down, by up to 25%.",
    },
    {
      title: "Split it",
      cite: "§ II.D; line 5",
      body: "Each parent's share is a whole percent. With equal time, or children split between homes, the worksheet runs both ways and the smaller side comes off the larger.",
    },
    {
      title: "Share the child care",
      cite: "§ II.E; line 6",
      body: "Up to $430 a week for each child, split by the same shares.",
    },
    {
      title: "Low income",
      cite: "§ II.C.1; line 5c",
      body: "At $391 a week or less, a parent's share is $15 to $33 before child care. The court can go higher or lower, down to $0.",
    },
    {
      title: "Unequal incomes",
      cite: "Lines 6d, 6e, 7a and 7b",
      body: "When support would be under 10% of the receiving parent's income, a cap can bring it down, but not below the low-income amount.",
    },
    {
      title: "Social Security paid for the children",
      cite: "§ I.A.9 note 1; lines 2c and 7c",
      body: "It counts as income of the parent whose record it is paid on. When that parent pays support, what the other parent gets directly comes off the amount.",
    },
    {
      title: "Above $450,000 a year together",
      cite: "§ II.C.2; line 8",
      body: "The amount at $450,000 is the least. Anything on income above that is up to the court.",
    },
    {
      title: "Reasons to change the number",
      cite: "§ IV",
      body: "Among them: special needs, large health, travel or child care costs, time well under a third or between a third and half, and a parent left unable to support themselves. An order of 40% or more of the payor's available income is presumed to be a substantial hardship.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "§ I.A",
      body: "Gross income from any source: wages, self-employment after ordinary costs, bonuses, interest, pensions, Social Security, unemployment, workers' compensation, rent, and the earned income credit.",
    },
    {
      title: "What does not",
      cite: "§ I.A",
      body: "Help based on need, such as SNAP, TAFDC and SSI, and a guardian's income when the guardian isn't a parent.",
    },
    {
      title: "Overtime and second jobs",
      cite: "§ I.B",
      body: "The court may count none, some or all of it. When it starts after an order, it is presumed not to count later.",
    },
    {
      title: "Income a parent could earn",
      cite: "§ I.D, E",
      body: "The court may use earning ability instead of pay when a parent could reasonably earn more. It looks at health, skills, work history and local jobs. Jail doesn't count as choosing not to work.",
    },
  ],
  sources: [
    "Checked against the court's own electronic worksheet (CJD 304, 12/01/2025) on December 29, 2026. All 300 made-up families match to the dollar, and so do the lines before the total.",
    "The rules are from the Trial Court's Child Support Guidelines, effective December 1, 2025. The tables are the ones inside the court's worksheet.",
    "With Social Security paid for the children and equal or split time, the court's worksheet can remember an earlier entry and settle on a different answer. One of the 300 did. Started fresh, it matched.",
  ],
  limits: [
    "Whether support is ordered at all for a child 18 or older, which is up to the court (§ II.F)",
    "More than five children: the order should be at least the amount for five (§ II.L)",
    "Medical bills insurance doesn't cover. The parent receiving support pays the first $250 a year (§ II.J)",
    "College costs (§ II.G) and other expenses such as private school (§ II.M)",
    "A child with more than two legal parents (§ II.D.5)",
    "Alimony between the same two parents (§ II.A)",
  ],
};

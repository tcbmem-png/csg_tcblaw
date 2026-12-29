import type { StateGuide } from "@/components/state-pages/guide";
import { ME_EFFECTIVE_DATE } from "./calc";

export const ME_GUIDE: StateGuide = {
  code: "ME",
  name: "Maine",
  cite: "19-A M.R.S. §§ 2001 to 2012",
  scheduleEffectiveDate: ME_EFFECTIVE_DATE,
  intro:
    "Maine adds both parents' yearly gross income, finds the closest row in its table, and gets a weekly amount for each child. Each parent owes their share of income.",
  steps: [
    {
      title: "Add both incomes",
      cite: "§ 2006(1); FM-040, lines 3 to 7",
      body: "Yearly gross income, less support a parent already pays for other children or a former spouse.",
    },
    {
      title: "Find the weekly amount",
      cite: "§ 2006(1); line 9",
      body: "The table row closest to the parents' income gives an amount for each child. Multiply by the number of children.",
    },
    {
      title: "Add the children's costs",
      cite: "§ 2006(3); lines 10 to 13",
      body: "Health insurance, child care for children under 12, and regular medical costs insurance doesn't cover.",
    },
    {
      title: "Split it by income",
      cite: "§ 2006(4); line 14",
      body: "The parent who gives less care pays their share. Costs they already pay directly come off. The worksheet uses whole percents.",
    },
    {
      title: "Other children at home",
      cite: "§ 2006(5)(A); line 6",
      body: "The paying parent's income drops by a year of table support for other children in their home, figured on their income alone.",
    },
    {
      title: "Low income",
      cite: "§ 2006(5)(C)",
      body: "Below $16,800 a year, after other children come off, support is no more than 10% of weekly income. A little above that, the table's shaded reserve sets a lower amount from the paying parent's income alone. Neither rule can raise support.",
    },
    {
      title: "About equal care",
      cite: "§ 2006(5)(D), (D-1); FM-040A",
      body: "The table amount goes up by half and is split by income. The higher earner pays the smaller of two numbers: the gap between the shares, or what they would owe if the children lived with the other parent. Costs are shared by income.",
    },
    {
      title: "Some children with each parent",
      cite: "§ 2006(5)(E)",
      body: "Each parent's support is worked out for the children in the other home. The parent who owes more pays the difference.",
    },
    {
      title: "Above $400,000 a year",
      cite: "§ 2006(5)(B)",
      body: "The table stops there. Support is presumed to be at least the $400,000 amount.",
    },
    {
      title: "Reasons to change the number",
      cite: "§ 2007",
      body: "The court can depart from the guidelines when the result would be unfair or not in the child's best interest, and must say why in writing.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "§ 2001(5)(A), (B)",
      body: "Pay, commissions, bonuses, dividends, severance, pensions, interest, trusts, annuities, capital gains, Social Security, disability, workers' compensation, prizes, spousal support from someone else, and grants for living costs. Work perks count when they lower living costs.",
    },
    {
      title: "Self-employment and rent",
      cite: "§ 2001(5)(C)",
      body: "What comes in, less ordinary and necessary costs. The court can leave out some costs that tax rules allow.",
    },
    {
      title: "What does not",
      cite: "§ 2001(5)(A), (G)",
      body: "TANF, SSI, SNAP and general assistance. Child support for other children.",
    },
    {
      title: "Income a parent could earn",
      cite: "§ 2001(5)(D)",
      body: "Counted when a parent chooses not to work or to work less. A parent caring for a child under 2 is not expected to work, unless there is proof otherwise.",
    },
  ],
  sources: [
    "The table is the state's, posted February 14, 2023 (court form FM-084, Rev. 01/23). All 673 rows were read from the state's PDF and checked by fingerprint on December 29, 2026.",
    "Checked against the state's own worksheet page on December 29, 2026: 75 of 76 made-up families match line by line. In the last one that page kept counting one child instead of two.",
    "The state's page uses the low-income reserve even when it is higher than the regular amount. The statute says not to, so this page uses the lower one and shows both.",
    "The state's page does not work out equal care or split homes. Those follow the statute and the courts' supplemental worksheet, FM-040A.",
    "The low-income reserve follows the shading on the table. The statute's text still names $22,800, from an older table.",
  ],
  limits: [
    "Biweekly orders. Double the weekly number",
    "Children of different ages leaving support at different times (§ 2006(8)(E))",
    "Past-due support",
    "More than six children",
    "Medical costs when each parent has some of the children",
    "Care by a relative who is not a parent (§ 2006(4))",
  ],
};

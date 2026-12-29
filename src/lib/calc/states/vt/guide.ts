import type { StateGuide } from "@/components/state-pages/guide";
import { VT_EFFECTIVE_DATE } from "./calc";

export const VT_GUIDE: StateGuide = {
  code: "VT",
  name: "Vermont",
  cite: "15 V.S.A. §§ 650 to 663",
  scheduleEffectiveDate: VT_EFFECTIVE_DATE,
  intro:
    "Vermont turns each parent's gross income into after-tax income with its own table, adds the two together, looks up one amount for the children, and splits it by share.",
  steps: [
    {
      title: "Turn gross income into after-tax income",
      cite: "§ 653(1); Forms 131A and 131C, line 3",
      body: "The state publishes a table, so everyone at the same income gets the same tax. In sole custody the parent with the children has a separate column. In shared custody both parents use one table.",
    },
    {
      title: "Take off what a parent already pays",
      cite: "§§ 653(1), 656a",
      body: "Support paid for other children, the children's health insurance, court-ordered spousal support, and the extra tax on self-employment. A parent with other children takes off the table amount for them.",
    },
    {
      title: "Look up the amount and split it",
      cite: "§§ 654, 656(a)",
      body: "Both parents' available income together finds one row. Child care, unusual medical costs and unusual school costs are added. Each parent owes their share of income.",
    },
    {
      title: "Low income",
      cite: "§§ 653(7), 656(b), (c)",
      body: "Whichever parent pays keeps $1,596 a month, which is 120% of the federal poverty line. Support stops where it would cut into that. With less than $50 left, the state's form recommends $50.",
    },
    {
      title: "Shared custody, 30% of nights or more",
      cite: "§ 657(a)",
      body: "The table amount goes up by half, for two homes. The parent with less time gets credit for their share of nights.",
    },
    {
      title: "Between 25% and 30% of nights",
      cite: "§ 657(b)",
      body: "The same steps, with part of the credit taken back: 10% of it at 25%, down to 2% at 29%.",
    },
    {
      title: "Never more than without sharing",
      cite: "§ 657(c); Form 131C, line 18",
      body: "The shared custody amount can't be more than the parent would owe without the shared custody steps.",
    },
    {
      title: "Some children with each parent",
      cite: "§ 657(e)",
      body: "Each parent's support for the children in the other home is worked out. The smaller comes off the larger.",
    },
    {
      title: "Above about $30,000 a month",
      cite: "§ 656(d)",
      body: "The table stops at $30,025 of available income together. Above that the court decides.",
    },
    {
      title: "Reasons to change the number",
      cite: "§ 659",
      body: "The court can adjust an unfair amount after looking at the child's resources and needs, how the child would have lived, both parents' resources, inflation, and school or travel costs.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "§ 653(5)",
      body: "Income from any source: pay, bonuses, pensions, Social Security, unemployment, workers' compensation, disability, interest, gifts, prizes, and spousal support received. Self-employment and rent count after ordinary costs.",
    },
    {
      title: "What does not",
      cite: "§ 653(5)",
      body: "Public assistance based on need, such as SSI, food stamps and Reach Up.",
    },
    {
      title: "Income a parent could earn",
      cite: "§ 653(5)",
      body: "Counted when a parent is out of work or underemployed by choice, unless they can't work, are in job training, or it is best for the child.",
    },
    {
      title: "Property that earns nothing",
      cite: "§ 653(5)",
      body: "Interest is counted on $10,000 or more of it, apart from the home and part of a car.",
    },
  ],
  sources: [
    "The tables are the state's, updated January 2, 2024 and next due by January 2, 2028. All 1,790 rows were read from the Office of Child Support's PDFs and checked by fingerprint on December 29, 2026.",
    "Checked against the state's calculator on December 29, 2026: 289 of 300 made-up families match to the cent, line by line. In 10 the state's calculator lets a parent's income fall below zero, and the page stops at zero. In one it shows nothing owed where the state's form sets $50. Its number can also lag when other children are entered, because it reads the table too early. Changing any amount and changing it back corrects it.",
    "The state's calculator does not apply the limit in § 657(c), and at exactly 25% of nights it takes none of the credit back. The page follows the statute and the state's own instructions, and shows both numbers when the limit matters.",
    "The $1,596 reserve took effect February 2, 2026, and the self-employment figures January 1, 2026.",
  ],
  limits: [
    "A child in state custody",
    "A maintenance supplement, which the court can add when the child's two homes are far apart in means (§ 661)",
    "Past-due support",
    "More than six children",
    "Costs a paying parent covers directly, in sole custody. The state's form splits all the costs and gives no credit for these",
    "Cash paid toward health coverage in place of insurance (§ 658)",
  ],
};

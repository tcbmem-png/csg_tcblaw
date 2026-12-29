import type { StateGuide } from "@/components/state-pages/guide";
import { NE_EFFECTIVE_DATE } from "./calc";

export const NE_GUIDE: StateGuide = {
  code: "NE",
  name: "Nebraska",
  cite: "Neb. Ct. R. §§ 4-201 to 4-222",
  scheduleEffectiveDate: NE_EFFECTIVE_DATE,
  intro:
    "Nebraska adds both parents' net incomes together and looks up one amount for the children. Each parent carries a share. A joint custody worksheet is used when each parent has the children more than 142 days a year.",
  steps: [
    {
      title: "Start with net income",
      cite: "§ 4-205",
      body: "Gross monthly income less taxes and Social Security. Then retirement: what the job requires, or up to 4% of gross. Then support already paid for other children, and the parent's own health insurance up to 5% of gross.",
    },
    {
      title: "Look up the amount",
      cite: "§ 4-203, Table 1",
      body: "The table runs from $500 to $20,000 a month for both parents together. Above that the court may add 10% to 14% of the rest.",
    },
    {
      title: "Add the children's health insurance",
      cite: "§ 4-215(A)",
      body: "The children's part of the premium is added, the total is split by share, and the parent who pays the premium gets credit for it.",
    },
    {
      title: "What the paying parent keeps",
      cite: "§§ 4-209, 4-218",
      body: "Support, child care and health care may not leave the paying parent under $1,330 a month net. Even then, a minimum of $50 or 10% of net income, whichever is more, should be set.",
    },
    {
      title: "Joint custody",
      cite: "§ 4-212, worksheet 3",
      body: "Over 142 days a year with each parent, the table amount is multiplied by 1.5. Each parent owes their share for the days the children are with the other. The difference is paid. From 109 to 142 days the court decides whether to use this worksheet.",
    },
    {
      title: "Child care",
      cite: "§ 4-214",
      body: "Decided apart from the support number. The cost for work or school, less the tax credit, is divided. The paying parent covers no more than their share of income.",
    },
    {
      title: "Other health costs",
      cite: "§ 4-215(B)",
      body: "Costs insurance does not pay, over $250 a year for each child, are divided by share.",
    },
    {
      title: "Reasons to change the number",
      cite: "§§ 4-203, 4-210",
      body: "Extraordinary medical costs of a parent or child, a disabled child, income above the table, foster care, long visits, or a result that would be unjust. The court gives its reason.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "§ 4-204",
      body: "Income of both parents from every source, less help based on need and the earned income tax credit. Overtime counts when it is a regular part of the job.",
    },
    {
      title: "Self-employment",
      cite: "§ 4-204",
      body: "Income after business costs. Depreciation is allowed on a straight-line basis when it is shown to be ordinary and necessary. Several years of tax returns are used.",
    },
    {
      title: "Income a parent could earn",
      cite: "§ 4-204",
      body: "A court can use earning capacity in place of actual income, looking at work history, education, skills, health and local jobs. Being in jail or prison is not treated as choosing not to work.",
    },
    {
      title: "Taxes on this page",
      cite: "§ 4-205(A)",
      body: "Estimated at 2027 federal and Nebraska rates for a single person with one exemption. If you know the net figure, enter that and the estimate is skipped.",
    },
  ],
  sources: [
    "The math follows the Nebraska Supreme Court's rules and worksheets 1, 3 and 6. We read them on nebraskajudicial.gov on December 29, 2026.",
    "All 391 rows of Table 1 were copied from the court's PDF and checked by fingerprint. The rule's own examples give the same answers here.",
    "The rule does not say how to read an income between two rows. This page uses the nearest one.",
    "For income over $20,000 the rule's text adds a percentage of the part above $20,000. Its printed example, for $30,000, adds 10% of $20,000. This page follows the text.",
    "Worksheet 6 prints a $125 limit on the child care credit for two or more children. The rule and the worksheet's example say $100, which is used here.",
    "The calculator the courts link to asks people to sign up, so we have not compared against it. This page says Being verified.",
  ],
  limits: [
    "Children who live with different parents (worksheet 2)",
    "Support for other children a parent is raising without an order (§ 4-205(E)). Enter the amount if you know it",
    "Cash medical support when no one has insurance (§ 4-215)",
    "Cuts of up to 80% during visits of 28 days or more in a 90-day period (§ 4-210)",
    "Children who live with someone other than a parent (§ 4-222)",
  ],
};

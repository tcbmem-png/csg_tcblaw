import type { StateGuide } from "@/components/state-pages/guide";
import { NJ_EFFECTIVE_DATE } from "./calc";

export const NJ_GUIDE: StateGuide = {
  code: "NJ",
  name: "New Jersey",
  cite: "Rule 5:6A, Appendix IX",
  scheduleEffectiveDate: NJ_EFFECTIVE_DATE,
  intro:
    "New Jersey works in weekly amounts. It takes taxes off each parent's income, adds the two, and looks up one amount for the children. Each parent carries a share. The parent with fewer overnights gets credit for the time.",
  steps: [
    {
      title: "Take off taxes",
      cite: "App. IX-B lines 1 to 6, App. IX-H",
      body: "The courts' table combines federal, New Jersey, Social Security and Medicare withholding. Required retirement, union dues and support for other children come off too. Income that isn't taxed goes on after.",
    },
    {
      title: "Look up the amount and split it",
      cite: "App. IX-B lines 7, 8 and 14, App. IX-F",
      body: "One weekly amount for both parents' net income, to the nearest $10. Each parent's share is rounded to a whole percent.",
    },
    {
      title: "Add child care, insurance and regular costs",
      cite: "App. IX-B lines 9 to 12, App. IX-E",
      body: "Work-related child care counts after the federal and New Jersey credits. The children's insurance, regular health costs over $250 a child a year, and other costs the court approves are added and split. A parent gets credit for what they pay directly.",
    },
    {
      title: "Fewer than two overnights a week",
      cite: "App. IX-B line 20",
      body: "Food and travel are taken to be 37% of the amount. The parent who pays may get that part back for the share of the year the children are with them.",
    },
    {
      title: "Shared parenting",
      cite: "App. IX-B, shared lines 9 to 15, App. IX-A ¶ 14",
      body: "Starts at two overnights a week, 28% of the year, not counting vacations and holidays, in a home set up for the children. Housing for the second home is added: 38% of the amount, times that parent's share of the year, times two. The result can run either way.",
    },
    {
      title: "The first home has to have enough",
      cite: "App. IX-A ¶ 14(e), App. IX-B line 36",
      body: "If the home where the children mostly live would have less than twice the poverty line, the shared worksheet isn't used. The sole parenting worksheet is.",
    },
    {
      title: "Low income",
      cite: "App. IX-A ¶¶ 7(h), 20(a)",
      body: "The parent who pays keeps $460 a week, 150% of the poverty line, unless the other parent would have less than that. The court still sets a dollar amount, at least $5 a week.",
    },
    {
      title: "Other children",
      cite: "App. IX-B lines 22 to 24 and 30 to 32",
      body: "The order is worked out twice, with and without support for a parent's other children, and the two are averaged.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "App. IX-B lines 1 to 5",
      body: "All earned and unearned income that recurs or adds to what a parent has over time: wages, business income, rent, unemployment, disability, pensions and more. For monthly amounts divide by 4.3. For yearly amounts divide by 52.",
    },
    {
      title: "What does not",
      cite: "App. IX-B line 5",
      body: "Benefits based on need: TANF, SNAP, SSI and rent help.",
    },
    {
      title: "Alimony",
      cite: "App. IX-B lines 1b, 1c, 4a and 4b",
      body: "Set first. It comes off the parent who pays it and goes on for the parent who gets it. Orders before 2019 may still be taxed the old way.",
    },
    {
      title: "Benefits paid for the child",
      cite: "App. IX-B lines 5 and 15",
      body: "Social Security or similar, paid because of a parent's own work or disability, counts as that parent's income. If that is the parent who pays, it also comes off the order.",
    },
    {
      title: "Self-employment",
      cite: "App. IX-H notes",
      body: "Net of ordinary business costs. The parent also pays the employer's half of Social Security and Medicare, so more comes off.",
    },
  ],
  sources: [
    "The rules are from Appendix IX-B on njcourts.gov, with the Supreme Court's order of March 31, 2026, in effect June 1, 2026. Read December 29, 2026.",
    "The schedule is Appendix IX-F, in effect September 1, 2025. The tax table is Appendix IX-H for 2026. New figures come each June.",
    "We ran 300 made-up families through the state's QuickCalc. It always reads the schedule row below; the rule says to go to the nearest row. Reading it QuickCalc's way, 242 of 299 match to the dollar and 290 are within $2. The largest miss is $24. It gave no number for one, at exactly 28% of the year.",
    "QuickCalc does not run the household test for shared parenting, and does not keep $460 for the first home when that parent is the one who pays. The rule does both, so this page does too.",
    "Shared parenting starts here at 104 overnights a year, two a week.",
    "For income of $31,001 to $33,000 the courts' child care table prints a $2,490 credit where 41% of $6,000 is $2,460. This page uses the printed figure.",
    "Above $5,800 a week gross the tax table stops. This page carries on at the table's last rate. A tax figure of your own is better there.",
  ],
  limits: [
    "Children split between the parents' homes. The court runs a sole parenting worksheet for each (App. IX-A ¶ 15)",
    "Overnights with someone else, such as a grandparent, which come off the year (App. IX-B, shared line 9)",
    "The worksheet for a parent's other children who have no order. Run it separately and enter the result (App. IX-B line 2d)",
    "College and other costs after high school (App. IX-A ¶ 18)",
    "Income above $3,600 a week together, where the court must add to the schedule amount",
  ],
};

import type { StateGuide } from "@/components/state-pages/guide";
import { IL_EFFECTIVE_DATE } from "./calc";

export const IL_GUIDE: StateGuide = {
  code: "IL",
  name: "Illinois",
  cite: "750 ILCS 5/505",
  scheduleEffectiveDate: IL_EFFECTIVE_DATE,
  intro:
    "Illinois turns each parent's gross income into net with a state table, adds the two, and looks up one amount for the children. Each parent carries a share. On January 1, 2027 the shared care rule starts at 110 overnights a year instead of 146.",
  steps: [
    {
      title: "Turn gross income into net",
      cite: "§ 505(a)(3)(B) to (E)",
      body: "The state's table takes off standard federal and Illinois tax, Social Security and Medicare. A parent's own tax figure can be used if both agree or the court decides.",
    },
    {
      title: "Adjust for maintenance and other children",
      cite: "§ 505(a)(3)(F)",
      body: "Maintenance paid comes off and maintenance received goes on. Support paid under an order for other children comes off. For other children without an order, it is what the parent pays or 75% of the guideline amount on that parent's income, whichever is less.",
    },
    {
      title: "Look up the amount and split it",
      cite: "§ 505(a)(1.5)",
      body: "One schedule amount for both parents' net income. Each carries a share by income. The parent with fewer overnights pays theirs.",
    },
    {
      title: "Shared care",
      cite: "§ 505(a)(3.8), P.A. 104-733",
      body: "From January 1, 2027: 110 or more overnights a year with each parent. The amount is multiplied by 1.5, each parent owes their share for the time with the other, and the difference is paid. A parent with 110 to 145 overnights has their side raised by 10% down to 2%. The result can't be more than the basic amount. Through December 31, 2026 it starts at 146 and nothing is raised.",
    },
    {
      title: "Low income",
      cite: "§ 505(a)(3.3a), (3.3b)",
      body: "If the paying parent's gross income is no more than the poverty line for one person, the order is $40 a child, up to $120 for all of that parent's children. Before 2027 the line is 75% of that. With no income at all, or when a parent can't work because of disability, incarceration or institutional care, it is zero.",
    },
    {
      title: "Health insurance",
      cite: "§ 505(a)(4)",
      body: "The children's part of the premium is split by share. A reasonable cost is up to 5% of the gross income of the parent who buys it. Parents under 133% of the poverty line are not ordered to share it.",
    },
    {
      title: "Child care, school and activities",
      cite: "§ 505(a)(3.6), (3.7)",
      body: "The court may divide these too. Child care is divided by share, after any tax credit.",
    },
    {
      title: "Reasons to change the number",
      cite: "§ 505(a)(3.4), (3.5)",
      body: "Unusual medical costs, a child's special needs, income above the schedule, or anything else that would make the number wrong for the child. The court writes down the reason and the guideline amount.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "§ 505(a)(3)(A)",
      body: "All income from all sources, including maintenance that is taxed to the parent who receives it.",
    },
    {
      title: "What does not",
      cite: "§ 505(a)(3)(A)",
      body: "Help based on need such as TANF, SSI and SNAP, and money received for other children in the home, such as child support, survivor benefits and foster care payments.",
    },
    {
      title: "Business income",
      cite: "§ 505(a)(3.1)",
      body: "Receipts less ordinary and necessary expenses. Faster depreciation is added back. A company car, meals or housing count when they are significant and lower personal costs.",
    },
    {
      title: "Income a parent could earn",
      cite: "§ 505(a)(3.2a), (3.2b)",
      body: "For a parent who chooses not to work or to earn less, the court looks at work history, skills, health and local jobs, and needs a hearing or an agreement. With too little history it presumes 75% of the poverty line. Incarceration is not a choice.",
    },
  ],
  sources: [
    "The rules are from section 505 on ilga.gov, read December 29, 2026, both the version in force through December 31 and the one that starts January 1, 2027.",
    "Both tables are HFS's for 2026, in effect since March 20, 2026. HFS replaces them each spring.",
    "We ran 600 made-up families through the state's estimator under the 2026 rules. It gave a number for 520 and all 520 match to the cent. It leaves the other 80 to the court, and this page says so for those.",
    "The state had not posted a 2027 worksheet or estimator when we checked. The law raises one parent's side before the two are compared, and this page holds the final amount at the basic one. A state worksheet could do it in another order.",
    "Above $30,025 a month gross the state's net table stops. This page carries on at the table's last rate. A net figure is better there.",
  ],
  limits: [
    "Children who live with different parents. Two worksheets are run and the difference is paid (§ 505(a)(3.9))",
    "Social Security paid for the child on a parent's record, which counts as that parent's income and as a credit (§ 505(a)(3)(A))",
    "Public coverage for the children, where a parent may owe part of the cost (§ 505(a)(4)(C))",
    "Time that is not overnight. From 2027 a court can count it (§ 505(a)(3.8)(1))",
  ],
};

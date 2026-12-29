import type { StateGuide } from "@/components/state-pages/guide";
import { CT_EFFECTIVE_DATE } from "./calc";

export const CT_GUIDE: StateGuide = {
  code: "CT",
  name: "Connecticut",
  cite: "Regs. § 46b-215a-1 to -6",
  scheduleEffectiveDate: CT_EFFECTIVE_DATE,
  intro:
    "Connecticut works in weekly amounts. It adds both parents' net income, looks up one amount for the children, and splits it by share. New guidelines took effect August 1, 2026.",
  steps: [
    {
      title: "Find each parent's net income",
      cite: "§ 46b-215a-1(1), -2c(c)(2)",
      body: "Gross income less income tax, Social Security, Medicare, paid leave contributions, health premiums for the family, union dues, required uniforms and tools, and support or alimony ordered for others.",
    },
    {
      title: "Set aside for other children at home",
      cite: "§ 46b-215a-2c(d)",
      body: "A parent's other child who lives with them counts, when an order is first set or when the parent is defending against a change. The schedule amount for all the children is divided by child, and that part comes off.",
    },
    {
      title: "Look up the amount and split it",
      cite: "§ 46b-215a-2c(c)(3), (4)",
      body: "Both parents' net income, to the nearest $10. Each parent's share is a whole percent.",
    },
    {
      title: "Low income",
      cite: "§ 46b-215a-2c(c)(3)(A), (e)",
      body: "In the shaded part of the schedule, only the paying parent's income counts. For one child that runs through $470 a week. It starts at 10% of net income. Under $150 a week the schedule has no amount.",
    },
    {
      title: "Shared custody",
      cite: "§ 46b-215a-2c(c)(7)(B), -5c(b)(6)(A)",
      body: "There is no formula for time. When the children have substantially equal time with both, the parent with more net income pays their share. The court may change it when shared custody moves costs from one parent to the other, or when the incomes are close to equal.",
    },
    {
      title: "Above $6,000 a week together",
      cite: "§ 46b-215a-2c(a)(2)",
      body: "The court decides case by case, in a range. The least is the amount at $6,000. The most is the $6,000 percentage times all of the parents' net income.",
    },
    {
      title: "Medical bills and child care",
      cite: "§ 46b-215a-2c(f), (g)",
      body: "Both are ordered as a percentage, on what each parent has after support is paid. A parent with low income pays no more than 50% of medical bills, and usually 20% of child care.",
    },
    {
      title: "Reasons to change the number",
      cite: "§ 46b-215a-5c",
      body: "Only the reasons on the state's list: other money, unusual costs for a child or parent, other dependents, a wider family settlement, and special circumstances. The court says what the guidelines would have been and why it differs.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "§ 46b-215a-1(11)(A)",
      body: "Average weekly income from all sources: pay for up to 45 hours a week, commissions, bonuses, self-employment after costs, unemployment, workers' compensation, pensions, rent, interest, and alimony from someone outside the case.",
    },
    {
      title: "What does not",
      cite: "§ 46b-215a-1(11)(B)",
      body: "SSI, public assistance, the earned income credit, support received for a child at home, and a spouse's or partner's income.",
    },
    {
      title: "Social Security paid for the child",
      cite: "§ 46b-215a-1(11)(A)(xi), -2c(c)(5)",
      body: "Counts as income of the parent whose record it is paid on. If that parent pays support, it also comes off the amount.",
    },
    {
      title: "Income a parent could earn",
      cite: "§ 46b-215a-5c(b)(1)(B), (c)",
      body: "The court looks at assets, work history, skills, health, a criminal record and local jobs first. Full time means 32 hours a week.",
    },
  ],
  sources: [
    "The rules and the schedule are from the Judicial Branch's booklet, Child Support and Arrearage Guidelines, effective August 1, 2026, read December 29, 2026.",
    "We found no official online calculator. The steps follow worksheet CCSG-1 line by line, and the schedule is checked by fingerprint against the booklet.",
    "Income tax is an estimate for a single filer in 2027, from Form CT-1040ES and the federal tables. Child and head of household credits are not in it. The guidelines use all credits a parent can claim, so a net figure of your own is better.",
  ],
  limits: [
    "Children split between the parents. Two amounts are worked out and the smaller comes off the larger (§ 46b-215a-2c(c)(7)(A))",
    "A child with three legal parents, who has a separate worksheet, CCSG-1A",
    "A child who lives with someone other than a parent",
    "Past-due support, usually 20% of the current order on top (§ 46b-215a-3a)",
    "Orders to carry health insurance or pay cash toward it (§ 46b-215a-2c(f))",
  ],
};

import type { StateGuide } from "@/components/state-pages/guide";
import { IN_EFFECTIVE_DATE } from "./calc";

export const IN_GUIDE: StateGuide = {
  code: "IN",
  name: "Indiana",
  cite: "Indiana Child Support Rules and Guidelines",
  scheduleEffectiveDate: IN_EFFECTIVE_DATE,
  intro:
    "Indiana works by the week. It adds the parents' incomes together, looks up one amount for all the children, and splits it by share. The parent with fewer nights gets a credit from 52 nights a year.",
  steps: [
    {
      title: "Start with weekly gross income",
      cite: "Guideline 3A, 3C",
      body: "Before taxes. Take off support ordered for earlier children, support actually paid for earlier children without an order, and court-ordered maintenance. For children born or adopted later, take off 6.5% of gross income for one, 9.7% for two, up to 17.3% for eight.",
    },
    {
      title: "Look up the amount",
      cite: "Guideline 3D",
      body: "Add the two incomes, go to the nearest $10 and find the row. Over $9,200 a week together, support is a percentage: 8.1% for one child, 11.4% for two, up to 20.4% for eight.",
    },
    {
      title: "Add child care and insurance, then split",
      cite: "Guideline 3E, 3F, 3G",
      body: "Work-related child care and the children's part of health insurance are added. Each parent's share matches their share of the income. Each gets credit for what they already pay.",
    },
    {
      title: "Credit for nights",
      cite: "Guideline 6",
      body: "From 52 nights a year, the parent with fewer nights gets a credit. It covers costs that move with the children, such as food, and costs both homes carry, such as a bedroom. It grows with each five nights. When children have different numbers of nights, the credits are averaged.",
    },
    {
      title: "Equal time",
      cite: "Guideline 6",
      body: "At 181 to 183 nights each, the court picks which parent pays the controlled expenses: clothes, school costs, ordinary health costs. The other parent gets the credit. If the credit is more than that parent owes, support runs the other way.",
    },
    {
      title: "Some children with each parent",
      cite: "Guideline 6",
      body: "Work out what each parent would owe for the children in the other's home, as if there were no other children. The larger amount less the smaller is the support. Two passes through this page give both numbers.",
    },
    {
      title: "Uninsured health costs",
      cite: "Guideline 7",
      body: "Split by share of income when they come up. Bills should go to the other parent within 30 days.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "Rules 2, 3; Guideline 2",
      body: "The amount is presumed right. A court that finds it unjust must say why. Under $100 a week together, there is no table amount, and a court decides case by case. It should not leave a parent without enough to live on.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "Guideline 3A(1)",
      body: "Income from any source: wages, commissions, bonuses, overtime, dividends, severance, pensions, interest, trusts, capital gains, Social Security, workers' compensation, unemployment, disability, gifts, prizes and maintenance received.",
    },
    {
      title: "What does not",
      cite: "Guideline 3A(1)",
      body: "Public assistance based on need, SSI and food stamps, and survivor benefits for other children at home. A new spouse's income is not counted.",
    },
    {
      title: "Self-employment and rent",
      cite: "Guideline 3A(2)",
      body: "Receipts, less ordinary and necessary expenses. Half of self-employment tax comes off. A company car, free housing or meals can count when they cut living costs.",
    },
    {
      title: "Income a parent could earn",
      cite: "Guideline 3A(3)",
      body: "A court can use what a parent could earn when they choose, without good cause, not to work or to work less. It looks at work history, skills, health, age and local jobs. Being incarcerated does not count as choosing.",
    },
    {
      title: "Overtime, bonuses and other uneven income",
      cite: "Guideline 3A, commentary",
      body: "Not always counted. A court can order a fixed percentage of it when it comes in.",
    },
  ],
  sources: [
    "The guidelines were read on the Indiana courts' rules site on December 29, 2026.",
    "The schedule is the one the courts' own calculator loads, 911 rows. Rows at five incomes, and the percentages over $9,200, were checked against the schedule the courts publish.",
    "We ran 50 made-up families through the courts' calculator that day, with one to eight children, every deduction, equal nights and different nights for each child. 48 matched on every number.",
    "The other two are $1 and $2 a week apart. In both, one parent's deductions were more than their income. The courts' calculator counts that income below zero. This page stops at zero.",
  ],
  limits: [
    "College and other school costs after high school, which have their own worksheet (Guideline 8)",
    "Social Security paid for a child, which can count toward support (Guideline 3G(5))",
    "Temporary maintenance, and its 50% limit together with child support (Guideline 2)",
    "Whether insurance is affordable, 5% of gross income together (Guideline 7)",
    "Children living with someone other than a parent",
  ],
};

import type { StateGuide } from "@/components/state-pages/guide";
import { MT_EFFECTIVE_DATE } from "./calc";

export const MT_GUIDE: StateGuide = {
  code: "MT",
  name: "Montana",
  cite: "ARM 37.62.101 to 37.62.148",
  scheduleEffectiveDate: MT_EFFECTIVE_DATE,
  intro:
    "Montana covers each parent's own needs first, then the children's basic needs, then gives the children a part of what is left. This is called the Melson formula.",
  steps: [
    {
      title: "Income after taxes and deductions",
      cite: "ARM 37.62.105, 37.62.110; Worksheet A, lines 1 to 3",
      body: "Income and federal, state and payroll taxes, by the year. Support ordered for other children, alimony, mandatory retirement and required work costs come off too.",
    },
    {
      title: "Other children",
      cite: "ARM 37.62.110(1)(b); policy CS 404.2, Table 2",
      body: "A parent with other children at home and no order for them takes off half the standard amount for that many children.",
    },
    {
      title: "Each parent keeps enough to live on",
      cite: "ARM 37.62.114, 37.62.116",
      body: "The personal allowance is $20,748 a year, which is 1.3 times the federal poverty line for one. What is above it is available for the children.",
    },
    {
      title: "What the children need",
      cite: "ARM 37.62.121, 37.62.123",
      body: "A standard amount of $6,224 a year for one child, $10,374 for two and $14,523 for three. Child care, health insurance and regular medical costs are added. The parents split it by share.",
    },
    {
      title: "Standard of living adjustment",
      cite: "ARM 37.62.128",
      body: "If a parent still has money left, part of it goes to the children: 14% for one child, 21% for two, 27% for three, up to 47% for eight.",
    },
    {
      title: "The minimum",
      cite: "ARM 37.62.126; Worksheet C",
      body: "Above the personal allowance, a parent owes at least 12% of income after deductions. Below it, the percentage falls step by step from 11% to zero.",
    },
    {
      title: "Credit for costs already paid",
      cite: "ARM 37.62.123(3)",
      body: "Each parent gets credit for the child care, insurance and medical costs they pay.",
    },
    {
      title: "More than 110 days with each parent",
      cite: "ARM 37.62.124, 37.62.134(2)(b); Worksheet B",
      body: "Each parent's amount is worked out child by child. For every day past 110, it drops by 0.69%. The smaller comes off the larger.",
    },
    {
      title: "Children in different homes",
      cite: "ARM 37.62.134(2)(b)",
      body: "Each child is worked out alone, the months are rounded, and the two totals are set against each other.",
    },
    {
      title: "Long-distance parenting",
      cite: "ARM 37.62.130; Worksheet D",
      body: "Travel to see the children counts after the first 2,000 miles, or $1,450. It comes off the income used for the standard of living adjustment.",
    },
    {
      title: "Reasons to change the number",
      cite: "ARM 37.62.102",
      body: "The guideline amount is presumed right. A parent can show that a child's needs are or are not being met. A different amount needs a written reason, with the child's best interests in mind.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "ARM 37.62.105(2)",
      body: "Income from any source: pay, tips, commissions, bonuses, pensions, interest, Social Security, veteran's benefits, workers' compensation, unemployment, disability, alimony, capital gains and the earned income credit.",
    },
    {
      title: "What does not",
      cite: "ARM 37.62.105(3), (4)",
      body: "Benefits based on need such as TANF, SSI and SNAP, child support received, a new spouse's income, and Social Security paid for a child.",
    },
    {
      title: "Self-employment",
      cite: "ARM 37.62.105(2)(b)",
      body: "Gross receipts less necessary costs, averaged over three years when there are three. A loss in one business can't offset other income.",
    },
    {
      title: "Income a parent could earn",
      cite: "ARM 37.62.106",
      body: "Parents are presumed able to work 40 hours a week at minimum wage. Exceptions include disability, more than 180 days in prison or jail, and child care costs that would swallow the pay.",
    },
  ],
  sources: [
    "The rules, Worksheets A to E and the 2026 tables were read from the Child Support Services Division's own PDFs on December 29, 2026. The division updates the tables each February.",
    "Montana's courts mention an online calculator, but we could not find a working one, so this page has not been compared with one.",
    "Taxes are worked out for a single person, using 2027 federal and Montana rates. The rule uses actual taxes, so enter those when you know them.",
    "The rule prints no factor for five children. The state's worksheet uses 35%, and so does this page.",
  ],
  limits: [
    "Child care, insurance and medical costs that differ by child. They are divided evenly",
    "Other dependents who can't support themselves, which can raise the personal allowance (ARM 37.62.114(2))",
    "A child living with someone other than a parent",
    "Social Security or veterans benefits paid for a child, which count toward the amount owed (ARM 37.62.144)",
    "Past-due support",
    "More than eight children",
  ],
};

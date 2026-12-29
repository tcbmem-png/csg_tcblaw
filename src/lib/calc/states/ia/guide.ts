import type { StateGuide } from "@/components/state-pages/guide";
import { IA_EFFECTIVE_DATE } from "./calc";

export const IA_GUIDE: StateGuide = {
  code: "IA",
  name: "Iowa",
  cite: "Iowa Ct. R. ch. 9",
  scheduleEffectiveDate: IA_EFFECTIVE_DATE,
  intro:
    "Iowa works by the month, on income after taxes. It adds the parents' net incomes together, looks up one amount for all the children, and splits it by share. A paying parent with low income gets a second look on their own income, and the smaller amount is used.",
  steps: [
    {
      title: "Get to net income",
      cite: "Iowa Ct. R. 9.5, 9.6, 9.14(1)",
      body: "Gross monthly income, less federal and Iowa income tax and Social Security and Medicare tax. The rule sets how taxes are figured, so they can differ from a paycheck. Then take off union dues, required licenses, support paid under other orders, and a set amount for other children.",
    },
    {
      title: "Look up the amount",
      cite: "Iowa Ct. R. 9.26",
      body: "The schedule goes from $0 to $30,000 a month together, for one to five or more children. Each parent carries their share.",
    },
    {
      title: "Protect a parent with low income",
      cite: "Iowa Ct. R. 9.3(2)",
      body: "Up to $1,250 a month of net income (Area A), only the paying parent's income counts. For a while above that (Area B), the amount is found both ways and the smaller one is used. The least is $50 a month.",
    },
    {
      title: "Health insurance",
      cite: "Iowa Ct. R. 9.14(5)",
      body: "The children's part of the premium is split by share. It raises support when the parent with the children carries it, and lowers support when the paying parent does.",
    },
    {
      title: "Cash medical support",
      cite: "Iowa Ct. R. 9.12",
      body: "If neither parent can get insurance at a reasonable cost, a court can order 1% to 5% of the paying parent's gross income. It is paid on top of child support, and comes off that parent's income first.",
    },
    {
      title: "More than 127 overnights",
      cite: "Iowa Ct. R. 9.9",
      body: "Court-ordered overnights lower the basic amount: 15% from 128, 20% from 148, 25% from 167. This cannot bring support below $50 for one child, $75 for two or $100 for three or more.",
    },
    {
      title: "Child care",
      cite: "Iowa Ct. R. 9.11A",
      body: "Work-related care for children under 13, less an assumed tax credit, is split by share after support is counted. The paying parent's part stops where support, insurance and care reach half of their pay after taxes. It is not added when that parent is in the low-income area.",
    },
    {
      title: "Equal time",
      cite: "Iowa Ct. R. 9.14(3)",
      body: "Each parent's share is multiplied by 1.5 for two homes, then by half for the time. The larger less the smaller is what one parent pays the other. The low-income step does not apply.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "Iowa Ct. R. 9.4, 9.11",
      body: "The amount is presumed right. A court can change it with written findings that it would be unjust or inappropriate.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "Iowa Ct. R. 9.5(1)",
      body: "Income a parent can reasonably expect from all sources, with spousal support received added and spousal support paid taken off.",
    },
    {
      title: "What does not",
      cite: "Iowa Ct. R. 9.4, 9.5(1)(b)",
      body: "Public assistance, the earned income tax credit and child support received. If the paying parent's only income is SSI, support is zero.",
    },
    {
      title: "How taxes are figured",
      cite: "Iowa Ct. R. 9.6",
      body: "An unmarried parent with the children files as head of household, and the other parent as single. A married parent files separately. Everyone takes the standard deduction. With equal time, both unmarried parents file as head of household.",
    },
    {
      title: "Self-employment",
      cite: "Iowa Ct. R. 9.5(1)(c)",
      body: "Gross receipts less reasonable business expenses.",
    },
    {
      title: "Other children",
      cite: "Iowa Ct. R. 9.7, 9.8",
      body: "A parent with other children to support, and no order for them, takes off 8% of gross income for one, 12% for two, 14% for three, 15% for four or 16% for five or more, up to a monthly limit.",
    },
    {
      title: "Income a parent could earn",
      cite: "Iowa Ct. R. 9.11(4)",
      body: "If a parent chooses not to work or to work less without good reason, a court can use what they could earn, with written findings. Being incarcerated is not a choice under this rule.",
    },
  ],
  sources: [
    "Chapter 9 of the Iowa Court Rules, as amended effective January 1, 2026, was read on December 29, 2026.",
    "All 592 rows of the schedule were copied by machine from a published copy of the rule. 587 were read again in the Iowa Supreme Court's own order of September 29, 2025, and were the same.",
    "Taxes use 2027 federal figures (Rev. Proc. 2026-35) and Iowa's 2026 rate of 3.8%, less $40 credits. Rule 9.6 does not mention the child tax credit, so it is left out.",
    "Rule 9.14 does not say how to round. This page rounds the result to the whole dollar, as the state agency does (Iowa Admin. Code r. 441—99.4(2)).",
    "We found no official online calculator to compare with. The math was checked against the rule's own worksheets.",
  ],
  limits: [
    "Some children with each parent (rule 9.14(4))",
    "More than $30,000 a month of net income together, where a court decides. The top row is the least it can use",
    "Children whose tax exemption goes to the paying parent",
    "Taxable spousal support under older orders",
  ],
};

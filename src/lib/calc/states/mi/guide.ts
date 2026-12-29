import type { StateGuide } from "@/components/state-pages/guide";
import { MI_EFFECTIVE_DATE } from "./calc";

export const MI_GUIDE: StateGuide = {
  code: "MI",
  name: "Michigan",
  cite: "2025 Michigan Child Support Formula",
  scheduleEffectiveDate: MI_EFFECTIVE_DATE,
  intro:
    "Michigan works by the month, on income after taxes. It figures an amount for each parent, then weighs the two against each other by how many nights the children spend in each home. Medical costs, health insurance and child care are split by share and added.",
  steps: [
    {
      title: "Get to net income",
      cite: "MCSF 2.01 to 2.08",
      body: "All income, less taxes, required union dues and retirement, and the parent's own health insurance. A parent with children from other relationships then counts only part of what is left: 83% with one, 75% with two, down to 60% with five or more.",
    },
    {
      title: "Look up the family's amount",
      cite: "MCSF 3.02(B)",
      body: "Both net incomes together lead to one amount on the state's table, for one to five or more children. Each parent carries their share.",
    },
    {
      title: "Protect a parent with low income",
      cite: "MCSF 3.02(C), 3.02(D)",
      body: "At $1,255 a month or less, a parent's amount is 10% of their own net income, and the other parent's amount leaves that income out. Just above it, the amount grows by 50 to 70 cents of each extra dollar, and is used when it is less than the parent's share.",
    },
    {
      title: "Count the overnights",
      cite: "MCSF 3.03",
      body: "Nights in each home are raised to the power of 2.5 and used to weigh one parent's amount against the other's. Near equal time the difference in income matters most. With few nights, the paying parent owes close to their full amount.",
    },
    {
      title: "Health insurance",
      cite: "MCSF 3.05(C)",
      body: "Each parent's cost to cover the children is split by share, and the difference is added to or taken off support. A parent whose net income is under 133% of the poverty level, $1,768.90 a month in 2026, does not contribute.",
    },
    {
      title: "Everyday medical costs",
      cite: "MCSF 3.04(B)",
      body: "The formula expects $200 a year for each child, up to $1,000, and adds the paying parent's share to support. Costs above that are split by share as they come.",
    },
    {
      title: "Child care",
      cite: "MCSF 3.06",
      body: "Work-related or school-related care, less subsidies and tax credits, is split by share. It usually ends the month a child turns 13.",
    },
    {
      title: "Benefits the children already get",
      cite: "MCSF 3.07",
      body: "Social Security or similar benefits paid for the children on the paying parent's record come off that parent's total.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "MCSF 1.04; MCL 552.605",
      body: "The amount is presumed right. A court can set another when it would be unjust or inappropriate, and must put its reasons on the record.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "MCSF 2.01(C)",
      body: "Wages, overtime, bonuses, business income, pensions, Social Security, unemployment and most other money a parent receives.",
    },
    {
      title: "What does not",
      cite: "MCSF 2.04, 2.05",
      body: "Benefits based on need, such as food assistance and SSI, the federal earned income credit, and the principal of a gift or inheritance.",
    },
    {
      title: "How taxes are figured",
      cite: "MCSF 2.07(B)",
      body: "A parent's actual taxes. Without a return they are estimated from filing status and the children claimed. The parent the children live with most of the year is presumed to claim them.",
    },
    {
      title: "Self-employment",
      cite: "MCSF 2.01(E)",
      body: "Business income is looked at closely. Real estate depreciation, home office costs and some other tax deductions are added back.",
    },
    {
      title: "Spousal support",
      cite: "MCSF 2.01(F), 2.07(A)",
      body: "Support between these two parents is not moved from one income to the other. Support paid to or received from someone else counts.",
    },
    {
      title: "Income a parent could earn",
      cite: "MCSF 2.01(G)",
      body: "A court can use what a parent could earn when that parent is out of work or working less by choice, based on that parent's real ability and likely jobs. Being incarcerated is generally not a choice.",
    },
  ],
  sources: [
    "The 2025 Michigan Child Support Formula Manual and its supplement, effective January 1, 2025, were read on December 29, 2026.",
    "We entered 44 made-up families in the state's MiChildSupport Calculator that day. Working its way, our math reaches the same total for every one. Four were a penny apart in federal tax.",
    "The state's calculator splits medical costs, health insurance and child care by whole percents. MCSF 3.01(B)(1) says to use hundredths of a percent, so this page does, and shows the state's number when it differs.",
    "Taxes use 2027 federal figures (Rev. Proc. 2026-35) and Michigan's 2027 rate of 4.25% with a $6,100 exemption. The state's calculator still has the 2026 exemption of $5,900.",
    "For married parents filing jointly, federal law lowers the child care credit from $150,000 of income. The state's calculator lowers it from $75,000. It also skips the income limit on the child tax credit. This page follows the law.",
    "Following the manual and current tax law, our total came within $40 of the state's for every family.",
  ],
  limits: [
    "Children who live with someone other than a parent (MCSF 4.01)",
    "Family income far above the top of the table, about $17,900 a month, where a court has discretion (MCSF 3.02(E))",
    "Support for a parent who cannot work because of illness or incarceration (MCSF 4.02)",
    "Self-employment tax. Enter taxes yourself",
  ],
};

import type { StateGuide } from "@/components/state-pages/guide";
import { WV_EFFECTIVE_DATE } from "./calc";

export const WV_GUIDE: StateGuide = {
  code: "WV",
  name: "West Virginia",
  cite: "W. Va. Code § 48-13-101 et seq.",
  scheduleEffectiveDate: WV_EFFECTIVE_DATE,
  intro:
    "West Virginia adds the parents' gross incomes together and looks up one amount for the children. Each parent carries a share. A second worksheet is used when each parent has the children more than 127 days a year.",
  steps: [
    {
      title: "Start with gross income",
      cite: "§§ 48-1-202, 48-1-228",
      body: "Monthly income before taxes. Half of average overtime counts. Take off support and spousal support already ordered.",
    },
    {
      title: "Other deductions a court can allow",
      cite: "§§ 48-1-202(b), 48-13-202(3)",
      body: "For other children living with a parent: 75% of the table amount for them on that parent's income alone. For the parent's own student loan payments: up to 25% of gross income.",
    },
    {
      title: "Look up the amount",
      cite: "§§ 48-13-301 to 48-13-303",
      body: "The table runs from $550 to $35,000 a month. Below it the amount is $50, or what the court decides. Above it the court can add a percentage.",
    },
    {
      title: "Add child care, insurance and other costs",
      cite: "§§ 48-13-401, 48-13-601, 48-13-602",
      body: "Child care for work is counted at 75% for the tax credit, or in full when the parent's income is low. The children's insurance and uninsured medical costs over $250 a year each are added. The total is split by share, and each parent gets credit for what they pay.",
    },
    {
      title: "Low income",
      cite: "§ 48-13-404",
      body: "If the paying parent's adjusted income is under $2,600 a month, support is no more than 80% of it less $997, and at least $50.",
    },
    {
      title: "More than 127 days with each parent",
      cite: "§§ 48-13-501, 48-13-502",
      body: "The table amount is raised by 60%. Each parent owes their share for the time the children are with the other parent. The two are compared and the difference is paid.",
    },
    {
      title: "Reasons to change the number",
      cite: "§ 48-13-702",
      body: "Special needs, school costs, long-distance visits, other children the parent supports, income that may not last, and whether support would leave either home under the federal poverty level. The court gives its reason and the guideline number.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "§ 48-1-228(b)",
      body: "Wages, commissions, bonuses, tips, pensions, Social Security, unemployment, workers' compensation, lottery winnings, interest, dividends, royalties, spousal support received, and job benefits a parent would otherwise buy.",
    },
    {
      title: "Overtime",
      cite: "§ 48-1-228(b)(6)",
      body: "Half of the average over the last 36 months. It can be left out if the work is voluntary and there was no pattern of it before the parents separated.",
    },
    {
      title: "Self-employment and seasonal work",
      cite: "§ 48-1-228(b)(7) and (8)",
      body: "Averaged over up to 36 months. Business income is less ordinary and necessary expenses and the extra self-employment tax.",
    },
    {
      title: "What does not",
      cite: "§ 48-1-228(d)",
      body: "A new spouse's income, support received for other children, help based on need such as TANF, SSI and food stamps, and, as a rule, a child's own income.",
    },
    {
      title: "Income a parent could earn",
      cite: "§ 48-1-205",
      body: "A court can count what a parent could earn after looking at work history, skills, health and local jobs. Not when the parent is caring for a preschool or disabled child of both parents, is in school or training that will help the children, has a medical reason, or is in jail or prison.",
    },
  ],
  sources: [
    "The math follows chapter 48, article 13 of the West Virginia Code and its two worksheets. We read them on code.wvlegislature.gov on December 29, 2026.",
    "All 690 rows of the table were copied from the Code and checked by fingerprint.",
    "The Code does not say how to read an income between two rows. This page uses the nearest one.",
    "The state has no calculator of its own to compare against, so this page says Being verified. The state planned to review its guidelines in 2026, so the table may change.",
  ],
  limits: [
    "Children who live with different parents. A worksheet is run for each home and the difference is paid (§ 48-13-503)",
    "Social Security paid to the children on a parent's record (§ 48-13-603)",
    "Children who receive SSI, who may be left out (§ 48-13-603)",
    "Limits on the deduction for other children when an order is being changed (§ 48-1-202)",
  ],
};

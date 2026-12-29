import type { StateGuide } from "@/components/state-pages/guide";
import { ND_EFFECTIVE_DATE } from "./calc";

const S = "N.D.A.C. § 75-02-04.1-";

export const ND_GUIDE: StateGuide = {
  code: "ND",
  name: "North Dakota",
  cite: "N.D. Admin. Code ch. 75-02-04.1",
  scheduleEffectiveDate: ND_EFFECTIVE_DATE,
  intro:
    "North Dakota looks at the net income of the parent who pays, and reads the amount from a schedule by the number of children. The other parent's income counts only when the children live equally with both parents, or when each parent has some of them.",
  steps: [
    {
      title: "Find a year's gross income",
      cite: `${S}01(4), 02(6)`,
      body: "Add up income from nearly every source for the year. The calculator takes monthly figures and works the year from them.",
    },
    {
      title: "Subtract taxes",
      cite: `${S}01(6)(a)-(c)`,
      body: "Federal tax is figured for a single person with the standard deduction, whatever the parent's real filing status. State tax is 11 percent of that. Social Security, Medicare and self-employment tax come off too.",
    },
    {
      title: "Subtract the other allowed items",
      cite: `${S}01(6)(d)-(i)`,
      body: "The insured children's share of the health premium, their medical bills, required union dues and license fees, a required retirement contribution, and certain unpaid work expenses. Divide by twelve for monthly net income.",
    },
    {
      title: "Read the schedule",
      cite: `${S}02(5), 10`,
      body: "Round net income to the nearest $100 and find the row. The schedule starts at $800, where support is zero, and stops at $25,000. Six or more children share a column.",
    },
    {
      title: "Other families",
      cite: `${S}06, 06.1`,
      body: "When the parent supports other children, at home or under another order, take the schedule amount twice: once on full net income, and once after subtracting the schedule amounts for the other children. Support is halfway between.",
    },
    {
      title: "More than 100 overnights",
      cite: `${S}08.1`,
      body: "When a court order gives the paying parent more than 100 overnights a year, each child's share is reduced. Multiply the overnights by 0.32, subtract from 365, and divide by 365. That is the part still owed. The rule does not say how to round, so this follows the state's spreadsheet.",
    },
    {
      title: "Equal time, or some children with each",
      cite: `${S}03, 08.2`,
      body: "Work out what each parent would owe the other, and subtract the smaller from the larger. The overnight reduction does not apply to children who live equally with both.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}09`,
      body: "The schedule amount is presumed right. The rule lists the reasons a court may order something else, including child care costs, a child's disability, private school, the cost of travel for parenting time, and net income over $25,000 a month.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}01(4)(b)`,
      body: "Wages, overtime, bonuses, commissions, tips, interest, dividends, pensions, Social Security, workers' compensation, unemployment, veterans' benefits, spousal support received, refundable tax credits, benefits paid to the children on a parent's record, and net self-employment income. Gifts and prizes count past $1,000 a year.",
    },
    {
      title: "What does not",
      cite: `${S}01(4)(a)`,
      body: "Means-tested public assistance such as TANF, SSI and SNAP, adoption subsidies, child support received, overtime and bonuses that are out of the ordinary and out of the employee's control, one-time capital gains, and early withdrawals from a retirement account.",
    },
    {
      title: "Self-employment",
      cite: `${S}05`,
      body: "The rule starts from the tax return or a profit and loss statement, then adds some expenses back. It may average up to five years. Enter the result.",
    },
    {
      title: "Children's health insurance",
      cite: `${S}01(6)(d)`,
      body: "If the parent's own single coverage cost is known, subtract it from the premium, divide by the other people covered, and multiply by the insured children in this case. If not, divide the whole premium by everyone covered.",
    },
    {
      title: "Earning less than possible",
      cite: `${S}07`,
      body: "Income may be assigned to a parent who is unemployed or underemployed: the greatest of 167 hours a month at the federal minimum wage, 60 percent of the state's average pay for similar work, or 90 percent of the parent's best twelve months in the last three years. The rule lists exceptions.",
    },
    {
      title: "Benefits paid to the child",
      cite: `${S}02(10)`,
      body: "Benefits paid for a child who does not live with the paying parent count as that parent's income, and also as a payment toward support for the same month. The calculator does not subtract them.",
    },
  ],
  sources: [
    "The rules and the schedule come from chapter 75-02-04.1 on the North Dakota Legislature's site, read on December 29, 2026. The chapter was last changed July 1, 2023, and the schedule January 1, 2019.",
    "An automated test checks the schedule's 243 rows for copying mistakes.",
    "Taxes use the 2026 tax table for a single person (IRS Publication 1040) and the 2026 Social Security wage base of $184,500. The rule calls for the most recent table the IRS has published.",
    "We compared the math with the state's spreadsheet calculator that day, formula by formula. The schedule is identical, and so is the rounding. Its copy still had 2025 taxes, so its net income can differ by a few dollars until the state updates it.",
  ],
  limits: [
    "Which income a court would assign to a parent who could earn more",
    "Adjustments to business income (§ 75-02-04.1-05)",
    "Children in foster care or with a guardian (§ 75-02-04.1-11)",
    "Different overnight schedules for different children",
    "The reasons a court may depart from the schedule (§ 75-02-04.1-09)",
  ],
};

import type { StateGuide } from "@/components/state-pages/guide";
import { AK_EFFECTIVE_DATE } from "./calc";

export const AK_GUIDE: StateGuide = {
  code: "AK",
  name: "Alaska",
  cite: "Alaska Civil Rule 90.3",
  scheduleEffectiveDate: AK_EFFECTIVE_DATE,
  intro:
    "Alaska takes a percentage of the paying parent's yearly income after certain deductions. When both parents have the children at least 30 percent of the year, both incomes and the time with each parent count. A court can vary the result for good cause, on clear and convincing evidence that it would otherwise be a manifest injustice.",
  steps: [
    {
      title: "Find adjusted annual income",
      cite: "Rule 90.3(a)(1)",
      body: "Start with income from all sources. Subtract income tax, Social Security, Medicare, required union dues, retirement contributions within a limit, support for prior children and former spouses, work-related child care for these children, the parent's own health insurance within a limit, and some life insurance.",
    },
    {
      title: "Low income",
      cite: "Rule 90.3(a)(5)",
      body: "If a parent's total income is $30,000 or less, adjusted income is the lesser of the usual figure and total income minus $7,500.",
    },
    {
      title: "Income over $138,000",
      cite: "Rule 90.3(c)(2)",
      body: "The percentages stop at $138,000 of adjusted income. A court may order more only if it is just and proper, looking at the children's needs and standard of living.",
    },
    {
      title: "Primary custody",
      cite: "Rule 90.3(a)(2), (c)(3)",
      body: "The other parent pays 20 percent of adjusted income for one child, 27 for two, 33 for three, and 3 more for each child after that. The minimum is $50 a month.",
    },
    {
      title: "Shared custody",
      cite: "Rule 90.3(b)(1), (f)(1)",
      body: "Custody is shared when the order gives each parent the children for 30 to 70 percent of the year. Work out what each parent would pay if the other had primary custody. Multiply each amount by the share of time the children are with the other parent. The parent with the larger figure pays the difference times 1.5, and never more than they would pay under primary custody.",
    },
    {
      title: "Divided custody",
      cite: "Rule 90.3(b)(2); form DR-307",
      body: "Each parent has primary custody of at least one child. Each parent's amount for the children with the other is worked out, and one is subtracted from the other. The court must also consider whether to vary the result.",
    },
    {
      title: "Hybrid custody",
      cite: "Rule 90.3(b)(3); form DR-308",
      body: "Some children are primarily with one parent and others are shared. The percentage for all the children is divided equally among them, each group is worked out by its own rule, and the results are combined. The court must also consider whether to vary the result.",
    },
    {
      title: "Health insurance",
      cite: "Rule 90.3(d)(1)(B)",
      body: "The cost of the children's health insurance is split in half unless the court orders otherwise. Support goes down when the paying parent buys it and up when the other parent does. Health costs insurance does not cover are also split in half, up to $5,000 a year.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "Rule 90.3(a)(1); form DR-305",
      body: "Total income from all sources, including wages, employer-provided housing and food, unemployment, and the Permanent Fund dividend. The court's form leaves out Alaska Temporary Assistance and SSI.",
    },
    {
      title: "Taxes and required deductions",
      cite: "Rule 90.3(a)(1)(A); form DR-305",
      body: "Federal, state and local income tax, Social Security or self-employment tax, Medicare, state unemployment tax, required union dues, and required retirement contributions.",
    },
    {
      title: "Deductions with limits",
      cite: "Rule 90.3(a)(1)(B), (F), (G)",
      body: "Voluntary retirement contributions count until, together with required ones, they reach 7.5 percent of total income. The parent's own health, dental and vision premiums count up to 10 percent of total income. Life insurance that names the children or the other parent counts up to $1,200 a year.",
    },
    {
      title: "Support for others",
      cite: "Rule 90.3(a)(1)(C), (D)",
      body: "Support ordered for prior children, spousal support ordered and paid to a former spouse, and support in kind for prior children living with the parent, figured with the same percentages.",
    },
    {
      title: "Income a court may assume",
      cite: "Rule 90.3(a)(4)",
      body: "A court may use potential income when a parent is voluntarily and unreasonably unemployed or underemployed. It may not do so for a parent who is physically or mentally incapacitated, or who is caring for a child under two whom both parents must support.",
    },
  ],
  sources: [
    "The rule is Alaska Civil Rule 90.3 as posted by the Alaska Court System, current through October 15, 2023, and as reproduced by WomensLaw.org, updated September 1, 2026. Both were read on December 29, 2026.",
    "The order of steps, the $600 yearly minimum in each stage, and the way percentages are split in divided and hybrid custody follow court forms DR-305, DR-307 and DR-308.",
    "The hybrid example in the rule's official commentary gives $15,210 a year. The calculator gives the same.",
    "The other test cases are worked by hand from the rule. The Child Support Services Division's own calculator did not load when we tried it, so we have not compared results with it.",
  ],
  limits: [
    "Federal income tax, which you enter yourself",
    "A reduction of up to 75 percent during visits of more than 27 days in a row (Rule 90.3(a)(3))",
    "Seasonal payment schedules (Rule 90.3(c)(5))",
    "Travel costs for visits (Rule 90.3(g))",
    "Children in the custody of the state or another third party (Rule 90.3(i))",
  ],
};

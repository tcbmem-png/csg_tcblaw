import type { StateGuide } from "@/components/state-pages/guide";
import { WI_EFFECTIVE_DATE } from "./calc";

export const WI_GUIDE: StateGuide = {
  code: "WI",
  name: "Wisconsin",
  cite: "Wis. Admin. Code ch. DCF 150",
  scheduleEffectiveDate: WI_EFFECTIVE_DATE,
  intro:
    "Wisconsin takes a percentage of the paying parent's gross monthly income, set by the number of children. When each parent has the children at least a quarter of the year, or different children live with different parents, both parents' amounts are worked out and one is subtracted from the other. A court can order a different amount if the percentage would be unfair, and it states why.",
  steps: [
    {
      title: "Find monthly income",
      cite: "DCF 150.02(13), 150.03",
      body: "Start with gross income before taxes. A court may also count income a parent could earn, and income from assets.",
    },
    {
      title: "Support for earlier children",
      cite: "DCF 150.04(1)",
      body: "If a parent already has a legal duty to support children from before, that support may be subtracted first. The new amount is worked out on what is left.",
    },
    {
      title: "Apply the percentage",
      cite: "DCF 150.035(2)",
      body: "17 percent for one child, 25 for two, 29 for three, 31 for four, and 34 for five or more.",
    },
    {
      title: "Shared placement",
      cite: "DCF 150.035(1)",
      body: "This may apply when a court order gives each parent at least 25 percent of the year, or 92 days. Take each parent's percentage amount, multiply by 150 percent, and multiply by the share of time the children are with the other parent. Subtract the smaller from the larger. The payer owes that or their regular percentage amount, whichever is less.",
    },
    {
      title: "Split placement",
      cite: "DCF 150.04(3), (6)(b)",
      body: "When each parent has some of the children, the percentage for all of them is divided equally per child. Each parent's amount covers the children with the other parent, and one is subtracted from the other. Children who are shared are worked out with the shared-placement steps and added in.",
    },
    {
      title: "Low income",
      cite: "DCF 150.04(4), Appendix C",
      body: "A court may use a lower schedule when a payer's total economic circumstances limit the ability to pay. The 2026 schedule covers $998 to $2,031 a month. Below that, the court may set an amount that fits the circumstances. The calculator uses the schedule only when you ask it to.",
    },
    {
      title: "High income",
      cite: "DCF 150.04(5)",
      body: "The standard percentage covers all income. A court may use lower percentages on the part from $7,000 to $12,500 a month (14, 20, 23, 25 and 27 percent) and the part above $12,500 (10, 15, 17, 19 and 20 percent). The calculator does this only when you ask it to.",
    },
    {
      title: "Variable costs",
      cite: "DCF 150.035(1)(b)6.",
      body: "With shared placement, the court also divides costs such as child care, tuition and special needs, based on each parent's share of placement. The calculator does not include them.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "DCF 150.02(13)(a)",
      body: "Wages, interest and investment income, Social Security disability and old-age benefits, workers' compensation and injury awards meant to replace income, unemployment, income continuation benefits, veterans' disability and military allowances, and all other income, whether or not it is taxed. Voluntary retirement contributions are not subtracted.",
    },
    {
      title: "What does not",
      cite: "DCF 150.02(13)(a)10.",
      body: "Child support received, foster and kinship care payments, public assistance, food stamps, SSI, and payments for social services.",
    },
    {
      title: "Business income",
      cite: "DCF 150.02(13)(a)9.",
      body: "A business's undistributed income counts when a parent owns enough to control it or reach its earnings. Depreciation is added back, less a reasonable allowance.",
    },
  ],
  sources: [
    "The rules come from chapter DCF 150 of the Wisconsin Administrative Code on the Legislature's site, read on December 29, 2026.",
    "The low-income amounts are copied from Appendix C, effective March 1, 2026, published in the February 2026 register.",
    "The calculator gives the same answers as the rule's own split-placement example ($386.80) and combined split and shared example ($507.68). The other test cases are worked by hand.",
    'The state\'s shared-placement worksheet leaves out the last step, which holds the payer to the regular percentage amount. The rule says the payer "shall pay the lesser," so the calculator follows the rule.',
  ],
  limits: [
    "Variable costs, such as child care and tuition",
    "Health insurance and medical support (DCF 150.05)",
    "Low-income and high-income options together with shared or split placement, which a court may combine",
    "Benefits paid to a child on a parent's Social Security record",
    "Care during the day that a court counts like an overnight",
  ],
};

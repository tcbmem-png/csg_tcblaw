import type { StateGuide } from "@/components/state-pages/guide";
import { NH_EFFECTIVE_DATE } from "./calc";

export const NH_GUIDE: StateGuide = {
  code: "NH",
  name: "New Hampshire",
  cite: "RSA 458-C",
  scheduleEffectiveDate: NH_EFFECTIVE_DATE,
  intro:
    "New Hampshire adds both parents' incomes together, takes off standard federal taxes, and sets support as a percentage of what is left. The percentage goes down as income goes up. The paying parent owes their share, but keeps enough to live on.",
  steps: [
    {
      title: "Start with gross income and take off what the law allows",
      cite: "RSA 458-C:2, I",
      body: "Support actually paid for others under an order, half of self-employment tax, mandatory retirement and state income tax. For the paying parent, also child care and medical support for these children.",
    },
    {
      title: "Turn it into net income",
      cite: "RSA 458-C:2, VI",
      body: "The state takes off federal income tax, Social Security and Medicare for a single person claiming two. It is the same for everyone. It does not use the parents' real tax returns.",
    },
    {
      title: "Take the percentage",
      cite: "RSA 458-C:3, I",
      body: "One child: 25.6% of net income at $15,000 a year or less, down to 19% at $125,000 or more. Two: 35.5% to 26%. Three: 42.5% to 31%. Four or more: 45% to 33.5%.",
    },
    {
      title: "Split it",
      cite: "RSA 458-C:3, II",
      body: "Each parent's share matches their share of adjusted income. Child care and medical support the receiving parent pays come off that parent's income first, so the paying parent's share goes up.",
    },
    {
      title: "Check what the paying parent has left",
      cite: "RSA 458-C:3, IV",
      body: "Support cannot take the paying parent's adjusted income below the self-support reserve, $1,729 a month until March 31, 2027. That is 130% of the federal poverty guideline for one person. The least is $50 a month, unless a court finds less is right.",
    },
    {
      title: "Medical support",
      cite: "RSA 458-C:3, V",
      body: "Each parent also has a reasonable medical support obligation. The usual figure is 4% of that parent's own gross income.",
    },
    {
      title: "Time with each parent",
      cite: "RSA 458-C:5, I(h)",
      body: "The formula does not count days. A court can. When each parent has the children more than 40% of the time, gross incomes are within 10%, and child care, uninsured medical and agreed activities are split evenly, the law presumes $0. More than 35% each with similar incomes, it presumes a different number from the guideline.",
    },
    {
      title: "Reasons to depart from the number",
      cite: "RSA 458-C:4, II; 458-C:5",
      body: "The amount is presumed right. A court can order another for special circumstances such as a child's extra medical or school costs, very high or low income, or the cost of time with the children. It must say why.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: "RSA 458-C:2, IV",
      body: "Income from any source: wages, commissions, tips, Social Security, trusts, winnings, interest, dividends, rent after costs, self-employment, alimony, pensions, bonuses, workers' compensation, veterans' benefits, unemployment and disability.",
    },
    {
      title: "What does not",
      cite: "RSA 458-C:2, IV",
      body: "Public assistance, SSI and food stamps. Nor hourly overtime past 40 hours a week that is occasional or seasonal, in work that commonly pays overtime.",
    },
    {
      title: "Income a parent could earn",
      cite: "RSA 458-C:2, IV(a)",
      body: "A court can count the difference when a parent chooses not to work or to earn less. Not when the parent is physically or mentally unable. Being incarcerated is not a choice under this rule.",
    },
    {
      title: "A new spouse's income",
      cite: "RSA 458-C:2, IV(b)",
      body: "Not counted, unless the parent quits, refuses work, or chooses to earn less.",
    },
    {
      title: "One-time income",
      cite: "RSA 458-C:2, IV(c)",
      body: "A court can order support on irregular income when it is received, at the same percentage, and leave it out of the regular figure.",
    },
  ],
  sources: [
    "The statute was read on the General Court's site on December 29, 2026.",
    "The table is worked out from the statute's percentages and 2026 federal withholding, in $10 steps of income. The state's calculator uses amounts effective April 1, 2026. At 43 incomes from $1,780 to $226,000 a month, ours matched it to the cent.",
    "We also ran 46 made-up families through the state's calculator that day, with child care, medical and the other deductions. Every line matched.",
    "The state's table stops at $226,009 a month together. Above that, this page keeps using the same formula.",
    "The statute says incomes are similar when they are within 10%, but not 10% of which. This page uses the higher income.",
  ],
  limits: [
    "Any change for time with each parent. A court decides that (RSA 458-C:5)",
    "Some children living with each parent",
    "Children living with someone other than a parent",
    "The state's new figures each April 1",
  ],
};

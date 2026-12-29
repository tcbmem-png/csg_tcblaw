import type { StateGuide } from "@/components/state-pages/guide";
import { CA_EFFECTIVE_DATE } from "./calc";

const S = "Cal. Fam. Code § ";

export const CA_GUIDE: StateGuide = {
  code: "CA",
  name: "California",
  cite: "Cal. Fam. Code §§ 4050-4076",
  scheduleEffectiveDate: CA_EFFECTIVE_DATE,
  intro:
    "California uses a formula instead of a table: CS = K[HN − (H%)(TN)]. It turns on both parents' net disposable income and the share of time each has the children.",
  steps: [
    {
      title: "Find each parent's net income",
      cite: `${S}4059`,
      body: "Start with gross income. Take off the income tax actually payable after credits, Social Security and Medicare, state disability insurance, health premiums, required union dues and retirement, and support paid for other people under a court order. A court may also allow job expenses and hardships.",
    },
    {
      title: "Add the two together",
      cite: `${S}4055(b)(1)(E)`,
      body: "The total is TN. The higher earner's net income is HN.",
    },
    {
      title: "Find K",
      cite: `${S}4055(b)(3)`,
      body: "K is the share of income that goes to support. It starts from a fraction set by total net income: 0.25 between $5,001 and $10,000 a month, and less above and below. Multiply by 1 plus the higher earner's share of time, or by 2 minus that share if it is over half.",
    },
    {
      title: "Run the formula",
      cite: `${S}4055(a), (b)(5)`,
      body: "Multiply total net income by the higher earner's share of time, subtract that from the higher earner's net income, and multiply by K. If the answer is above zero, the higher earner pays. If it is below zero, the lower earner pays.",
    },
    {
      title: "Count the children",
      cite: `${S}4055(b)(4)`,
      body: "The formula gives support for one child. Multiply by 1.6 for two, 2 for three, 2.3 for four, 2.5 for five, and up to 2.86 for ten.",
    },
    {
      title: "Low-income adjustment",
      cite: `${S}4055(b)(7)`,
      body: "It is presumed when the paying parent's net income is below a month of full-time work at the state minimum wage: $2,929 in 2026 and $3,016 in 2027. The most it can take off is the same share of support that the parent's net income falls short of that figure. A court can allow less.",
    },
    {
      title: "Share the added costs",
      cite: `${S}4061, 4062(a)`,
      body: "Child care for work or school, and the children's uninsured health costs, are added. They are split by net income, after taking the basic support off the paying parent's side, unless a court orders another split.",
    },
    {
      title: "Reasons to depart from the number",
      cite: `${S}4057`,
      body: "The formula amount is presumed right. A party can show it is unjust, for reasons that include an agreement, extraordinarily high income, support above half of a low-income parent's net income, or special circumstances.",
    },
  ],
  income: [
    {
      title: "What counts",
      cite: `${S}4058(a)`,
      body: "Income from any source, including wages, bonuses, commissions, rents, dividends, interest, pensions, unemployment, disability, workers' compensation, Social Security, severance, military housing and food allowances, and spousal support from someone outside the case.",
    },
    {
      title: "What does not",
      cite: `${S}4058(c)`,
      body: "Child support received, and public assistance based on need.",
    },
    {
      title: "A business",
      cite: `${S}4058(a)(2)`,
      body: "Gross receipts less the expenses needed to run it.",
    },
    {
      title: "Earning capacity",
      cite: `${S}4058(b)`,
      body: "If a parent's income is unknown, a court looks at what the parent could earn. If it is known, the court may still use earning capacity when that fits the children's best interests. Being in jail or prison does not count as choosing not to work.",
    },
    {
      title: "Taxes",
      cite: `${S}4059(a)`,
      body: "The calculator starts with the parent who has more time filing as head of household and claiming the children, and the other filing as single. You can change either one.",
    },
  ],
  sources: [
    "The formula and rules come from the California Family Code, read on December 29, 2026. The current version took effect September 1, 2024.",
    "We ran 14 made-up families through the state's certified Guideline Calculator that day. Net income and support matched to within a dollar in every one.",
    "Taxes use 2026 federal figures and 2025 California figures. That is what the state's calculator was using, because the Franchise Tax Board had not finished its 2026 figures.",
    "The low-income limit uses the state minimum wage: $16.90 an hour in 2026 and $17.40 from January 1, 2027.",
  ],
  limits: [
    "Married filing jointly, or a new spouse's income. Enter a net figure instead",
    "Mortgage interest, property tax and other itemized deductions, and the business income deduction",
    "The Young Child Tax Credit and the federal and state credits for older dependents",
    "Hardship deductions (§§ 4070-4073) and job expenses",
    "Different time for different children, beyond an average",
    "Temporary spousal support",
    "School costs and travel, which a court may add (§ 4062(b))",
  ],
};

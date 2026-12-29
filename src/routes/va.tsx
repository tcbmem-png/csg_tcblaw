import { createFileRoute } from "@tanstack/react-router";
import { IncomeSharesCalculator } from "@/components/calculator/income-shares/income-shares-calculator";
import { VA_INCOME_SHARES_SPEC } from "@/lib/calc/states/va/spec";
import { VA_SCHEDULE_EFFECTIVE_DATE } from "@/lib/calc/states/va/schedule";

const DESCRIPTION =
  "Calculate Virginia child support under Va. Code § 20-108.2: combined gross income schedule, health and child care, and the shared custody formula for more than 90 days. Free, no signup.";

export const Route = createFileRoute("/va")({
  head: () => ({
    meta: [
      { title: "Virginia Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Virginia Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/va" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/va" }],
  }),
  component: VirginiaCalculatorPage,
});

function VirginiaCalculatorPage() {
  return (
    <IncomeSharesCalculator
      spec={VA_INCOME_SHARES_SPEC}
      meta={{
        code: "VA",
        name: "Virginia",
        modelLabel: "Income Shares",
        cite: "Va. Code §§ 20-108.1, 20-108.2",
        effectiveDate: VA_SCHEDULE_EFFECTIVE_DATE,
        incomeDeduction: {
          label:
            "spousal support paid, support paid for other children, half of self-employment tax",
          cite: "Va. Code § 20-108.2(C)",
        },
        medicalOutside:
          "Virginia parents split unreimbursed medical and dental costs by income share as they come up. They are not part of the monthly amount (Va. Code § 20-108.2(D)).",
        parentingNote:
          "Virginia counts days, not just overnights. When both parents have more than 90 days a year, the shared custody formula applies, unless the sole custody amount is lower. An overnight of less than 24 hours is presumed to be half a day for each parent. If either parent's gross income is at or under 150 percent of the federal poverty level, the shared amount is not presumed correct. In a sole custody case, only the custodial parent's work-related child care is added (Va. Code § 20-108.2(F), (G)).",
      }}
    />
  );
}

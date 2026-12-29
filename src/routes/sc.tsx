import { createFileRoute } from "@tanstack/react-router";
import { IncomeSharesCalculator } from "@/components/calculator/income-shares/income-shares-calculator";
import { SC_INCOME_SHARES_SPEC } from "@/lib/calc/states/sc/spec";
import { SC_SCHEDULE_EFFECTIVE_DATE } from "@/lib/calc/states/sc/schedule";

const DESCRIPTION =
  "Calculate South Carolina child support under S.C. Code Regs. 114-4710: the schedule, Worksheets A and C, other children at home, child care, insurance, and the self-support reserve. Free, no signup.";

export const Route = createFileRoute("/sc")({
  head: () => ({
    meta: [
      { title: "South Carolina Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "South Carolina Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/sc" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/sc" }],
  }),
  component: SouthCarolinaCalculatorPage,
});

function SouthCarolinaCalculatorPage() {
  return (
    <IncomeSharesCalculator
      spec={SC_INCOME_SHARES_SPEC}
      meta={{
        code: "SC",
        name: "South Carolina",
        modelLabel: "Income Shares",
        cite: "S.C. Code Regs. 114-4710 to 114-4750",
        effectiveDate: SC_SCHEDULE_EFFECTIVE_DATE,
        incomeDeduction: {
          label: "alimony paid, court-ordered support paid for other children",
          cite: "Regs. 114-4720(A)(7), (8)",
        },
        otherChildrenLabel: "other children at home (number)",
        parentingNote:
          "Alimony received counts in gross income. South Carolina counts court-ordered nights. When each parent has more than 109 a year, a court may use the shared custody worksheet. To use it, choose Custom and enter each parent's nights, or choose equal.",
      }}
    />
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { IncomeSharesCalculator } from "@/components/calculator/income-shares/income-shares-calculator";
import { NC_INCOME_SHARES_SPEC } from "@/lib/calc/states/nc/spec";
import { NC_SCHEDULE_EFFECTIVE_DATE } from "@/lib/calc/states/nc/schedule";

const DESCRIPTION =
  "Calculate North Carolina child support under the guidelines effective January 1, 2027: the new schedule, Worksheets A and B, child care, insurance, and the self-support reserve. Free, no signup.";

export const Route = createFileRoute("/nc")({
  head: () => ({
    meta: [
      { title: "North Carolina Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "North Carolina Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/nc" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/nc" }],
  }),
  component: NorthCarolinaCalculatorPage,
});

function NorthCarolinaCalculatorPage() {
  return (
    <IncomeSharesCalculator
      spec={NC_INCOME_SHARES_SPEC}
      meta={{
        code: "NC",
        name: "North Carolina",
        modelLabel: "Income Shares",
        cite: "N.C.G.S. § 50-13.4(c); Child Support Guidelines, AOC-A-162, Rev. 1/27",
        effectiveDate: NC_SCHEDULE_EFFECTIVE_DATE,
        incomeDeduction: {
          label: "support paid for other children, responsibility for other children at home",
          cite: "AOC-A-162, p. 4",
        },
        medicalOutside:
          "The schedule already includes $250 per child per year in uninsured medical and dental costs. A court may divide costs above that. They are not part of the monthly amount (AOC-A-162, p. 5).",
        parentingNote:
          "These guidelines apply to cases heard on or after January 1, 2027. North Carolina counts nights. When the child lives with each parent at least 123 nights a year, the shared custody worksheet applies. To use it, choose Custom and enter each parent's nights, or choose equal. Child care means care due to employment or job search.",
      }}
    />
  );
}

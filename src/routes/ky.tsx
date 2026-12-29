import { createFileRoute } from "@tanstack/react-router";
import { IncomeSharesCalculator } from "@/components/calculator/income-shares/income-shares-calculator";
import { KY_INCOME_SHARES_SPEC } from "@/lib/calc/states/ky/spec";
import { KY_SCHEDULE_EFFECTIVE_DATE } from "@/lib/calc/states/ky/schedule";

const DESCRIPTION =
  "Calculate Kentucky child support under KRS 403.212: the guidelines table, child care and health coverage, the self-support reserve, and the shared parenting time credit from 88 days. Free, no signup.";

export const Route = createFileRoute("/ky")({
  head: () => ({
    meta: [
      { title: "Kentucky Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Kentucky Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ky" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ky" }],
  }),
  component: KentuckyCalculatorPage,
});

function KentuckyCalculatorPage() {
  return (
    <IncomeSharesCalculator
      spec={KY_INCOME_SHARES_SPEC}
      meta={{
        code: "KY",
        name: "Kentucky",
        modelLabel: "Income Shares",
        cite: "KRS 403.211, 403.212, 403.2122",
        effectiveDate: KY_SCHEDULE_EFFECTIVE_DATE,
        incomeDeduction: {
          label: "maintenance paid, support paid for prior-born children",
          cite: "KRS 403.212(3)(i)",
        },
        medicalOutside:
          "Uninsured medical costs over $250 a year are split by income share as they come up. They are not part of the monthly amount (KRS 403.211(9), (10)).",
        parentingNote:
          "Kentucky counts days, and a day is more than 12 hours in a row. From 88 days a year, the parent with less time gets a credit. To use it, choose Custom and enter each parent's days. For more than six children, choose six: the table's last column covers six or more.",
      }}
    />
  );
}

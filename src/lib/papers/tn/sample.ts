import { defaultInputs } from "@/lib/calc/calc";
import { blankPapers, type Papers } from "./packet";

/** A made-up family. Nobody here is real. */
export function samplePapers(): Papers {
  const calc = {
    ...defaultInputs(),
    parentALabel: "Dana",
    parentBLabel: "Chris",
    parentAGrossMonthly: 3400,
    parentBGrossMonthly: 5200,
    numChildren: 2,
    parentingType: "custom" as const,
    parentADays: 265,
    parentBDays: 100,
    childcareMonthly: 480,
    childcarePaidBy: "parent_a" as const,
    healthPremiumMonthly: 210,
    healthPaidBy: "parent_b" as const,
  };
  const blank = blankPapers(calc);
  return {
    ...blank,
    me: "a",
    payer: "b",
    parentOne: "a",
    orderAmount: 640,
    orderDate: "2023-03-14",
    reasons: ["their_income", "child_care"],
    myRole: "Petitioner",
    myName: "Dana Example",
    theirName: "Chris Example",
    court: "Circuit",
    county: "Davidson",
    docket: "00D-0000",
    stateOffice: "no",
    children: [
      { name: "Avery Example", dob: "2016-05-02" },
      { name: "Jordan Example", dob: "2019-11-20" },
    ],
    address: "100 Sample Street, Nashville, TN 37201",
    phone: "(615) 555-0100",
    relation: "divorced",
    divorce: {
      court: "Circuit",
      county: "Davidson",
      state: "Tennessee",
      docket: "00D-0000",
      date: "2023-03-14",
    },
    deductible: 30,
    activities: 45,
    activitiesWhat: "soccer",
    countyExtra: {
      ...blank.countyExtra,
      myCounty: "Davidson",
      myEmployer: "Sample Bakery",
      myEmployerAddress: "200 Sample Avenue, Nashville, TN 37203",
      relationship: "Mother",
      theirCounty: "Davidson",
      theirAddress: "300 Sample Road, Nashville, TN 37211",
      theirEmployer: "Sample Freight",
      theirEmployerAddress: "400 Sample Drive, Nashville, TN 37210",
      others: "no",
      otherOrder: "no",
    },
  };
}

/** The same family with a Shelby County order. */
export function shelbySample(): Papers {
  const p = samplePapers();
  const memphis = (t: string) => t.replace(/Nashville, TN \d{5}/, "Memphis, TN 38103");
  const x = p.countyExtra;
  return {
    ...p,
    county: "Shelby",
    docket: "CT-0000-23",
    address: memphis(p.address),
    phone: "(901) 555-0100",
    divorce: { ...p.divorce, county: "Shelby", docket: "CT-0000-23" },
    countyExtra: {
      ...x,
      myCounty: "Shelby",
      theirCounty: "Shelby",
      myEmployerAddress: memphis(x.myEmployerAddress),
      theirAddress: memphis(x.theirAddress),
      theirEmployerAddress: memphis(x.theirEmployerAddress),
      marriedBefore: "no",
      marriedSince: "no",
    },
  };
}

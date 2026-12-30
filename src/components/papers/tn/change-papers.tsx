import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Banknote,
  CalendarDays,
  Check,
  Download,
  FileText,
  Gavel,
  House,
  Mail,
  PenLine,
  Printer,
  Scale,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import {
  COURTS,
  REASONS,
  missing,
  results,
  type Court,
  type Papers,
  type Reason,
  type Role,
  type Side,
} from "@/lib/papers/tn/packet";
import { countyForm, keepsRoles, stateNotice } from "@/lib/papers/tn/county-petition";
import {
  countyNote,
  COVERED_COUNTIES,
  COVERED_LIST,
  TN_COUNTIES,
  usesStateForm,
} from "@/lib/papers/tn/counties";
import type { DocKey } from "@/lib/papers/tn/documents";
import type { PayPeriod } from "@/lib/papers/tn/variance";
import { Count, Drawer, Field, Money, Pick, Text, field } from "./ui";
import { VarianceBar } from "./variance-bar";
import { CountyQuestions } from "./county-questions";

const STEPS = [
  { t: "Order", icon: Scale },
  { t: "Change", icon: TrendingUp },
  { t: "Case", icon: Gavel },
  { t: "Children", icon: Users },
  { t: "You", icon: User },
  { t: "Papers", icon: FileText },
] as const;

const REASON_ICON: Record<Reason, typeof Scale> = {
  my_income: Banknote,
  their_income: Banknote,
  child_care: Baby,
  insurance: ShieldCheck,
  aged_out: User,
  new_child: Users,
  days: CalendarDays,
  health_need: Stethoscope,
  other: PenLine,
};

const RULES = "https://publications.tnsosfiles.com/rules/1240/1240-02/1240-02-04.20211001.pdf";
const FORMS = "https://publications.tnsosfiles.com/rules/1240/1240-02/1240-02-01.20090607.pdf";
const REVIEW =
  "https://www.tn.gov/humanservices/for-families/child-support-services/review-and-adjustment.html";
const OFFICES =
  "https://www.tn.gov/content/tn/humanservices/for-families/child-support-services/child-support-office-locator.html";
const FEES =
  "https://www.tncourts.gov/sites/default/files/docs/request_to_postpone_filing_fees_and_order_ia_-_dec_2012_UA.pdf";
const STATE_SHEET =
  "https://www.tn.gov/humanservices/for-families/child-support-services/child-support-guidelines/child-support-calculator-and-worksheet-1.html.html";
const STATE_PDF =
  "https://www.tn.gov/content/dam/tn/human-services/documents/Tennessee_Child_Support_Worksheet.pdf";
const STATUTE = "https://law.justia.com/codes/tennessee/title-36/chapter-5/";

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer noopener">
    {children}
  </a>
);

type YesNo = "yes" | "no";

export type Save = (bytes: Uint8Array, filename: string) => void | Promise<void>;
const saveFile: Save = (bytes, filename) => {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export function ChangePapers({ initial, save = saveFile }: { initial: Papers; save?: Save }) {
  const [p, setP] = useState(initial);
  const [step, setStep] = useState(0);
  const [tennessee, setTennessee] = useState<YesNo | null>(initial.orderAmount ? "yes" : null);
  const [busy, setBusy] = useState<DocKey | "all" | null>(null);
  const [failed, setFailed] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const u = (patch: Partial<Papers>) => setP((q) => ({ ...q, ...patch }));

  const r = useMemo(() => results(p), [p]);
  const gaps = missing(p);
  const gapsHere = gaps.filter((g) => g.step === step);
  const label = (s: Side) =>
    (s === "a" ? p.calc.parentALabel : p.calc.parentBLabel) ||
    (s === "a" ? "Parent A" : "Parent B");
  const sides = [
    { v: "a" as Side, t: label("a") },
    { v: "b" as Side, t: label("b") },
  ];
  const form = countyForm(p);
  const shelby = p.county === "Shelby";
  const stateSheet = usesStateForm(p.court, p.county);
  const note = countyNote(p.county, p.court);
  const covered = COVERED_COUNTIES.includes(p.county);
  const stopped =
    step === 2 &&
    ((!!p.county && !covered) || p.stateOffice === "yes" || p.stateOffice === "unsure");
  const orderIn = p.orderAmount > 0 && (!p.deviated || p.worksheetAmount > 0);
  const ready = tennessee === "yes" && gaps.length === 0 && r.canFill;

  const go = (n: number) => {
    setStep(n);
    top.current?.scrollIntoView({ block: "start" });
    top.current?.focus({ preventScroll: true });
  };

  async function make(which: DocKey | "all") {
    if (busy) return;
    setBusy(which);
    setFailed(false);
    try {
      const m = await import("@/lib/papers/tn/documents");
      const doc = m.DOCS.find((d) => d.key === which);
      const bytes = doc ? await doc.build(p) : await m.wholePacket(p);
      await save(bytes, doc ? `tennessee-${doc.key}.pdf` : "tennessee-change-papers.pdf");
    } catch (e) {
      console.error(e);
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  const screens: ReactNode[] = [
    <Screen key="order" title="Your order now">
      <Pick
        label="Is it a Tennessee order?"
        value={tennessee}
        onChange={setTennessee}
        options={[
          { v: "yes", t: "Yes" },
          { v: "no", t: "No" },
        ]}
      />
      {tennessee === "no" && (
        <Stop title="These papers are for Tennessee orders">
          Which state can change another state's order is set by T.C.A. § 36-5-2001 and the sections
          after it.
        </Stop>
      )}
      {tennessee === "yes" && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Pick
              label="Which parent are you?"
              value={p.me}
              options={sides}
              onChange={(me) => u({ me })}
            />
            <Pick
              label="Who pays now?"
              value={p.payer}
              options={sides}
              onChange={(payer) => u({ payer })}
            />
            <Money
              label="Amount in the order"
              value={p.orderAmount}
              onChange={(orderAmount) => u({ orderAmount })}
            />
            <Field label="How often">
              <select
                className={field}
                value={p.period}
                onChange={(e) => u({ period: e.target.value as PayPeriod })}
              >
                <option value="monthly">Every month</option>
                <option value="semimonthly">Twice a month</option>
                <option value="biweekly">Every two weeks</option>
                <option value="weekly">Every week</option>
              </select>
            </Field>
            <Text
              label="Date of the order"
              type="date"
              value={p.orderDate}
              onChange={(orderDate) => u({ orderDate })}
            />
          </div>
          <Pick
            label="Did the judge set an amount different from the worksheet?"
            value={p.deviated ? "yes" : "no"}
            onChange={(v) => u({ deviated: v === "yes" })}
            options={[
              { v: "no", t: "No" },
              { v: "yes", t: "Yes" },
            ]}
          />
          {p.deviated && (
            <Money
              label="Line 12 on the worksheet from that order"
              value={p.worksheetAmount}
              unit="a month"
              onChange={(worksheetAmount) => u({ worksheetAmount })}
            />
          )}
          {orderIn && <Outcome />}
        </>
      )}
      <div>
        <Drawer title="How the 15% test works">
          <p>
            Tennessee compares the presumptive amount in the order now with the presumptive amount
            on a new worksheet. A gap of 15% or more is a "significant variance." Amounts a judge
            added or took off are left out. <A href={RULES}>Rule 1240-02-04-.05</A>,{" "}
            <A href={STATUTE}>T.C.A. § 36-5-101(g)</A>
          </p>
          <p>A child's health care needs can be a reason with no 15% gap.</p>
        </Drawer>
        <Drawer title="What this does not cover">
          <p>
            Children on different schedules, a caretaker who is not a parent, more than five
            children, unpaid support, ending support, and changes to the parenting plan.
          </p>
        </Drawer>
      </div>
    </Screen>,

    <Screen key="change" title="What changed since the order?">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {(Object.keys(REASONS) as Reason[]).map((k) => {
          const Icon = REASON_ICON[k];
          const on = p.reasons.includes(k);
          return (
            <label
              key={k}
              className={`relative flex min-h-24 cursor-pointer flex-col justify-between gap-3 rounded-lg border p-3 text-sm focus-within:ring-2 focus-within:ring-ring ${on ? "border-primary bg-primary/5 text-ink" : "border-input bg-background text-ink hover:border-primary"}`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={on}
                onChange={() =>
                  u({ reasons: on ? p.reasons.filter((x) => x !== k) : [...p.reasons, k] })
                }
              />
              <Icon
                aria-hidden
                className={`size-5 ${on ? "text-primary" : "text-muted-foreground"}`}
              />
              {REASONS[k]}
              {on && <Check aria-hidden className="absolute right-3 top-3 size-4 text-primary" />}
            </label>
          );
        })}
      </div>
      {p.reasons.includes("days") && (
        <Note>
          These papers change money, not the parenting plan. The days here are the days in the
          court's order.
        </Note>
      )}
      <Field label={p.reasons.includes("other") ? "In a sentence" : "Anything to add? (optional)"}>
        <textarea
          className={field}
          rows={3}
          maxLength={600}
          value={p.detail}
          onChange={(e) => u({ detail: e.target.value })}
        />
      </Field>
      <Drawer title="Where this goes">
        <p>
          Onto the petition, word for word. The petition is signed under oath and the other parent
          gets a copy.
        </p>
      </Drawer>
    </Screen>,

    <Screen key="case" title="Copy these from your order">
      <div className="grid gap-5 sm:grid-cols-2">
        <Text label="Your full name" value={p.myName} onChange={(myName) => u({ myName })} />
        <Text
          label="The other parent's full name"
          value={p.theirName}
          onChange={(theirName) => u({ theirName })}
        />
        <Field label="Court">
          <select
            className={field}
            value={p.court}
            onChange={(e) => u({ court: e.target.value as Court })}
          >
            {(shelby ? COURTS.filter((c) => c !== "General Sessions") : COURTS).map((c) => (
              <option key={c} value={c}>
                {c} Court
              </option>
            ))}
          </select>
        </Field>
        <Field label="County">
          <select
            className={field}
            value={p.county}
            onChange={(e) => {
              const county = e.target.value;
              // Shelby's forms are for Circuit, Chancery and Juvenile Court.
              const moved = county === "Shelby" && p.court === "General Sessions";
              u({ county, court: moved ? "Circuit" : p.court });
            }}
          >
            <option value="">Choose</option>
            {TN_COUNTIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Text label="Docket number" value={p.docket} onChange={(docket) => u({ docket })} />
      </div>
      {covered && keepsRoles(p) && (
        <Pick<Role>
          label="On the order, you are the"
          value={p.myRole}
          onChange={(myRole) => u({ myRole })}
          options={[
            { v: "Petitioner", t: "Petitioner / Plaintiff" },
            { v: "Respondent", t: "Respondent / Defendant" },
          ]}
        />
      )}
      {note && (
        <Note>
          {note.text} <A href={note.link.url}>{note.link.label}</A>
        </Note>
      )}
      {p.county && !covered && (
        <Stop title={`${p.county} County is not covered yet`}>
          Filing steps differ by county. These papers cover {COVERED_LIST} so far.
        </Stop>
      )}
      <Pick
        label="Does the state child support office handle your case?"
        value={p.stateOffice}
        onChange={(stateOffice) => u({ stateOffice })}
        options={[
          { v: "no", t: "No" },
          { v: "yes", t: "Yes" },
          { v: "unsure", t: "Not sure" },
        ]}
      />
      {(p.stateOffice === "yes" || p.stateOffice === "unsure") && (
        <Stop
          title={
            p.stateOffice === "yes"
              ? "The state office can review the order"
              : "Check with the state office first"
          }
        >
          {p.stateOffice === "yes"
            ? "It reviews an order when a parent asks. "
            : "It can say whether it handles your case. An order that starts \u201cState of Tennessee ex rel.\u201d is one sign that it does. "}
          These papers are not filled in for its cases. <A href={REVIEW}>Ask for a review</A> or{" "}
          <A href={OFFICES}>find an office</A>.
        </Stop>
      )}
      {!form && (
        <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            className="size-5 accent-primary"
            checked={p.askCosts}
            onChange={(e) => u({ askCosts: e.target.checked })}
          />
          Ask that the other parent pay the court costs
        </label>
      )}
      <Drawer title="Everyone moved to another county?">
        <p>
          A case can move to the county where the children live. T.C.A. § 36-5-3003 sets how,
          including six months of living there. These papers use the court on the order.
        </p>
      </Drawer>
    </Screen>,

    <Screen key="children" title="Children on the order">
      {p.children.map((c, i) => {
        const set = (patch: Partial<typeof c>) =>
          u({ children: p.children.map((k, j) => (j === i ? { ...k, ...patch } : k)) });
        return (
          <div key={i} className="grid gap-4 border-l-2 border-rule pl-4 sm:grid-cols-2">
            <Text
              label={`Child ${i + 1}, full name`}
              value={c.name}
              onChange={(name) => set({ name })}
            />
            <Text label="Birth date" type="date" value={c.dob} onChange={(dob) => set({ dob })} />
          </div>
        );
      })}
      <Drawer title="When support for a child ends">
        <p>
          Tennessee support can run past 18 until the child's high school class graduates, up to 19.
          T.C.A. § 34-1-102(b). The worksheet counts only children still covered.
        </p>
      </Drawer>
    </Screen>,

    <Screen key="you" title="About you">
      <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
        <input
          type="checkbox"
          className="size-5 accent-primary"
          checked={p.withholdAddress}
          onChange={(e) => u({ withholdAddress: e.target.checked })}
        />
        Leave my address and phone off the pages
      </label>
      {p.withholdAddress ? (
        <Note>
          The line stays blank. The clerk still has to be able to reach you. A court can keep an
          address private after a showing of domestic violence or a threat of it. T.C.A. §
          36-5-101(c)(2)(B)(iv). National Domestic Violence Hotline: 1-800-799-7233.
        </Note>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <Text label="Address" value={p.address} onChange={(address) => u({ address })} />
          <Text label="Phone" type="tel" value={p.phone} onChange={(phone) => u({ phone })} />
        </div>
      )}
      <Pick
        label="You and the other parent"
        value={p.relation}
        onChange={(relation) => u({ relation })}
        options={[
          { v: "divorced", t: "Divorced" },
          { v: "never", t: "Never married" },
          { v: "married", t: "Married, apart" },
        ]}
      />
      {p.relation === "divorced" && (
        <div className="space-y-4 border-l-2 border-rule pl-4">
          <button
            type="button"
            className="min-h-11 text-left text-sm text-primary underline underline-offset-2"
            onClick={() =>
              u({
                divorce: {
                  court: p.court,
                  county: p.county,
                  state: "Tennessee",
                  docket: p.docket,
                  date: p.orderDate,
                },
              })
            }
          >
            Same court, number and date as the support order
          </button>
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["court", "Divorce court"],
                ["county", "County"],
                ["state", "State"],
                ["docket", "Docket number"],
              ] as const
            ).map(([k, t]) => (
              <Text
                key={k}
                label={t}
                value={p.divorce[k]}
                onChange={(v) => u({ divorce: { ...p.divorce, [k]: v } })}
              />
            ))}
            <Text
              label="Date"
              type="date"
              value={p.divorce.date}
              onChange={(date) => u({ divorce: { ...p.divorce, date } })}
            />
          </div>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Money
          label="Dental insurance you pay for the children"
          unit="a month"
          value={p.dental}
          onChange={(dental) => u({ dental })}
        />
        <div className="grid grid-cols-2 gap-3">
          <Money
            label="Co-pay or deductible"
            value={p.deductible}
            onChange={(deductible) => u({ deductible })}
          />
          <Field label="Per">
            <select
              className={field}
              value={p.deductiblePer}
              onChange={(e) => u({ deductiblePer: e.target.value as Papers["deductiblePer"] })}
            >
              <option value="visit">Visit</option>
              <option value="month">Month</option>
              <option value="year">Year</option>
            </select>
          </Field>
        </div>
        <Money
          label="Children's activities"
          unit="a month"
          value={p.activities}
          onChange={(activities) => u({ activities })}
        />
        {p.activities > 0 ? (
          <Text
            label="Which activities"
            value={p.activitiesWhat}
            onChange={(activitiesWhat) => u({ activitiesWhat })}
          />
        ) : (
          <span className="hidden sm:block" />
        )}
        <Money
          label="Children's school costs"
          unit="a month"
          value={p.education}
          onChange={(education) => u({ education })}
        />
        {p.education > 0 ? (
          <Text
            label="What for"
            value={p.educationWhat}
            onChange={(educationWhat) => u({ educationWhat })}
          />
        ) : (
          <span className="hidden sm:block" />
        )}
        <Count
          label="Your other children under 18, living with you half the time or more"
          value={p.otherInHome}
          onChange={(otherInHome) => u({ otherInHome })}
        />
        <Count
          label="Your other children under 18, living with you less than half the time"
          value={p.otherOutOfHome}
          onChange={(otherOutOfHome) => u({ otherOutOfHome })}
        />
        {p.otherOutOfHome > 0 && (
          <Money
            label="Support you paid for those children, average"
            unit="a month"
            value={p.otherOutOfHomePaid}
            onChange={(otherOutOfHomePaid) => u({ otherOutOfHomePaid })}
          />
        )}
      </div>
      <CountyQuestions p={p} set={(countyExtra) => u({ countyExtra })} />
    </Screen>,

    <Screen key="papers" title={ready ? "Your papers" : "Almost there"}>
      {gaps.length > 0 && (
        <ul className="divide-y divide-rule border-y border-rule">
          {gaps.map((g) => (
            <li key={g.what}>
              <button
                type="button"
                onClick={() => go(g.step)}
                className="flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left text-sm text-ink hover:text-primary"
              >
                {g.what} <span className="text-muted-foreground">{STEPS[g.step].t} →</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {orderIn && !r.canFill && <Outcome />}
      {ready && (
        <>
          <VarianceBar v={r.variance} now={r.monthly} />
          <button
            type="button"
            onClick={() => make("all")}
            disabled={!!busy}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-5 text-base font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            <Download aria-hidden className="size-5" />{" "}
            {busy === "all" ? "Filling in" : "Download all, one PDF"}
          </button>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(
              [
                ["petition", "Petition", FileText],
                ["affidavit", "Affidavit", PenLine],
                ["worksheet", "Worksheet", Scale],
                ["notice", "Hearing notice", CalendarDays],
                ["sealed", "Sealed sheet", ShieldCheck],
              ] as const
            )
              .filter(([k]) => k !== "notice" || stateNotice(p))
              .map(([k, t, Icon]) => (
                <button
                  key={k}
                  type="button"
                  disabled={!!busy}
                  onClick={() => make(k)}
                  aria-label={`Download the ${t.toLowerCase()}`}
                  className="flex min-h-24 flex-col sm:aspect-[4/5] justify-between rounded-md border border-input bg-card p-3 text-left text-sm text-ink shadow-sm hover:border-primary disabled:opacity-60"
                >
                  <Icon aria-hidden className="size-6 text-muted-foreground" />
                  {t}
                </button>
              ))}
          </div>
          {failed && <Note>The file could not be made. Your answers are still here.</Note>}
          <ol className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-rule pt-6 sm:grid-cols-5">
            {(
              [
                [Printer, "Print"],
                [PenLine, "Sign in front of a notary or clerk"],
                [Gavel, `File with the ${p.court} Court clerk`],
                [Mail, "The other parent is served"],
                [CalendarDays, "Hearing. Bring proof of income"],
              ] as const
            ).map(([Icon, t], i) => (
              <li key={i} className="text-sm text-ink">
                <Icon aria-hidden className="mb-2 size-6 text-primary" />
                <span className="text-muted-foreground">{i + 1}.</span> {t}
              </li>
            ))}
          </ol>
          <Note>
            The amount in the order now stays due until a court changes it. Support due before the
            papers are filed and notice is mailed does not change. Rule 1240-02-04-.05(8).
          </Note>
          <div>
            <Drawer title="What is in the PDF">
              <p>
                {form
                  ? `The petition is ${form === "davidson" ? "the Davidson County Circuit Court Clerk's" : shelby ? `Shelby County ${p.court} Court's` : "Rutherford County's"} own form, with your answers typed on it. ${form === "shelby-chancery" ? "Its caption keeps Plaintiff and Defendant as they are on your order." : "It calls the parent who files the Petitioner, so the other pages do too."} Anything too long for its line is on an attached page. `
                  : ""}
                The {form ? "" : "petition, "}affidavit
                {stateNotice(p) ? " and hearing notice use" : " uses"} the wording Tennessee sets in{" "}
                <A href={FORMS}>Rules 1240-02-01-.01 to .03</A>.{" "}
                {stateSheet ? (
                  <>
                    The worksheet is the state's own <A href={STATE_PDF}>PDF form</A>, filled in.
                    That form is older than the October 2021 rule, so the steps it has no line for
                    are in its Comments box. Our drawing of the worksheet in{" "}
                    <A href={RULES}>Rule 1240-02-04-.08</A> is behind it.
                  </>
                ) : (
                  <>
                    The worksheet is our drawing of the one in{" "}
                    <A href={RULES}>Rule 1240-02-04-.08</A>, line for line. The state has an{" "}
                    <A href={STATE_SHEET}>Excel file</A> of it, and an older{" "}
                    <A href={STATE_PDF}>PDF form</A>.
                  </>
                )}
              </p>
              <p>
                The sealed sheet is ours. The state asks for names, birth dates, places of birth and
                Social Security numbers in a separate envelope. The numbers are left blank to write
                by hand. T.C.A. § 36-5-101(c)(2)(B).
              </p>
              {form === "davidson" ? (
                <p>
                  A judge signs or denies a show cause order, which sets the hearing. The petition
                  says there has been a "substantial and material change of circumstances," and that
                  it is your first application for extraordinary process in this case. T.C.A. §
                  29-1-107.
                </p>
              ) : form === "shelby-juvenile" ? (
                <p>
                  The court sets a date when the petition is filed. A summons goes with it, with the
                  other parent's full address:{" "}
                  <A href="https://www.shelbycountytn.gov/DocumentCenter/View/600">form JC-4A</A>.
                  It is not in this PDF. The court's filing tips ask for the original and two
                  copies.
                </p>
              ) : (
                <p>The clerk fills in the hearing date and place.</p>
              )}
              {form === "shelby-circuit" && (
                <p>
                  The petition says a copy of the order is attached. The Circuit Court's own
                  affidavit also asks for monthly expenses, debts and a description of the other
                  parent. Those lines are left blank to write by hand. So are the Social Security
                  numbers. The pages for the sheriff, the referee and the judge stay blank.
                </p>
              )}
              {form === "shelby-chancery" && (
                <p>
                  Pages 3 and 4 are for the judge, the referee and the clerk. The second signature
                  on page 2 is the other parent's.
                </p>
              )}
              {form?.startsWith("rutherford") && (
                <p>
                  The county's form says a copy of the order is attached. It also asks for both
                  Social Security numbers. Those lines are left blank.
                </p>
              )}
              <p>Each page says that you prepared it with a free online form tool.</p>
            </Drawer>
            {(p.calc.parentAInhomeCredit > 0 ||
              p.calc.parentBInhomeCredit > 0 ||
              p.calc.parentAPriorSupport > 0 ||
              p.calc.parentBPriorSupport > 0) && (
              <Drawer title="One more form: the Credit Worksheet">
                <p>
                  This calculation takes a credit for other children. Tennessee's Credit Worksheet,
                  which lists them, goes with these papers. It is not in this PDF. It is in the
                  state's <A href={STATE_SHEET}>worksheet file</A>.
                </p>
              </Drawer>
            )}
            <Drawer title="Fees">
              <p>
                Each clerk sets out its own fees and copies. The state's{" "}
                <A href={FEES}>Request to Postpone Filing Fees</A> is for a parent who cannot pay up
                front. Costs can still be charged at the end.
              </p>
            </Drawer>
            <Drawer title="How the other parent is served">
              <p>By certified mail through the clerk, or by the sheriff. T.C.A. § 36-5-405(b).</p>
            </Drawer>
            <Drawer title="If both parents agree">
              <p>
                A magistrate can enter an agreed order after finding it reasonable. T.C.A. §
                36-5-405(e). An agreed order is not in this PDF.
              </p>
            </Drawer>
          </div>
        </>
      )}
    </Screen>,
  ];

  function Outcome() {
    const v = r.variance;
    const nobody = v.proposed === 0;
    if (r.oldFormula)
      return (
        <Stop title="This order used the old formula">
          Orders set before January 18, 2005 are compared on a different line. These papers do not
          do that comparison. Rule 1240-02-04-.05(4).
        </Stop>
      );
    return (
      <section aria-live="polite" className="rounded-lg border border-rule bg-card p-5">
        <VarianceBar v={v} now={r.monthly} />
        <p className="mt-4 font-serif text-xl text-ink">
          {r.noChange
            ? "The new order would be the same amount."
            : v.met
              ? `${Math.round((v.actual / Math.max(v.current, 1)) * 100)}% apart. Past the 15% mark.`
              : "Less than 15% apart."}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {r.noChange
            ? "These papers are not filled in for that."
            : v.met
              ? nobody
                ? "On the new worksheet, neither parent pays."
                : v.payerFlips
                  ? `On the new worksheet, ${label(p.payer === "a" ? "b" : "a")} pays.`
                  : `${label(p.payer)} still pays.`
              : r.healthNeed
                ? "A health care need is its own reason, so the papers can still be filled in."
                : "The petition swears to a 15% gap, so it is not filled in. A child's health care need is its own reason."}
        </p>
        {v.payerFlips && (
          <p className="mt-3 border-l-2 border-primary pl-3 text-sm text-ink">
            The parent who pays would switch. The rule does not say how to measure 15% then. These
            papers add the two amounts, and the worksheet says so.
          </p>
        )}
      </section>
    );
  }

  return (
    <div ref={top} tabIndex={-1} className="mx-auto max-w-3xl px-5 py-8 outline-none">
      <nav aria-label="Steps" className="mb-8">
        <ol className="flex justify-between">
          {STEPS.map(({ t, icon: Icon }, i) => (
            <li key={t} className="flex-1">
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === step ? "step" : undefined}
                className={`flex w-full flex-col items-center gap-1 border-b-2 pb-2 text-xs ${i === step ? "border-primary text-primary" : i < step ? "border-primary/40 text-ink" : "border-rule text-muted-foreground"}`}
              >
                <Icon aria-hidden className="size-5" />
                <span className="text-[11px] sm:text-xs">{t}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <p className="mb-6 border-l-2 border-primary pl-3 text-sm text-ink">
        No Tennessee attorney or court clerk has checked these papers.
      </p>

      {screens[step]}

      <div className="mt-8 flex items-center justify-between gap-3">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => go(step - 1)}
            className="flex min-h-11 items-center gap-2 rounded-md px-3 text-sm text-ink hover:text-primary"
          >
            <ArrowLeft aria-hidden className="size-4" /> Back
          </button>
        ) : (
          <span />
        )}
        {step < 5 && (
          <button
            type="button"
            onClick={() => go(step + 1)}
            disabled={tennessee !== "yes" || stopped}
            className="flex min-h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
          >
            Next <ArrowRight aria-hidden className="size-4" />
          </button>
        )}
      </div>
      {step < 5 && !stopped && gapsHere.length > 0 && tennessee === "yes" && (
        <p className="mt-3 text-right text-xs text-muted-foreground">
          Still blank: {gapsHere.map((g) => g.what.toLowerCase()).join(", ")}
        </p>
      )}
      <p className="mt-10 border-t border-rule pt-4 text-xs text-muted-foreground">
        <House aria-hidden className="mr-1 inline size-3.5" /> Your answers stay on this device and
        clear when you close the tab. Information, not legal advice.
      </p>
    </div>
  );
}

function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl text-ink">{title}</h1>
      {children}
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-md bg-cream p-4 text-sm leading-relaxed text-ink [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2">
      {children}
    </p>
  );
}

function Stop({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-rule bg-card p-5">
      <h2 className="font-serif text-xl text-ink">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2">
        {children}
      </p>
    </section>
  );
}

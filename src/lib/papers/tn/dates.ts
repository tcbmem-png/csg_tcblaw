const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Year, month in words, and day, or blanks for a date that is not filled in. */
export function dateParts(iso: string): [string, string, string] {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso);
  return m ? [m[1], MONTHS[+m[2] - 1], String(+m[3])] : ["", "", ""];
}
export function longDate(iso: string): string {
  const [year, month, day] = dateParts(iso);
  return year ? `${month} ${day}, ${year}` : iso;
}
export const shortDate = (iso: string) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso);
  return m ? `${m[2]}/${m[3]}/${m[1]}` : iso;
};

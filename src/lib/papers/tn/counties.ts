export const TN_COUNTIES =
  "Anderson,Bedford,Benton,Bledsoe,Blount,Bradley,Campbell,Cannon,Carroll,Carter,Cheatham,Chester,Claiborne,Clay,Cocke,Coffee,Crockett,Cumberland,Davidson,Decatur,DeKalb,Dickson,Dyer,Fayette,Fentress,Franklin,Gibson,Giles,Grainger,Greene,Grundy,Hamblen,Hamilton,Hancock,Hardeman,Hardin,Hawkins,Haywood,Henderson,Henry,Hickman,Houston,Humphreys,Jackson,Jefferson,Johnson,Knox,Lake,Lauderdale,Lawrence,Lewis,Lincoln,Loudon,Macon,Madison,Marion,Marshall,Maury,McMinn,McNairy,Meigs,Monroe,Montgomery,Moore,Morgan,Obion,Overton,Perry,Pickett,Polk,Putnam,Rhea,Roane,Robertson,Rutherford,Scott,Sequatchie,Sevier,Shelby,Smith,Stewart,Sullivan,Sumner,Tipton,Trousdale,Unicoi,Union,Van Buren,Warren,Washington,Wayne,Weakley,White,Williamson,Wilson".split(
    ",",
  );

export interface CountyNote {
  text: string;
  link: { label: string; url: string };
}

/** Where the filing steps have been read. The papers are filled in only for these. */
export const COVERED_COUNTIES = ["Davidson", "Rutherford", "Shelby"];
export const COVERED_LIST = new Intl.ListFormat("en-US").format(COVERED_COUNTIES);

/**
 * Courts that get the state's own PDF worksheet in front of ours. Shelby's
 * courts still ask for it. Davidson's Circuit Court clerk posts
 * the same file as Form 12.
 */
export function usesStateForm(court: string, county: string): boolean {
  return county === "Shelby" || (county === "Davidson" && court === "Circuit");
}

/** The calculator only has the court as typed, such as "Circuit Court for Shelby County, TN". */
export function typedCourtUsesStateForm(typed: string): boolean {
  if (/\bshelby\b/i.test(typed)) return true;
  return /\bdavidson\b/i.test(typed) && /\bcircuit\b/i.test(typed);
}

/**
 * Counties whose clerk posts a petition of its own, and Shelby's by court.
 * Read December 29, 2026.
 */
const NOTES: Record<string, CountyNote> = {
  Davidson: {
    text: "In Circuit Court these papers fill in the clerk's own petition and intake sheet. The clerk's August 2026 sheet lists fees of $91.02 to $127, by how the papers are served.",
    link: {
      label: "The clerk's form and instructions",
      url: "https://circuitclerk.nashville.gov/wp-content/uploads/CC-Petition-to-Modify-Child-Support_ADA.pdf",
    },
  },
  Rutherford: {
    text: "These papers fill in the county's own petition. It has one for the parent who pays and one for the parent who is paid.",
    link: {
      label: "The county's forms",
      url: "https://rutherfordcountytn.gov/circuit-forms",
    },
  },
  "Shelby Circuit": {
    text: "These papers fill in the Circuit Court's own petition, affidavit, notice and information sheet. The clerk's 2027 list says $112 to file, and $52 for the sheriff to serve.",
    link: { label: "The clerk's fees", url: "https://www.shelbycountytn.gov/2530/Filing-Fees" },
  },
  "Shelby Chancery": {
    text: "These papers fill in the Chancery Court's own petition. The clerk's 2027 list says $112 to file, and $52 for the sheriff to serve.",
    link: {
      label: "The clerk's fees",
      url: "https://www.shelbycountytn.gov/DocumentCenter/View/44284",
    },
  },
  "Shelby Juvenile": {
    text: "These papers fill in the Juvenile Court's own petition, form JC-43. The clerk's list says $75 for a change. The court's office at 616 Adams Avenue helps parents who have no lawyer with these petitions, on weekdays, no appointment needed.",
    link: { label: "The court's page", url: "https://www.judgesugarmon.com/copy-of-foster-care" },
  },
};

export const countyNote = (county: string, court: string): CountyNote | undefined =>
  NOTES[county] ?? NOTES[`${county} ${court}`];

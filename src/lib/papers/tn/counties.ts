export const TN_COUNTIES =
  "Anderson,Bedford,Benton,Bledsoe,Blount,Bradley,Campbell,Cannon,Carroll,Carter,Cheatham,Chester,Claiborne,Clay,Cocke,Coffee,Crockett,Cumberland,Davidson,Decatur,DeKalb,Dickson,Dyer,Fayette,Fentress,Franklin,Gibson,Giles,Grainger,Greene,Grundy,Hamblen,Hamilton,Hancock,Hardeman,Hardin,Hawkins,Haywood,Henderson,Henry,Hickman,Houston,Humphreys,Jackson,Jefferson,Johnson,Knox,Lake,Lauderdale,Lawrence,Lewis,Lincoln,Loudon,Macon,Madison,Marion,Marshall,Maury,McMinn,McNairy,Meigs,Monroe,Montgomery,Moore,Morgan,Obion,Overton,Perry,Pickett,Polk,Putnam,Rhea,Roane,Robertson,Rutherford,Scott,Sequatchie,Sevier,Shelby,Smith,Stewart,Sullivan,Sumner,Tipton,Trousdale,Unicoi,Union,Van Buren,Warren,Washington,Wayne,Weakley,White,Williamson,Wilson".split(
    ",",
  );

export interface CountyNote {
  text: string;
  link: { label: string; url: string };
}

/** Where the filing steps have been read. The papers are filled in only for these. Shelby is next. */
export const COVERED_COUNTIES = ["Davidson", "Rutherford"];

/** Counties whose clerk posts a petition of its own. Read December 29, 2026. */
export const COUNTY_NOTES: Record<string, CountyNote> = {
  Davidson: {
    text: "The Circuit Court Clerk posts its own petition and intake sheet. Its July 2024 instructions list fees of $91.02 to $127, by how the papers are served.",
    link: {
      label: "Nashville clerk's petition",
      url: "https://circuitclerk.nashville.gov/wp-content/uploads/CC-Petition-to-Modify-Child-Support.pdf",
    },
  },
  Rutherford: {
    text: "The county posts its own petition.",
    link: {
      label: "Rutherford County petition",
      url: "https://rutherfordcountytn.gov/vertical/sites/%7B0DE57B3C-95FA-46CF-BF78-CE4E5703EB9C%7D/uploads/Petition-Modify-Terminate-Child-Support.pdf",
    },
  },
};

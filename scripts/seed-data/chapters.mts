// Real chapter directory (reference data, safe for production). Only chapters
// confirmed as currently recognized by an official council or IU source.
// Re-check against IU's disciplinary-status page before each launch:
// https://studentlife.indiana.edu/care-advocacy/dean-of-students/disciplinary-status.html
export type ChapterSeed = { school: string; kind: "fraternity" | "sorority"; name: string };

const IU = "indiana-university-bloomington";

// Panhellenic Association at Indiana University, chapters page, checked 2026-12-16:
// https://www.panhellenicindiana.org/chapters
const iuPanhellenic = [
  "Alpha Chi Omega", "Alpha Delta Pi", "Alpha Epsilon Phi", "Alpha Gamma Delta", "Alpha Omicron Pi",
  "Alpha Phi", "Alpha Sigma Alpha", "Alpha Xi Delta", "Chi Omega", "Delta Gamma", "Delta Phi Epsilon",
  "Delta Zeta", "Gamma Phi Beta", "Kappa Alpha Theta", "Kappa Delta", "Kappa Kappa Gamma", "Phi Mu",
  "Pi Beta Phi", "Sigma Delta Tau", "Sigma Kappa", "Theta Phi Alpha", "Zeta Tau Alpha",
];

// Policy (revised 2026-12-16): chapters under an IU cease-and-desist ARE
// listed and ranked (Delta Tau Delta, Pi Kappa Phi, Sigma Nu, Lambda Phi
// Epsilon as of that date). Suspended chapters (no longer recognized by IU):
// pending owner decision. Status list:
// https://studentlife.indiana.edu/care-advocacy/dean-of-students/disciplinary-status.html

// IFC, NPHC and MGC: pending an official roster (ifcindiana.org was down on 2026-12-16).

export const chapters: ChapterSeed[] = [
  ...iuPanhellenic.map((name) => ({ school: IU, kind: "sorority" as const, name })),
];

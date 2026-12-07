import { SCHEME_TE } from "../data/schemeTe";
import { CATEGORIES } from "../data/categories";
// Returns the scheme with Telugu text when lang is "te" (falls back to English if missing).
export function localize(scheme, lang) {
  if (lang !== "te") return scheme;
  const t = SCHEME_TE[scheme.name];
  if (!t) return scheme;
  return {
    ...scheme,
    name: t.name,
    description: t.description,
    benefit: t.benefit,
    deliveredBy: t.deliveredBy,
    eligibility: t.eligibility.map(([criteria, condition]) => ({ criteria, condition })),
    documents: t.documents,
    ineligibility: t.ineligibility,
    steps: t.steps,
  };
}

export const teName = (name, lang) => (lang === "te" && SCHEME_TE[name]?.name) || name;
// Translates the eligibility "reasons" into Telugu. Unknown reasons stay as they are.
export function translateReason(reason, lang) {
  if (lang !== "te") return reason;

  const income = reason.match(/^Yearly income is above the limit of (.+)\.$/);
  if (income) return `వార్షిక ఆదాయం ${income[1]} పరిమితి కంటే ఎక్కువగా ఉంది.`;

  const meant = reason.match(/^This scheme is meant for: (.+)\.$/);
  if (meant) {
    const names = meant[1].split(", ").map((key) => {
      const c = CATEGORIES.find((x) => x.key === key.trim());
      return c ? c.te : key;
    });
    return `ఈ పథకం ఈ వర్గాల వారి కోసం: ${names.join(", ")}.`;
  }

  return reason;
}
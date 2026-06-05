export const LEGAL_HELP_DIRECTORY: LegalHelpEntry[] = [
  {
    country: "US",
    state: "National",
    organization: "Legal Services Corporation (LSC)",
    phone: "202-295-1500",
    website: "https://www.lsc.gov/find-legal-aid",
    hours: "Varies by local office",
  },
  {
    country: "US",
    state: "National",
    organization: "American Bar Association — Free Legal Answers",
    website: "https://www.americanbar.org/groups/legal_services/flh-home/",
    hours: "Online — 24/7",
  },
  {
    country: "US",
    state: "National",
    organization: "LawHelp.org",
    website: "https://www.lawhelp.org/",
    hours: "Online — 24/7",
  },
  {
    country: "UK",
    state: "National",
    organization: "Citizens Advice",
    phone: "0800 144 8848",
    website: "https://www.citizensadvice.org.uk/",
    hours: "Mon-Fri, 9:00-17:00",
  },
  {
    country: "UK",
    state: "National",
    organization: "Law Centres Network",
    website: "https://www.lawcentres.org.uk/",
    hours: "Varies by location",
  },
  {
    country: "Canada",
    state: "National",
    organization: "Legal Aid Ontario / Provincial Legal Aid",
    website: "https://www.legalaid.on.ca/",
    hours: "Varies by province",
  },
  {
    country: "Australia",
    state: "National",
    organization: "Legal Aid Commissions (by state)",
    website: "https://www.nationallegalaid.org/",
    hours: "Varies by state",
  },
  {
    country: "EU",
    state: "Cross-border",
    organization: "European e-Justice Portal — Legal Aid",
    website: "https://e-justice.europa.eu/",
    hours: "Online — 24/7",
  },
];

export interface LegalHelpEntry {
  country: string;
  state: string;
  organization: string;
  phone?: string;
  website?: string;
  address?: string;
  hours?: string;
}

export function getLegalHelpByCountry(country: string): LegalHelpEntry[] {
  const normalized = country.toLowerCase().trim();
  const results = LEGAL_HELP_DIRECTORY.filter((e) =>
    e.country.toLowerCase().includes(normalized)
  );
  if (results.length === 0) return LEGAL_HELP_DIRECTORY;
  return results;
}

export function getAllLegalHelp(): LegalHelpEntry[] {
  return LEGAL_HELP_DIRECTORY;
}

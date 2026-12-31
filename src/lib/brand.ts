export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "PROPERTEA",
  shortName: process.env.NEXT_PUBLIC_BRAND_SHORT_NAME || "PROPERTEA",
  domain: process.env.NEXT_PUBLIC_BRAND_DOMAIN || "propertea.today",
  tagline:
    process.env.NEXT_PUBLIC_BRAND_TAGLINE ||
    "Global intelligence & careers for residential building, block, strata, HOA & community management.",
  contactEmail:
    process.env.NEXT_PUBLIC_BRAND_CONTACT_EMAIL || "editorial@propertea.today",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://propertea.today",
  linkedinCommunityUrl:
    process.env.LINKEDIN_COMMUNITY_URL || "https://www.linkedin.com/groups/",
  adminEmail:
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    process.env.NEXT_PUBLIC_BRAND_CONTACT_EMAIL ||
    "editorial@propertea.today",
} as const;

export const CONTINENTS = [
  "UK & Europe",
  "North America",
  "Asia-Pacific",
  "Middle East & Africa",
  "Latin America",
  "Global PropTech & Policy",
] as const;

export type Continent = (typeof CONTINENTS)[number];

export const TOPICS = [
  "Regulation & Law",
  "Building Safety",
  "Finance & Service Charges",
  "Governance",
  "Insurance",
  "PropTech",
  "Market Moves",
] as const;

export const ROLE_CATEGORIES = [
  "Block / Estate Manager",
  "Strata / Body Corporate Manager",
  "HOA / Community Association Manager",
  "Building / Facilities Manager",
  "Operations & Leadership",
  "Legal / Compliance / Surveying",
  "PropTech & Supplier",
] as const;

export const WORK_MODES = ["On-site", "Hybrid", "Remote"] as const;

export const COUNTRIES: { name: string; continent: Continent }[] = [
  { name: "United Kingdom", continent: "UK & Europe" },
  { name: "Ireland", continent: "UK & Europe" },
  { name: "France", continent: "UK & Europe" },
  { name: "Germany", continent: "UK & Europe" },
  { name: "Spain", continent: "UK & Europe" },
  { name: "Netherlands", continent: "UK & Europe" },
  { name: "Italy", continent: "UK & Europe" },
  { name: "Portugal", continent: "UK & Europe" },
  { name: "Switzerland", continent: "UK & Europe" },
  { name: "Sweden", continent: "UK & Europe" },
  { name: "United States", continent: "North America" },
  { name: "Canada", continent: "North America" },
  { name: "Australia", continent: "Asia-Pacific" },
  { name: "New Zealand", continent: "Asia-Pacific" },
  { name: "Singapore", continent: "Asia-Pacific" },
  { name: "Hong Kong", continent: "Asia-Pacific" },
  { name: "Japan", continent: "Asia-Pacific" },
  { name: "India", continent: "Asia-Pacific" },
  { name: "Malaysia", continent: "Asia-Pacific" },
  { name: "United Arab Emirates", continent: "Middle East & Africa" },
  { name: "Saudi Arabia", continent: "Middle East & Africa" },
  { name: "Qatar", continent: "Middle East & Africa" },
  { name: "South Africa", continent: "Middle East & Africa" },
  { name: "Kenya", continent: "Middle East & Africa" },
  { name: "Nigeria", continent: "Middle East & Africa" },
  { name: "Mexico", continent: "Latin America" },
  { name: "Brazil", continent: "Latin America" },
  { name: "Colombia", continent: "Latin America" },
  { name: "Chile", continent: "Latin America" },
  { name: "Argentina", continent: "Latin America" },
  { name: "Other", continent: "Global PropTech & Policy" },
];

export function continentForCountry(country: string): Continent {
  const found = COUNTRIES.find(
    (c) => c.name.toLowerCase() === country.trim().toLowerCase()
  );
  return found ? found.continent : "Global PropTech & Policy";
}

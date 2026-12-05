/** Fixed CMS pages (key -> default URL). Mirrors flyomint-cms/server/src/constants/paths.js. */
export const CMS_PAGE_PATHS: Record<string, string> = {
    about: "/about-us",
    privacy: "/privacy-policy",
    terms: "/terms-and-conditions",
    disclaimer: "/disclaimer",
    "payment-refund": "/payment-and-refund-policy",
    "student-fare": "/student-fare",
    "senior-citizen-fare": "/senior-citizen-fare",
    "armed-forces-fare": "/armed-forces-fare",
    "doctors-nurses-fare": "/doctors-and-nurses-fare",
};

export const pageKeyForSlug = (slug: string): string | undefined =>
    Object.entries(CMS_PAGE_PATHS).find(([, path]) => path === `/${slug}`)?.[0];

/** Names used in sidebars and footer groups. */
export const CMS_PAGE_TITLES: Record<string, string> = {
    about: "About us",
    privacy: "Privacy policy",
    terms: "Terms and conditions",
    disclaimer: "Disclaimer",
    "payment-refund": "Payment and refund policy",
    "student-fare": "Student fares",
    "senior-citizen-fare": "Senior citizen fares",
    "armed-forces-fare": "Armed forces fares",
    "doctors-nurses-fare": "Doctors and nurses fares",
};

export const SPECIAL_FARE_KEYS = ["student-fare", "senior-citizen-fare", "armed-forces-fare", "doctors-nurses-fare"];
export const INFO_PAGE_KEYS = ["about", "privacy", "terms", "disclaimer", "payment-refund"];

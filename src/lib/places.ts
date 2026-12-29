// Turns what the phone reports into the line on the home page:
// "City, State" in the US, "City, Country" everywhere else.

/** Shown when nothing is saved yet or the saved place can't be read. */
export const FALLBACK = "Los Angeles, California";

const MAX = 80;

const STATES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "D.C.", FL: "Florida",
  GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa",
  KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi",
  MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire",
  NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina",
  ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee",
  TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington",
  WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};
const STATE_NAMES = Object.values(STATES);

// Apple calls all of these "Los Angeles" (and Isla Vista "Goleta"), so the ZIP code
// decides. ZIPs that straddle neighborhoods are left out and stay "Los Angeles".
const NEIGHBORHOODS: Record<string, Record<string, string[]>> = {
  "Los Angeles, California": {
    "Bel Air": ["90077"],
    Brentwood: ["90049"],
    "Canoga Park": ["91303", "91304"],
    "Century City": ["90067"],
    Chatsworth: ["91311"],
    "Eagle Rock": ["90041"],
    "Echo Park": ["90026"],
    Encino: ["91316", "91436"],
    "Granada Hills": ["91344"],
    "Highland Park": ["90042"],
    Hollywood: ["90028", "90038"],
    "Hollywood Hills": ["90068"],
    Koreatown: ["90005", "90010", "90020"],
    "Los Feliz": ["90027"],
    "Mar Vista": ["90066"],
    "North Hollywood": ["91601", "91605", "91606"],
    Northridge: ["91324", "91325", "91330"],
    "Pacific Palisades": ["90272"],
    Palms: ["90034"],
    "Playa del Rey": ["90293"],
    "Playa Vista": ["90094"],
    "Porter Ranch": ["91326"],
    Reseda: ["91335"],
    "San Pedro": ["90731", "90732"],
    "Sherman Oaks": ["91403", "91423"],
    "Studio City": ["91604"],
    Tarzana: ["91356"],
    "Toluca Lake": ["91602"],
    "Valley Village": ["91607"],
    "Van Nuys": ["91401", "91405", "91406", "91411"],
    "Venice Beach": ["90291"],
    "West Hills": ["91307"],
    Westchester: ["90045"],
    Westwood: ["90024", "90095"],
    Winnetka: ["91306"],
    "Woodland Hills": ["91364", "91367"],
  },
  // Isla Vista shares its ZIP with part of Goleta. Both show as Isla Vista.
  "Goleta, California": { "Isla Vista": ["93117", "93106"] },
};

const clean = (v: unknown) =>
  typeof v === "string" ? v.normalize("NFC").replace(/\s+/g, " ").trim() : "";

const countryNames = new Intl.DisplayNames("en", { type: "region" });

/** The phone may send a country as a name or as a two-letter code. */
function countryName(country: string) {
  if (/^(usa|u\.s\.a?\.|united states of america)$/i.test(country)) return "United States";
  return /^[a-z]{2}$/i.test(country)
    ? (countryNames.of(country.toUpperCase()) ?? country)
    : country;
}

/** The text to show, or null if the phone didn't know where it was. */
export function placeName(reported: {
  city?: unknown;
  state?: unknown;
  country?: unknown;
  zip?: unknown;
}) {
  const city = clean(reported.city);
  const country = countryName(clean(reported.country));
  let state = clean(reported.state);
  let inUS = country === "United States";
  if (inUS || !country) {
    const full =
      STATES[state.toUpperCase()] ??
      STATE_NAMES.find((n) => n.toLowerCase() === state.toLowerCase());
    if (full) {
      state = full;
      inUS = true;
    }
  }

  const area = (inUS ? state : country) || country || state;
  // Away from any city it's just the area. Singapore, Singapore is said once, but
  // New York, New York is a city and its state.
  const both = city && area && (city !== area || inUS);
  const name = both ? `${city}, ${area}` : city || area;
  if (!name || name.length > MAX) return null;
  const zip = String(reported.zip ?? "").trim().slice(0, 5);
  const local = Object.entries(NEIGHBORHOODS[name] ?? {}).find(([, zips]) => zips.includes(zip));
  return local ? `${local[0]}, ${area}` : name;
}

/** Whether saved text is fit to show. */
export const isPlace = (text: string) => text.trim() !== "" && text.length <= MAX;

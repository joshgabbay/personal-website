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

// Small places shown as the city people know.
const NEARBY: Record<string, string> = {
  "Isla Vista, California": "Santa Barbara, California",
  "Goleta, California": "Santa Barbara, California",
  "Hidden Hills, California": "Calabasas, California",
  "Agoura Hills, California": "Calabasas, California",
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
export function placeName(reported: { city?: unknown; state?: unknown; country?: unknown }) {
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
  return NEARBY[name] ?? name;
}

/** Whether saved text is fit to show. */
export const isPlace = (text: string) => text.trim() !== "" && text.length <= MAX;

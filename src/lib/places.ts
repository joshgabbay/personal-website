// The only places the home page will ever show. Anywhere else is ignored, so the last
// one of these stays up and a trip is never announced. To allow a new place, add it here.

const CALIFORNIA = ["ca", "california"];
const SPAIN = ["es", "spain", "españa"];

const PLACES = [
  {
    shown: "Calabasas, California",
    cities: ["calabasas", "hidden hills", "agoura hills"],
    within: CALIFORNIA,
  },
  {
    shown: "Santa Barbara, California",
    cities: ["santa barbara", "isla vista", "goleta"],
    within: CALIFORNIA,
  },
  { shown: "Los Angeles, California", cities: ["los angeles"], within: CALIFORNIA },
  { shown: "Madrid, Spain", cities: ["madrid", "getafe", "leganés"], within: SPAIN },
];

/** Shown when nothing is saved yet or the saved place can't be read. */
export const FALLBACK = "Los Angeles, California";

const clean = (v: unknown) =>
  typeof v === "string" ? v.normalize("NFC").trim().toLowerCase() : "";

/** The text to show for a place the phone reports, or null if it isn't on the list. */
export function approvedPlace(city: unknown, state: unknown, country: unknown) {
  const at = [clean(state), clean(country)];
  const place = PLACES.find(
    (p) => p.cities.includes(clean(city)) && p.within.some((w) => at.includes(w)),
  );
  return place?.shown ?? null;
}

/** Whether saved text is still one of the places above. */
export const isShown = (text: string) => PLACES.some((p) => p.shown === text);

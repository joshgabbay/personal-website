import { get, put } from "@vercel/blob";
import { unstable_cache } from "next/cache";
import { FALLBACK, isShown } from "./places";

// Where Josh is, as one line of text in a private Vercel Blob store. Each save replaces
// the last, so there is no history. His phone sends it to /api/city.

const FILE = "city.txt";
export const CITY_TAG = "city";

/** The saved place, straight from storage, or null if there isn't one. */
export async function savedCity() {
  const file = await get(FILE, { access: "private", useCache: false });
  if (!file?.stream) return null;
  const text = await new Response(file.stream).text();
  return isShown(text) ? text : null;
}

export async function saveCity(shown: string) {
  await put(FILE, shown, {
    access: "private",
    allowOverwrite: true,
    contentType: "text/plain; charset=utf-8",
  });
}

const cachedCity = unstable_cache(savedCity, ["city"], {
  tags: [CITY_TAG],
  revalidate: 3600,
});

/** For the page. Storage trouble, or no storage at all, must never take the site down. */
export async function currentCity() {
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) return FALLBACK;
  try {
    return (await cachedCity()) ?? FALLBACK;
  } catch (error) {
    console.error("Could not read the saved city", error);
    return FALLBACK;
  }
}

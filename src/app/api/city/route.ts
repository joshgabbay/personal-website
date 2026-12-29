import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CITY_TAG, saveCity, savedCity } from "@/lib/city";
import { approvedPlace } from "@/lib/places";

// Josh's iPhone Shortcut posts { city, state, country } here a few times a day,
// with CITY_KEY as a bearer token. Coordinates are never sent.

const hash = (v: string) => createHash("sha256").update(v).digest();

function allowed(request: Request) {
  const key = process.env.CITY_KEY;
  if (!key) return false;
  return timingSafeEqual(
    hash(request.headers.get("authorization") ?? ""),
    hash(`Bearer ${key}`),
  );
}

export async function POST(request: Request) {
  if (!allowed(request)) return Response.json({ error: "Wrong key" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const shown = approvedPlace(body?.city, body?.state, body?.country);
  if (!shown) return Response.json({ result: "Not on the list, so nothing changed" });

  if ((await savedCity()) === shown) return Response.json({ result: `Already ${shown}` });
  await saveCity(shown);
  revalidateTag(CITY_TAG, { expire: 0 });
  return Response.json({ result: `Now ${shown}` });
}

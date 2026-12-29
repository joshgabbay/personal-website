import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CITY_TAG, saveCity, savedCity } from "@/lib/city";
import { placeName } from "@/lib/places";

// Josh's iPhone Shortcut posts { city, state, country, zip } here a few times a day,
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

  // Field names typed on a phone pick up capitals and trailing spaces, so ignore both.
  const body = await request.json().catch(() => null);
  const received = Object.fromEntries(
    Object.entries(body ?? {}).map(([k, v]) => [k.trim().toLowerCase(), v]),
  );
  // Sent back so a wrong or empty field shows up in the Shortcut itself.
  const reply = (result: string) => Response.json({ result, received });

  const shown = placeName(received);
  if (!shown) return reply("No city received, so nothing changed");

  if ((await savedCity()) === shown) return reply(`Already ${shown}`);
  await saveCity(shown);
  revalidateTag(CITY_TAG, { expire: 0 });
  return reply(`Now ${shown}`);
}

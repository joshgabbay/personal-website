// How each link on the home page behaves in the page's browser window (Browser.tsx).
// A link that isn't listed simply loads as it is.
//
// Some sites refuse to be shown inside another page. Those get a card with a way to
// open them instead; `shot` is a picture of the site in public/pages.
//   blocked: true       refuses everywhere (checked 2026-12-28 in Chrome)
//   blocked: "off-site" one of Josh's own sites, which allows jgabbay.com by name
//                       (frame-ancestors in its Content-Security-Policy), so it loads
//                       live there and shows the card on previews and localhost
export type Page = {
  /** File in public/favicons. */
  icon?: string;
  /** Load this address instead of the link's own. */
  embed?: string;
  blocked?: true | "off-site";
  shot?: string;
};

const PAGES: Record<string, Page> = {
  "meet.jgabbay.com": { icon: "meet.png" },
  "linkedin.com": { icon: "linkedin.png", blocked: true },
  "concept-first.vercel.app": { icon: "concept-first.svg", blocked: "off-site", shot: "concept-first" },
  "nasa-suits.vercel.app": { icon: "nasa-suits.svg" },
  "payrun-kit.vercel.app": { icon: "payrun-kit.svg", blocked: "off-site", shot: "payrun-kit" },
  // Becomes "off-site" once course-manager PR 147 (merged) is deployed.
  "course-manager-delta.vercel.app": { icon: "course-manager.svg", blocked: true, shot: "course-manager" },
  "deal-clerk-demo.vercel.app": { icon: "deal-clerk.svg", blocked: "off-site", shot: "deal-clerk" },
  "ortegaeats.com": { icon: "ortegaeats.png" },
  "subleaseiv.com": { icon: "subleaseiv.png" },
  // Becomes "off-site" once web-audit PR 678 is deployed to lexir.ai.
  "lexir.ai": { icon: "lexir.png", blocked: true, shot: "lexir" },
  "boring-stuff.com": { icon: "boring-stuff.png" },
  "itsgoodstory.com": { icon: "good-story.png" },
  "calabasasguards.com": { blocked: true }, // the site itself was down when checked
  "majorproperties.com": { icon: "major.png" },
  "cityofcalabasas.com": { icon: "calabasas.png", blocked: true },
  "abercrombie.com": { icon: "abercrombie.png", blocked: true },
  "thrivehealthiv.com": { icon: "thrive.png" },
  "gauchocast.hosted.panopto.com": { icon: "panopto.png" },
  "drive.google.com": {
    icon: "drive.png",
    embed: "https://drive.google.com/file/d/1YUI7OBbuigQidlAqLsOqlCDEYjUCHe9X/preview",
  },
};

export const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");
export const pageFor = (url: string): Page => PAGES[hostOf(url)] ?? {};

/** Whether to show the card. Only asked in the browser, once there is a window to fill. */
export function isBlocked({ blocked }: Page) {
  if (blocked !== "off-site") return Boolean(blocked);
  return !/^(www\.)?jgabbay\.com$/.test(location.hostname);
}

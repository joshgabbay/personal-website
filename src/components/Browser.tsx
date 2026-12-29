"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { hostOf, isBlocked, pageFor } from "./pages";

// The browser window beside the text on wide screens. Every link on the page opens
// in it as a tab, and tabs stay loaded so going back to one is instant. Below the
// width in WIDE (keep it the same as in plain.css) the window is gone and links
// work as ordinary links; so do cmd-click, middle-click and links before this loads.
const WIDE = "(min-width: 1000px)";

type Tab = { url: string; title: string; loads: number };

function onWidthChange(changed: () => void) {
  const query = matchMedia(WIDE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
}

export default function Browser({ first }: { first: { url: string; title: string } }) {
  const wide = useSyncExternalStore(onWidthChange, () => matchMedia(WIDE).matches, () => false);
  const [tabs, setTabs] = useState<Tab[]>([{ ...first, loads: 0 }]);
  const [shown, setShown] = useState<string | undefined>(first.url);
  const strip = useRef<HTMLDivElement>(null);
  const current = tabs.find((t) => t.url === shown);

  useEffect(() => {
    if (!wide) return;
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest<HTMLAnchorElement>("main a[href^='http']");
      if (!link) return;
      e.preventDefault();
      const url = link.getAttribute("href")!;
      const title = link.textContent!.trim();
      setTabs((all) => (all.some((t) => t.url === url) ? all : [...all, { url, title, loads: 0 }]));
      setShown(url);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [wide]);

  // Bring the shown tab into view when there are more than fit.
  useEffect(() => {
    const row = strip.current;
    const tab = row?.querySelector<HTMLElement>("[data-shown]");
    if (!row || !tab) return;
    if (tab.offsetLeft < row.scrollLeft) row.scrollLeft = tab.offsetLeft;
    const over = tab.offsetLeft + tab.offsetWidth - row.clientWidth;
    if (over > row.scrollLeft) row.scrollLeft = over;
  }, [shown, tabs.length]);

  function close(url: string) {
    const at = tabs.findIndex((t) => t.url === url);
    const rest = tabs.filter((t) => t.url !== url);
    setTabs(rest);
    if (url === shown) setShown(rest[Math.min(at, rest.length - 1)]?.url);
  }

  function reload() {
    setTabs((all) => all.map((t) => (t.url === shown ? { ...t, loads: t.loads + 1 } : t)));
  }

  return (
    <aside className="browser" aria-label="Browser window">
      <div className="browser-tabs" ref={strip}>
        {tabs.map((t) => {
          const { icon } = pageFor(t.url);
          return (
            <div
              className="browser-tab"
              key={t.url}
              data-shown={t.url === shown || undefined}
              onAuxClick={(e) => e.button === 1 && close(t.url)}
            >
              <button
                className="browser-tab-name"
                aria-pressed={t.url === shown}
                title={t.title}
                onClick={() => setShown(t.url)}
              >
                {icon && <Image src={`/favicons/${icon}`} alt="" width={16} height={16} unoptimized />}
                <span>{t.title}</span>
              </button>
              <button className="browser-tab-close" aria-label={`Close ${t.title}`} onClick={() => close(t.url)}>
                <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
                  <path d="M1.5 1.5l7 7m0-7l-7 7" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>

      {current && (
        <div className="browser-bar">
          <button aria-label="Reload" title="Reload" onClick={reload} disabled={wide && isBlocked(pageFor(current.url))}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M13 8a5 5 0 1 1-1.5-3.5M13 2v3h-3" />
            </svg>
          </button>
          <span className="browser-address">{hostOf(current.url)}</span>
          <a href={current.url} target="_blank" rel="noopener">
            Open in new tab
          </a>
        </div>
      )}

      <div className="browser-view">
        {!current && <p className="browser-empty">Click any link on the left and it opens here.</p>}
        {wide &&
          tabs.map((t) => {
            const page = pageFor(t.url);
            const { blocked, shot, embed } = page;
            if (isBlocked(page))
              return (
                <div className="browser-card" key={t.url} hidden={t.url !== shown}>
                  {shot && <Image src={`/pages/${shot}.webp`} alt="" width={1200} height={912} unoptimized />}
                  <p>
                    {hostOf(t.url)}{" "}
                    {blocked === "off-site"
                      ? "loads live here on jgabbay.com, not on this preview."
                      : "can\u2019t be shown inside another page."}{" "}
                    <a href={t.url} target="_blank" rel="noopener">
                      Open {t.title} in a new tab
                    </a>
                  </p>
                </div>
              );
            return (
              <iframe
                key={`${t.url} ${t.loads}`}
                src={embed ?? t.url}
                title={t.title}
                data-shown={t.url === shown || undefined}
                // Everything a site needs except navigating this whole page away.
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads allow-storage-access-by-user-activation"
                allow="fullscreen; autoplay; clipboard-write"
              />
            );
          })}
      </div>
    </aside>
  );
}

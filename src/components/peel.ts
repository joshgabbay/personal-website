// The peel-and-stick interaction for one sticker. Every stage follows the mouse:
//   hover  the side you come in from curls up (CSS, this only picks the side)
//   tug    still stuck down: the fold follows your pull, straight along it
//   held   it comes off whole, turned over, and trails behind the pointer
//   down   let go: it touches down and unrolls the way you were moving
//          (or goes back home if you're close to it)
// Nothing is saved, so a reload puts every sticker back on its own line.
// The drawing itself is CSS (see .sticker in plain.css); this only sets variables.

const FLAT = -3; // fold just off the artwork
const OFF = 0.62; // part of the sheet that has to be folded over before it comes off
const SNAP = 32; // px from home that counts as "put back"

type Mode = "tug" | "held" | "down";
let topLayer = 1;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const rad = (deg: number) => (deg * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
/** Fraction to move this frame for a smooth approach at the given speed. */
const ease = (speed: number, dt: number) => 1 - Math.exp(-speed * dt);
const towardAngle = (from: number, to: number, f: number) =>
  from + ((((to - from) % 360) + 540) % 360 - 180) * f;

export function makePeelable(box: HTMLElement, tilt: number) {
  const img = box.querySelector("img")!;
  const slot = box.parentElement!; // zero-size, sits at the sticker's home in the text
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let mode: Mode | null = null;
  let frame = 0;
  let last = 0;
  let spot = { x: 0, y: 0 }; // where it is stuck, relative to home
  let pos = { x: 0, y: 0 }; // where the box is drawn
  let sheet = { x: 0, y: 0 }; // center of the turned-over sheet while it is held
  let vel = { x: 0, y: 0 };
  let peel = FLAT;
  let turn = 35; // which side the fold comes from; 0 is the top
  let swing = 0;
  let lift = 0;
  let pointer = { x: 0, y: 0 };
  let heading = { x: 0, y: 0 }; // which way the pointer has been going lately
  let start = { x: 0, y: 0 };
  let tugged = false;
  let aligned = false; // the fold has lined up with the pull
  let released = false; // let go before it was fully peeled: finish that, then land
  let pageHeight = 0;
  let down = { t: 0, peel: 0, x: 0, y: 0 };

  // Opaque points of the artwork, to find where its edge is from any side.
  let shape: [number, number][] | null = null;
  function edgeFrom(angle: number) {
    if (!shape) {
      const n = 48;
      const c = document.createElement("canvas");
      c.width = c.height = n;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, 0, 0, n, n);
      const px = g.getImageData(0, 0, n, n).data;
      shape = [];
      for (let i = 0; i < n * n; i++)
        if (px[i * 4 + 3] > 128) shape.push([((i % n) + 0.5) / n - 0.5, (Math.floor(i / n) + 0.5) / n - 0.5]);
    }
    const ux = Math.sin(rad(angle));
    const uy = -Math.cos(rad(angle));
    let far = 0;
    for (const [x, y] of shape) far = Math.max(far, x * ux + y * uy);
    return 50 - far * 100;
  }

  function home() {
    const r = slot.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY };
  }

  /** Keep a sticker fully on the page, so it can always be picked up again. */
  function onPage(p: { x: number; y: number }) {
    const h = home();
    const r = box.offsetWidth / 2;
    const { clientWidth } = document.documentElement;
    return {
      x: clamp(p.x, r - h.x, clientWidth - r - h.x),
      y: clamp(p.y, r - h.y, pageHeight - r - h.y),
    };
  }

  /** The pointer, relative to home. */
  function hand() {
    const h = home();
    return onPage({ x: pointer.x + scrollX - h.x, y: pointer.y + scrollY - h.y });
  }

  /** Width on screen right now. */
  function width() {
    const base = parseFloat(getComputedStyle(slot).getPropertyValue("--base")) || 1;
    return box.offsetWidth * base * (1 + 0.18 * lift);
  }

  /** How deep the fold is when the whole sheet has come over. */
  const whole = () => 102 - edgeFrom(turn) - edgeFrom(turn + 180);

  /** From the box to the center of the turned-over part (its mirror over the fold). */
  function flapOffset() {
    const far = (1 - (2 * (edgeFrom(turn) + peel)) / 100) * width();
    const a = rad(turn + tilt + swing);
    return { x: Math.sin(a) * far, y: -Math.cos(a) * far };
  }

  function draw() {
    const s = box.style;
    s.translate = `${pos.x}px ${pos.y}px`;
    s.setProperty("--peel", peel.toFixed(2));
    s.setProperty("--turn", `${turn.toFixed(2)}deg`);
    s.setProperty("--edge", edgeFrom(turn).toFixed(2));
    s.setProperty("--swing", `${swing.toFixed(2)}deg`);
    s.setProperty("--lift", lift.toFixed(3));
  }

  function settle() {
    cancelAnimationFrame(frame);
    mode = null;
    pos = { ...spot };
    vel = { x: 0, y: 0 };
    peel = FLAT;
    swing = lift = 0;
    draw();
    for (const v of ["--peel", "--swing", "--lift"]) box.style.removeProperty(v);
    box.dataset.state = box.matches(":hover") ? "stuck" : "";
    slot.dataset.away = spot.x || spot.y ? "yes" : "";
  }

  function tick(now: number) {
    const dt = clamp((now - last) / 1000, 0.001, 0.032);
    last = now;

    if (mode === "tug") {
      const dx = pointer.x + scrollX - start.x;
      const dy = pointer.y + scrollY - start.y;
      const pulled = Math.hypot(dx, dy);
      if (tugged) {
        // The side opposite the pull lifts. If another side was already curled,
        // that one drops first, so the fold never sweeps around the sticker.
        const to = deg(Math.atan2(-dx, dy)) - tilt;
        if (!aligned && (peel < 2 || Math.cos(rad(to - turn)) > 0.9)) {
          aligned = true;
          if (peel < 2) turn = to;
        }
        if (aligned) {
          turn = towardAngle(turn, to, ease(22, dt));
          // The tip stays under the pointer: a fold d deep moves the tip 2d.
          const depth = released ? 100 : (pulled / 2 / width()) * 100;
          peel += (Math.min(Math.max(depth, 10), whole()) - peel) * ease(30, dt);
        } else {
          peel += (FLAT - peel) * ease(55, dt);
        }
      }
      if (aligned && peel > whole() * OFF) {
        mode = "held";
        box.dataset.state = "held";
        slot.dataset.away = "yes";
        const f = flapOffset();
        sheet = { x: pos.x + f.x, y: pos.y + f.y };
      }
    }

    if (mode === "held") {
      if (released && peel > whole() * 0.96) {
        drop();
        return;
      }
      if (!released && pointer.y < 50) scrollBy(0, -8);
      if (!released && pointer.y > innerHeight - 50) scrollBy(0, 8);
      // Finish peeling, then stay turned over. The pointer holds the front edge and
      // the sheet trails behind it, lining itself up with the way it is going.
      peel += (whole() - peel) * ease(16, dt);
      lift += (1 - lift) * ease(14, dt);
      const at = hand();
      const go = Math.hypot(heading.x, heading.y) || 1;
      const half = width() / 2;
      const to = { x: at.x - (heading.x / go) * half, y: at.y - (heading.y / go) * half };
      for (const a of ["x", "y"] as const) {
        vel[a] += ((to[a] - sheet[a]) * 420 - vel[a] * 30) * dt;
        sheet[a] += vel[a] * dt;
      }
      let along = deg(Math.atan2(-heading.x, heading.y)) - tilt;
      if (Math.cos(rad(along - turn)) < 0) along += 180;
      turn = towardAngle(turn, along, ease(9, dt));
      swing += (clamp(vel.x * 0.022, -20, 20) - swing) * ease(12, dt);
      const f = flapOffset();
      pos = { x: sheet.x - f.x, y: sheet.y - f.y };
      slot.dataset.near = Math.hypot(at.x, at.y) < SNAP ? "yes" : "";
    }

    if (mode === "down") {
      // The back edge touches down first, then the fold rolls away from it.
      down.t += dt;
      const a = 1 - (1 - clamp(down.t / 0.14, 0, 1)) ** 3;
      const b = clamp((down.t - 0.1) / 0.36, 0, 1);
      const roll = b * b * (3 - 2 * b);
      pos = { x: down.x + (spot.x - down.x) * a, y: down.y + (spot.y - down.y) * a };
      peel = down.peel + (FLAT - down.peel) * roll;
      swing += -swing * ease(20, dt);
      lift += -lift * ease(9, dt);
      if (b === 1) return settle();
    }

    draw();
    frame = requestAnimationFrame(tick);
  }

  function run(next: Mode) {
    mode = next;
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function onDown(e: PointerEvent) {
    if (e.button !== 0 || mode === "tug" || mode === "held") return;
    e.preventDefault();
    if (mode === "down") settle();
    box.setPointerCapture(e.pointerId);
    pageHeight = document.documentElement.scrollHeight;
    // Carry on from the hover curl instead of jumping.
    peel = parseFloat(getComputedStyle(box).getPropertyValue("--peel")) || FLAT;
    box.style.zIndex = String(++topLayer);
    pointer = { x: e.clientX, y: e.clientY };
    start = { x: e.clientX + scrollX, y: e.clientY + scrollY };
    heading = { x: 0, y: 0 };
    tugged = aligned = released = false;
    box.dataset.state = "tug";
    draw();
    run("tug");
  }

  function onMove(e: PointerEvent) {
    if (released || (mode !== "tug" && mode !== "held")) return;
    // Recent movement counts most, so a last-moment change of direction shows.
    heading.x = heading.x * 0.8 + e.clientX - pointer.x;
    heading.y = heading.y * 0.8 + e.clientY - pointer.y;
    pointer = { x: e.clientX, y: e.clientY };
    if (Math.hypot(e.clientX + scrollX - start.x, e.clientY + scrollY - start.y) > 4) tugged = true;
    if (calm.matches && tugged) {
      // Reduced motion: no peel or swing, it just goes where the pointer goes.
      cancelAnimationFrame(frame);
      mode = "held";
      box.dataset.state = "held";
      slot.dataset.away = "yes";
      peel = FLAT;
      pos = hand();
      draw();
    }
  }

  function onUp() {
    if (released || (mode !== "tug" && mode !== "held")) return;
    if (!tugged) return settle();
    const pulled = Math.hypot(pointer.x + scrollX - start.x, pointer.y + scrollY - start.y);
    const offTheTug = (pulled / 2 / width()) * 100 > whole() * OFF + 1;
    if (!calm.matches && (mode === "held" || offTheTug)) released = true;
    else drop();
  }

  function drop() {
    const wasHeld = mode === "held";
    if (wasHeld) {
      const at = hand();
      spot = Math.hypot(at.x, at.y) < SNAP ? { x: 0, y: 0 } : at;
    }
    slot.dataset.near = "";
    if (calm.matches) return settle();
    box.dataset.state = "down";
    if (wasHeld) {
      // Turned over, the sheet looks the same folded from either end. Take the end
      // that makes it unroll the way the pointer was going.
      const page = rad(turn + tilt);
      if (Math.sin(page) * heading.x - Math.cos(page) * heading.y < 0) turn += 180;
      peel = whole();
      const f = flapOffset();
      pos = { x: sheet.x - f.x, y: sheet.y - f.y };
    }
    // Let go mid-tug and it only has to roll back.
    down = { t: wasHeld ? 0 : 0.1, peel, ...pos };
    run("down");
  }

  // A plain click goes through to a link underneath, so a sticker never blocks one.
  function onClick(e: MouseEvent) {
    if (tugged) return;
    const under = document.elementsFromPoint(e.clientX, e.clientY);
    under.map((el) => el.closest("a")).find(Boolean)?.click();
  }

  // Curl the side the pointer comes in over.
  function onEnter(e: PointerEvent) {
    if (mode || parseFloat(getComputedStyle(box).getPropertyValue("--peel")) > 2) return;
    const h = home();
    const dx = e.clientX + scrollX - h.x - spot.x;
    const dy = e.clientY + scrollY - h.y - spot.y;
    turn = deg(Math.atan2(dx, -dy)) - tilt;
    box.style.setProperty("--turn", `${turn.toFixed(2)}deg`);
    box.style.setProperty("--edge", edgeFrom(turn).toFixed(2));
  }

  function onLeave() {
    if (!mode) box.dataset.state = "";
  }

  // If the window changes size, a moved sticker must not end up off the page.
  function onResize() {
    if (mode || !(spot.x || spot.y)) return;
    pageHeight = document.documentElement.scrollHeight;
    spot = onPage(spot);
    pos = { ...spot };
    box.style.translate = `${pos.x}px ${pos.y}px`;
  }

  box.addEventListener("pointerdown", onDown);
  box.addEventListener("pointermove", onMove);
  box.addEventListener("lostpointercapture", onUp);
  box.addEventListener("pointerenter", onEnter);
  box.addEventListener("pointerleave", onLeave);
  box.addEventListener("click", onClick);
  addEventListener("resize", onResize);
  return () => {
    cancelAnimationFrame(frame);
    box.removeEventListener("pointerdown", onDown);
    box.removeEventListener("pointermove", onMove);
    box.removeEventListener("lostpointercapture", onUp);
    box.removeEventListener("pointerenter", onEnter);
    box.removeEventListener("pointerleave", onLeave);
    box.removeEventListener("click", onClick);
    removeEventListener("resize", onResize);
  };
}

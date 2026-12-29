// Plain home page. The old immersive version is kept in src/components/ImmersiveHome.tsx.
// Experience, education and awards come from Josh's LinkedIn
// (experience re-read from the live profile 2026-11-16), in his own wording.
import { currentCity } from "@/lib/city";
import Browser from "@/components/Browser";
import Sticker from "@/components/Sticker";
import { MEET_URL } from "./meet/booking";

// Also refreshed the moment the phone reports a new city (see api/city).
export const revalidate = 3600;

export default async function Home() {
  const city = await currentCity();
  return (
    <>
      <main>
        <h1>Josh Gabbay</h1>

        <p>Currently in {city}</p>

        <h2>Contact</h2>
        <ul>
          <li>
            <a href={MEET_URL}>Book a meeting</a>
          </li>
          <li>
            <a href="mailto:joshgabbay@ucsb.edu">joshgabbay@ucsb.edu</a>
          </li>
          <li>
            <a href="https://linkedin.com/in/joshgabbay">LinkedIn</a>
          </li>
        </ul>

        <h2>Projects</h2>
        <ul>
          <li>
            <a href="https://concept-first.vercel.app">Concept First</a> (Dec 2026)
          </li>
          <li>
            <a href="https://nasa-suits.vercel.app">NASA SUITS</a> (Dec 2026)
            <Sticker name="rocket" at="end" tilt={-6} />
          </li>
          <li>
            <a href="https://payrun-kit.vercel.app">PayRun Kit</a> (Nov 2026)
          </li>
          <li>
            <a href="https://course-manager-delta.vercel.app">Course Manager</a>{" "}
            (Oct 2026)
          </li>
          <li>
            <a href="https://deal-clerk-demo.vercel.app">Deal Clerk</a> (Aug 2026)
          </li>
          <li>
            <a href="https://ortegaeats.com">OrtegaEats</a> (Apr 2026)
          </li>
          <li>
            <Sticker name="sublease-iv" at="start" size={42} tilt={-8} />
            <a href="https://subleaseiv.com">Sublease IV</a> (Mar 2026)
          </li>
        </ul>

        <h2>Experience</h2>
        <ul>
          <li>
            Co-Founder, <a href="https://lexir.ai/">Lexir</a> (Aug 2026 to
            present)
          </li>
          <li>
            Accounting Intern,{" "}
            <a href="https://www.boring-stuff.com/">Boring Stuff</a> (Jul 2026
            to present)
            <Sticker name="boring-stuff" at="end" size={44} tilt={10} />
          </li>
          <li>
            <Sticker name="good-story" at="start" size={42} tilt={-5} />
            Intern, <a href="https://www.itsgoodstory.com/">Good Story Studios</a>{" "}
            (Jul 2026 to present)
          </li>
          <li>
            Founder, <a href="https://calabasasguards.com">Calabasas Guards</a>{" "}
            (Jun 2025 to Sep 2026)
            <Sticker name="lifeguard" at="end" size={36} tilt={-10} />
          </li>
          <li>
            Intern, <a href="https://www.majorproperties.com/">Major Properties</a>{" "}
            (Jun 2026 to Jul 2026)
          </li>
          <li>
            Lifeguard, <a href="https://www.cityofcalabasas.com/">City of Calabasas</a>{" "}
            (May 2024 to Sep 2025)
          </li>
          <li>
            Sales Representative,{" "}
            <a href="https://www.abercrombie.com/">Abercrombie &amp; Fitch</a>{" "}
            (Mar 2024 to May 2025)
            <Sticker name="abercrombie" at="end" size={40} tilt={9} />
          </li>
          <li>
            Research Assistant, <a href="https://thrivehealthiv.com/">Thrive Health</a>{" "}
            (Jul 2023 to Jan 2025)
          </li>
        </ul>

        <h2>Education</h2>
        <ul>
          <li>
            <Sticker name="ucsb" at="start" size={46} tilt={-8} />
            UC Santa Barbara, BA in Economics and Accounting (Sep 2025 to Jun
            2029)
          </li>
          <li>
            Calabasas High School (Aug 2022 to Jun 2025)
            <Sticker name="coyote" at="end" size={54} tilt={-5} />
          </li>
          <li>Milken Community School (Aug 2021 to Jun 2022)</li>
        </ul>

        <h2>Publications and Presentations</h2>
        <ul>
          <li>
            <a href="https://gauchocast.hosted.panopto.com/Panopto/Pages/Viewer.aspx?id=fc46c003-b2ad-442b-a5bc-b440002fa310">
              The Human Advantage: Why the Best AI Builders Won&rsquo;t Be
              Engineers
            </a>
            , UCSB AI Symposium (May 2026)
          </li>
          <li>
            <a href="https://drive.google.com/file/d/1YUI7OBbuigQidlAqLsOqlCDEYjUCHe9X/view?usp=sharing">
              Life with Tepezza
            </a>{" "}
            (Apr 2025)
          </li>
        </ul>

        <h2>Honors</h2>
        <ul>
          <li>Valedictorian, Calabasas High School (Jun 2025)</li>
          <li>
            CIF Male Student Athlete of the Year (May 2025)
            <Sticker name="swimmer" at="end" size={54} tilt={-6} />
          </li>
          <li>California State Seal of Civic Engagement (May 2025)</li>
          <li>Citizens of the Year Award, City of Calabasas (Nov 2023)</li>
        </ul>
      </main>
      <Browser first={{ url: "https://nasa-suits.vercel.app", title: "NASA SUITS" }} />
    </>
  );
}

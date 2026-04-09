import { WallCalendar } from "@/components/WallCalendar";

export default function Home() {
  return (
    <main className="page-shell">
      <section className="page-intro">
        <p className="eyebrow">Frontend Engineering Challenge</p>
        <h1>Interactive wall calendar, reimagined as a responsive planning surface.</h1>
        <p>
          This concept keeps the visual spirit of a printed wall calendar while
          adding range selection, note-taking, autosave, and palette controls in
          a mobile-friendly Next.js interface.
        </p>
      </section>

      <WallCalendar />
    </main>
  );
}

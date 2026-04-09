# Interactive Wall Calendar

A compact Next.js submission project for the frontend engineering challenge. The interface translates the reference wall calendar into an interactive planning surface with a scenic hero panel, date-range selection, integrated notes, and local-only persistence.

## Highlights

- Wall calendar aesthetic with binding rings, a clipped hero image panel, and a split bottom section for notes plus dates.
- Date-range selection with distinct visual states for start, end, in-range, today, weekends, and single-day selections.
- Two-note workflow:
  - month notes for broad planning
  - range notes attached to the currently selected date span
- Responsive behavior that keeps the physical-calendar feel on desktop and collapses cleanly on mobile.
- Local autosave through `localStorage`, keeping the solution strictly frontend-only.
- Palette switcher for alternate "print" treatments and a subtle page-turn transition when navigating months.

## Stack

- Next.js App Router
- React + JSX
- Plain CSS for layout and styling

## Run Locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Project Structure

- `app/page.jsx`: landing page shell
- `components/WallCalendar.jsx`: calendar logic, interactions, and hero illustration
- `app/globals.css`: full visual treatment and responsive layout

## Design Notes

- The top panel acts as the "photo month" area from the reference, but it is rendered as a theme-aware SVG illustration so the project stays self-contained.
- Notes are split into monthly notes and range-specific notes to demonstrate both broad planning and contextual annotations.
- The visual language aims to feel editorial and tactile instead of app-generic, while still preserving accessibility and touch usability.

## Submission Checklist

- Push the `wall-calendar-app` directory to a public GitHub or GitLab repository.
- Record a short walkthrough showing:
  - selecting a start date and end date
  - typing into month notes and range notes
  - switching palettes
  - responsive behavior in desktop and mobile layouts
- Optionally deploy to Vercel or Netlify. If deploying on Vercel, set the project root to `wall-calendar-app`.

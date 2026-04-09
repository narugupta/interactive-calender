import "./globals.css";

export const metadata = {
  title: "Interactive Wall Calendar",
  description:
    "A Next.js wall calendar experience with date-range selection, integrated notes, and local autosave.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

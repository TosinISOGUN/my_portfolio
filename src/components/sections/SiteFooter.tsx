import { useEffect, useState } from "react";
import { profile } from "@/data/portfolio";

/**
 * The copyright year. The pages are prerendered, so the HTML carries the year they were built in. The first
 * render in the browser must show that same year (otherwise React keeps the old text); once the page has loaded,
 * the visitor's current year replaces it, so the footer turns over on 1 January without a rebuild.
 */
function useYear() {
  const [year, setYear] = useState(__BUILD_YEAR__);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return year;
}

/**
 * The page footer, in the style of samwrks.in: a full-width strip under a hairline with the
 * copyright line set small and light on the right. It sits below both columns on every tab.
 */
export function SiteFooter() {
  const year = useYear();
  return (
    <footer className="border-t border-[#111111]/10 px-8 py-4 sm:py-5 lg:px-10 lg:py-6">
      <p className="text-right text-[clamp(0.95rem,1.6vw,1.25rem)] font-medium leading-none tracking-[-0.04em] text-[#111111]/38">
        <span aria-hidden>©</span>
        <span className="sr-only">Copyright </span>
        {year} {profile.name}
      </p>
    </footer>
  );
}

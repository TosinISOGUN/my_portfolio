import type { ReactNode } from "react";

/** A plain browser window around a picture of a site: three dots and the site's address. */
export function BrowserFrame({
  address,
  children,
  className = "",
}: {
  address: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden bg-white ${className}`}>
      <div
        aria-hidden
        className="flex items-center gap-1.5 border-b border-[#111111]/8 bg-[#f4f4f5] px-3.5 py-2.5 sm:gap-2 sm:px-4"
      >
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#111111]/18" />
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#111111]/18" />
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#111111]/18" />
        <span className="ml-2 min-w-0 truncate rounded-full bg-white px-3 py-0.5 text-[0.74rem] font-medium text-[#111111]/60 sm:ml-3">
          {address}
        </span>
      </div>
      {children}
    </div>
  );
}

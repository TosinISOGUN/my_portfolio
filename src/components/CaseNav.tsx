import { Link } from "@tanstack/react-router";
import { Calendar } from "lucide-react";
import profilePhoto from "@/assets/profile-photo.webp";
import { bookingUrl, profile } from "@/data/portfolio";

const tabLink =
  "inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-2.5 text-[0.8rem] font-medium tracking-[-0.025em] text-white/78 transition-colors hover:text-white sm:px-4 sm:text-[0.9rem]";

/**
 * The bar at the top of a case study: who made it, a way back to either tab on the home page, and
 * the booking link. It stays on screen while the page scrolls. The colour is passed in as a plain
 * value (the case study's own dark colour) so the white text is always on a dark background.
 */
export function CaseNav({ background }: { background: string }) {
  return (
    <nav
      aria-label="Site"
      className="sticky top-0 z-30 border-b border-white/15 text-white"
      style={{ backgroundColor: background, color: "#ffffff" }}
    >
      <div className="mx-auto flex h-[64px] w-full max-w-[1180px] items-center justify-between gap-2 px-3 sm:px-8">
        <Link
          to="/"
          className="flex min-h-[44px] items-center gap-3 rounded-full pr-2 text-[0.95rem] font-medium tracking-[-0.03em] text-white"
          aria-label={`${profile.name}: back to the portfolio`}
        >
          <img
            src={profilePhoto}
            alt={profile.name}
            aria-hidden
            className="h-9 w-9 rounded-full object-cover object-top"
          />
          <span className="hidden sm:inline">{profile.name}</span>
        </Link>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <Link to="/" search={{ view: "websites" }} className={tabLink}>
            <span className="min-[521px]:hidden">Websites</span>
            <span className="max-[520px]:hidden">Websites I've built</span>
          </Link>
          <Link to="/" search={{ view: "case-studies" }} className={tabLink}>
            Case studies
          </Link>
          <a
            href={bookingUrl}
            target="_blank"
            rel="noreferrer"
            className="sam-pill ml-1 bg-white text-[#111111] hover:bg-white sm:ml-2"
          >
            <Calendar className="hidden h-[15px] w-[15px] sm:block" aria-hidden />
            Book a call
          </a>
        </div>
      </div>
    </nav>
  );
}

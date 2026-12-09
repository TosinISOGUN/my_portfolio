import { Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Calendar } from "lucide-react";
import profilePhoto from "@/assets/profile-photo.webp";
import { bookingUrl, profile } from "@/data/portfolio";
import { prepareCaseStudyReturnRestore } from "@/lib/navigation-memory";

const tabLink =
  "inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-2 text-[0.8rem] font-medium tracking-[-0.025em] text-white/78 transition-colors hover:text-white sm:px-4 sm:text-[0.9rem]";

/**
 * The bar at the top of a case study: who made it, a way back to either tab on the home page, and
 * the booking link. It stays on screen while the page scrolls. The colour is passed in as a plain
 * value (the case study's own dark colour) so the white text is always on a dark background.
 */
export function CaseNav({ background }: { background: string }) {
  const router = useRouter();

  // Back to the page before (the home page on the tab and scroll position it was left at); when the
  // case study was opened directly there is nothing before it, so go to the home page.
  const goBack = () => {
    if (window.history.length > 1) {
      prepareCaseStudyReturnRestore();
      window.history.back();
      return;
    }
    void router.navigate({ to: "/" });
  };

  return (
    <nav
      aria-label="Site"
      className="sticky top-0 z-30 border-b border-white/15 text-white"
      style={{ backgroundColor: background, color: "#ffffff" }}
    >
      <div className="mx-auto flex h-[64px] w-full max-w-[1180px] items-center justify-between gap-2 px-3 sm:px-8">
        <div className="flex items-center gap-0.5 sm:gap-2">
          <button
            type="button"
            onClick={goBack}
            aria-label="Back to the previous page"
            className="inline-flex h-11 w-9 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white sm:w-11"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </button>
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-3 max-[359px]:hidden rounded-full pr-2 text-[0.95rem] font-medium tracking-[-0.03em] text-white"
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
        </div>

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
            className="sam-pill ml-1 whitespace-nowrap bg-white text-[#111111] hover:bg-white sm:ml-2"
          >
            <Calendar className="hidden h-[15px] w-[15px] sm:block" aria-hidden />
            Book a call
          </a>
        </div>
      </div>
    </nav>
  );
}

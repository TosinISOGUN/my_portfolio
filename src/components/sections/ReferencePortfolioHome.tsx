import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { LazyMotion, m, useInView, useReducedMotion, type MotionStyle } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Facebook,
  Github,
  Mail,
  MessageCircle,
} from "lucide-react";
// The resume link is hidden for now. To show it again, uncomment this import, add
// ArrowDownToLine to the lucide-react import, and uncomment the Resume link in IdentityPanel.
// import resumePdf from "@/assets/OLUWATOMISIN_ISOGUN_RESUME.pdf";
import { BrowserFrame } from "@/components/BrowserFrame";
import { siteAddress } from "@/lib/site-address";
import { PhoneStage } from "@/components/PhoneStage";
import { ThreadsIcon } from "@/components/ThreadsIcon";
import { SkeletonImage } from "@/components/SkeletonImage";
import { CtaBlock, Faq } from "@/components/sections/BusinessSections";
import { SiteFooter } from "@/components/sections/SiteFooter";
import profilePhoto from "@/assets/profile-photo.webp";
import {
  bookingUrl,
  whatsappUrl,
  certifications,
  featuredProjects,
  websiteCollages,
  websitePictureOverrides,
  getHeroRank,
  getImageSrcSet,
  profile,
  projectCaseStudies,
  // skills, // the "Built with" tech stack in IdentityPanel is commented out; restore this with it
  workHistory,
  type WorkHistoryEntry,
} from "@/data/portfolio";
import { getPendingCaseStudyReturnView, rememberCaseStudyReturn } from "@/lib/navigation-memory";

/**
 * When a project animates in: as soon as any part of it is within 200px of the screen, so on a
 * phone it starts before a long picture has scrolled far into view.
 */
const projectInView = { once: true, amount: "some", margin: "0px 0px 200px 0px" } as const;

type ViewMode = "websites" | "case-studies" | "work-history" | "samples" | "certifications";
type CaseStudy = (typeof projectCaseStudies)[number];
type CaseStudyCardProject = (typeof featuredProjects)[number] & {
  caseStudy: CaseStudy | undefined;
};

// The tabs that are shown. "work-history", "samples" (Work samples) and "certifications" are hidden
// for now: their views, components and data are all still below. To bring a tab back, add its name
// to this list.
const viewOrder: ViewMode[] = ["websites", "case-studies"];
const viewLabels: Record<ViewMode, string> = {
  websites: "Websites I've built",
  "case-studies": "Case studies",
  "work-history": "Work history",
  samples: "Work samples",
  certifications: "Certifications",
};

// Loads the animation code after the first paint (see src/lib/motion-features.ts).
const loadMotionFeatures = () => import("@/lib/motion-features").then((module) => module.default);

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function ReferencePortfolioHome() {
  const [view, setView] = useState<ViewMode>("websites");
  const contentScrollRef = useRef<HTMLElement>(null);
  const switchedByVisitor = useRef(false);
  const [animateIn, setAnimateIn] = useState(true);
  const reduce = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    const pendingView = getPendingCaseStudyReturnView();
    if (isViewMode(pendingView)) {
      setView(pendingView);
      setAnimateIn(false);
    }
  }, []);

  const workSamples = useMemo(
    () =>
      featuredProjects.map((project) => ({
        ...project,
        caseStudy: projectCaseStudies.find((item) => item.slug === project.slug),
      })),
    [],
  );

  const sampleScreens = useMemo(() => {
    const screens = projectCaseStudies.flatMap((project) =>
      project.gallery.map((image, index) => ({
        image,
        title: `${project.title} screenshot ${index + 1} of ${project.gallery.length}`,
        project: project.title,
        slug: project.slug,
        position: index + 1,
        total: project.gallery.length,
        sortKey: `${project.slug}-${index}`,
      })),
    );

    // Hero sections lead (one per project, then the extra hero variants); the rest are shuffled.
    return screens.sort((first, second) => {
      const firstRank = getHeroRank(first.image) ?? Number.POSITIVE_INFINITY;
      const secondRank = getHeroRank(second.image) ?? Number.POSITIVE_INFINITY;
      if (firstRank !== secondRank) return firstRank < secondRank ? -1 : 1;
      return getShuffleRank(first.sortKey) - getShuffleRank(second.sortKey);
    });
  }, []);

  const orderedCertifications = useMemo(
    () =>
      [...certifications].sort(
        (first, second) =>
          getCertificationPriority(first.title) - getCertificationPriority(second.title),
      ),
    [],
  );

  const handleViewChange = (nextView: ViewMode) => {
    if (nextView === view) return;
    switchedByVisitor.current = true;
    setView(nextView);
  };

  // The new tab replaces the old one in a single step (no fade-out and no empty gap, which made
  // the page flicker and the scrollbar jump), then the page glides to the top of it. It only runs
  // for a tab the visitor picked, so a tab restored after returning from a case study keeps its
  // restored scroll position. With reduced motion the glide is an instant jump.
  useIsomorphicLayoutEffect(() => {
    if (!switchedByVisitor.current) return;
    switchedByVisitor.current = false;

    const behavior = reduce ? "instant" : "smooth";
    // The whole page scrolls, so a new tab starts at the top of the page on wide screens and at
    // the top of the tab content on phones, where the profile sits above it.
    if (window.innerWidth < 1024) {
      contentScrollRef.current?.scrollIntoView({ block: "start", behavior });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior });
    }
  }, [view, reduce]);

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <main className="sam-page min-h-screen bg-white text-[#111111]">
        <div className="grid min-h-screen lg:grid-cols-[clamp(280px,24vw,330px)_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
          <IdentityPanel />

          <section
            ref={contentScrollRef}
            id="portfolio-panel"
            role="tabpanel"
            aria-labelledby={`tab-${view}`}
            tabIndex={0}
            data-case-study-scroll-root="home-work"
            data-case-study-return-view={view}
            className="min-w-0 border-[#111111]/10 lg:border-l"
          >
            <div className="sticky top-0 z-20 border-b border-[#111111]/10 bg-white px-3 py-2.5 sm:px-8 sm:py-3 lg:px-5">
              <ViewSwitcher value={view} onChange={handleViewChange} />
            </div>

            <div className="px-3 py-4 sm:px-8 sm:py-5 lg:px-5">
              <h2 className="sr-only">{viewLabels[view]}</h2>
              <>
                {view === "samples" ? (
                  <m.div key="samples" className="grid gap-7" initial={false}>
                    {sampleScreens.map((sample) => (
                      <WorkSampleCard key={`${sample.title}-${sample.image}`} sample={sample} />
                    ))}
                  </m.div>
                ) : view === "websites" ? (
                  <m.div key="websites" className="grid gap-8" initial={false}>
                    {workSamples.map((project, index) => (
                      <Fragment key={project.slug}>
                        {index > 0 ? <hr className="my-2 h-px border-0 bg-[#111111]/10" /> : null}
                        <div className="grid gap-8">
                          <WebsiteFrame project={project} animateIn={animateIn} index={index} />
                          {websiteCollages[project.slug] ? (
                            <WebsiteFrame
                              project={project}
                              animateIn={animateIn}
                              index={index}
                              picture={websiteCollages[project.slug]}
                            />
                          ) : null}
                          <WebsitePhones project={project} animateIn={animateIn} index={index} />
                        </div>
                      </Fragment>
                    ))}
                    <CtaBlock />
                    <Faq />
                  </m.div>
                ) : view === "case-studies" ? (
                  <m.div key="case-studies" className="grid gap-5 xl:grid-cols-2" initial={false}>
                    {workSamples.map((project, index) => (
                      <CaseStudyCover
                        key={project.slug}
                        project={project}
                        animateIn={animateIn}
                        index={index}
                        // The first leads; a last one that would sit alone fills its row too.
                        wide={
                          index === 0 ||
                          (index === workSamples.length - 1 && (workSamples.length - 1) % 2 === 1)
                        }
                      />
                    ))}
                  </m.div>
                ) : view === "work-history" ? (
                  <m.div key="work-history" className="grid gap-0" initial={false}>
                    {workHistory.map((entry, index) => (
                      <WorkHistoryCard
                        key={`${entry.company}-${entry.role}`}
                        entry={entry}
                        index={index}
                        total={workHistory.length}
                      />
                    ))}
                  </m.div>
                ) : (
                  <m.div
                    key="certifications"
                    className="grid gap-8 overflow-x-clip py-2"
                    initial={false}
                  >
                    <p className="max-w-2xl text-[1.05rem] font-medium leading-7 tracking-[-0.035em] text-[#111111]/58">
                      I run projects on a clear process.
                    </p>
                    {orderedCertifications.map((certificate, index) => (
                      <CertificateCard
                        key={certificate.image}
                        certificate={certificate}
                        index={index}
                      />
                    ))}
                  </m.div>
                )}
              </>
            </div>
          </section>
        </div>
        <SiteFooter />
      </main>
    </LazyMotion>
  );
}

function IdentityPanel() {
  // The panel is in the page from the first paint. Its short fade-in is plain CSS (sam-panel-in), so
  // it never waits for the animation code, which loads later and left the panel invisible until then.
  return (
    <aside className="sam-identity-panel flex min-h-0 flex-col gap-12 px-8 py-8 sm:px-10 sm:py-10 lg:sticky lg:top-0 lg:h-screen lg:min-h-0 lg:self-start lg:justify-between lg:gap-0 lg:overflow-hidden lg:px-8 lg:py-2 xl:px-8 xl:py-5">
      <div>
        <div className="sam-status-wrap flex justify-end">
          <StatusBadge />
        </div>

        <div className="sam-profile-block mt-7 sm:mt-10 lg:mt-2 xl:mt-5">
          <figure className="h-[106px] w-[106px] overflow-hidden rounded-full bg-[#ededed] lg:h-[76px] lg:w-[76px] xl:h-[92px] xl:w-[92px]">
            <img
              src={profilePhoto}
              alt="Oluwatomisin Isogun"
              className="h-full w-full object-cover object-top"
            />
          </figure>

          <div className="sam-name mt-5 text-[1.25rem] font-medium leading-none tracking-[-0.045em] text-[#050505] lg:mt-2 lg:text-[1.05rem] xl:mt-3 xl:text-[1.125rem]">
            {profile.name}
          </div>

          <h1 className="sam-headline mt-7 max-w-[455px] text-[clamp(1.5rem,7vw,1.9rem)] font-medium leading-[1.2] tracking-[-0.05em] text-[#050505] lg:mt-4 lg:max-w-[360px] lg:text-[1.3rem] xl:mt-5 xl:max-w-[390px] xl:text-[1.625rem]">
            <span className="text-[#111111]/48">I build fast, good-looking websites </span>
            that turn visitors into customers.
          </h1>

          <p className="mt-5 max-w-[445px] text-[0.98rem] font-normal leading-[1.4] tracking-[-0.03em] text-[#111111]/62 lg:mt-3 lg:max-w-[350px] lg:text-[0.8rem] lg:leading-[1.35] xl:mt-4 xl:max-w-[390px] xl:text-[0.88rem]">
            Mobile-friendly websites with online booking, ordering, and contact forms, built to help
            your business get found and get contacted. Fixed price, no surprises.
          </p>

          <div className="sam-action-row mt-9 flex flex-wrap gap-3 lg:mt-4 lg:gap-2 xl:mt-5">
            <a
              href={bookingUrl}
              target="_blank"
              rel="noreferrer"
              className="sam-pill sam-tilt-button bg-[#1a1a1a] text-white hover:bg-black"
            >
              <Calendar className="h-[15px] w-[15px]" aria-hidden />
              Book a free call
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="sam-pill sam-tilt-button bg-[#ededed] text-[#1a1a1a] hover:bg-white"
            >
              <MessageCircle className="h-[15px] w-[15px]" aria-hidden />
              Chat on WhatsApp
            </a>
          </div>

          {/* Resume link, hidden for now (see the note by the imports above):
          <a
            href={resumePdf}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 py-2 text-[0.84rem] font-normal tracking-[-0.02em] text-[#111111]/50 underline-offset-4 transition-colors hover:text-[#111111] hover:underline lg:-mt-0.5 lg:py-1.5 lg:text-[0.76rem]"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden />
            Resume
          </a>
          */}

          <TrustLine />

          {/* The "Built with" tech stack is hidden for now. To show it again, uncomment this block
          and the skills import above.
          <div className="sam-stack-block mt-5 max-w-[390px] lg:mt-3 xl:mt-4">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#111111]/32">
              Built with
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {skills.slice(0, 8).map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#f3f3f3] px-2.5 py-1 text-[0.7rem] font-medium tracking-[-0.02em] text-[#111111]/45 lg:px-2 lg:py-0.5 lg:text-[0.66rem] xl:text-[0.7rem]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
          */}
        </div>
      </div>

      <div className="sam-contact-footer mt-10 pb-1 lg:mt-3 xl:mt-5">
        <p className="text-[1.15rem] font-medium leading-tight tracking-[-0.045em] lg:text-[0.92rem] xl:text-[1rem]">
          Need a website that brings in more customers? Let's talk.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 lg:mt-2 lg:gap-2 xl:mt-3">
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="sam-social-pill"
            aria-label="GitHub"
          >
            <Github className="h-4 w-4 text-[#181717]" aria-hidden />
          </a>
          <a
            href={profile.facebook}
            target="_blank"
            rel="noreferrer"
            className="sam-social-pill"
            aria-label="Facebook"
          >
            <Facebook className="h-4 w-4 text-[#1877F2]" aria-hidden />
          </a>
          <a
            href={profile.threads}
            target="_blank"
            rel="noreferrer"
            className="sam-social-pill"
            aria-label="Threads"
          >
            <ThreadsIcon className="h-4 w-4 text-black" />
          </a>
          {/* The LinkedIn link is hidden for now. To show it again, uncomment this link.
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="sam-social-pill">
            LinkedIn
          </a>
          */}
          <a href={profile.upwork} target="_blank" rel="noreferrer" className="sam-social-pill">
            Upwork
          </a>
          <a href={`mailto:${profile.email}`} className="sam-social-pill" aria-label="Email">
            <Mail className="h-4 w-4 text-[#EA4335]" aria-hidden />
          </a>
        </div>
      </div>
    </aside>
  );
}

function TrustLine() {
  return (
    <div className="sam-dev-note mt-4 max-w-[420px] sm:max-w-[460px] lg:mt-3 lg:max-w-[335px] xl:mt-4 xl:max-w-[355px]">
      <p className="text-[0.86rem] font-medium leading-[1.35] tracking-[-0.02em] text-[#111111]/55 lg:text-[0.76rem] xl:text-[0.82rem]">
        Fixed price. Fast delivery. You own your site.
      </p>
    </div>
  );
}

function StatusBadge() {
  return (
    <div className="sam-status-badge sam-handwritten inline-flex w-fit items-center gap-2 text-[0.95rem] text-[#111111]/68 lg:text-[0.85rem]">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-35" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
      </span>
      Available for projects
    </div>
  );
}

function ViewSwitcher({
  value,
  onChange,
}: {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Portfolio sections"
      className="relative grid h-[28px] w-fit min-w-[300px] max-w-full items-center overflow-hidden rounded-full bg-[#ededed] p-0 sm:h-[30px] max-[520px]:min-w-0 max-[520px]:w-full"
      style={{ gridTemplateColumns: `repeat(${viewOrder.length}, minmax(0, 1fr))` }}
    >
      {/* The dark pill slides to the chosen tab; the tabs are equal-width, so it moves in whole steps. */}
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 rounded-full bg-[#1a1a1a] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          width: `${100 / viewOrder.length}%`,
          transform: `translateX(${viewOrder.indexOf(value) * 100}%)`,
        }}
      />
      {viewOrder.map((item) => {
        const active = value === item;

        return (
          <button
            key={item}
            id={`tab-${item}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls="portfolio-panel"
            onClick={() => onChange(item)}
            className={`relative z-10 h-full cursor-pointer whitespace-nowrap rounded-full px-2 text-[0.68rem] font-medium max-[359px]:px-1 max-[359px]:text-[0.62rem] tracking-[-0.035em] sm:px-4 sm:text-[0.74rem] transition-colors duration-300 ${
              active ? "text-white" : "text-[#111111]/50 hover:text-[#111111]/80"
            }`}
          >
            {item === "websites" ? (
              <>
                <span className="min-[521px]:hidden">Websites</span>
                <span className="max-[520px]:hidden">{viewLabels[item]}</span>
              </>
            ) : (
              viewLabels[item]
            )}
          </button>
        );
      })}
    </div>
  );
}

function CertificateCard({
  certificate,
  index,
}: {
  certificate: (typeof certifications)[number];
  index: number;
}) {
  const reduce = useReducedMotion();
  const fromLeft = index % 2 === 0;

  return (
    <m.article
      className="group overflow-hidden rounded-[26px] bg-[#ededed]"
      initial={
        reduce
          ? false
          : { opacity: 0, x: fromLeft ? -44 : 44, y: 34, rotate: fromLeft ? -3.5 : 3.5 }
      }
      whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
      whileHover={reduce ? {} : { y: -6, scale: 1.012 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ type: "spring", stiffness: 90, damping: 14 }}
    >
      <SkeletonImage src={certificate.image} alt={certificate.title} className="bg-white" />
      <m.div
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pb-4 pt-4 sm:px-5"
        initial={reduce ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.5, delay: 0.35, ease: "easeOut" }}
      >
        <p className="min-w-0 text-[0.92rem] font-semibold tracking-[-0.035em]">
          {certificate.issuer}
          <span className="font-medium text-[#111111]/50"> · {certificate.signal}</span>
        </p>
        <span className="rounded-full bg-white px-3 py-1 text-[0.74rem] font-semibold tracking-[-0.02em] text-[#111111]/55">
          {certificate.theme}
        </span>
      </m.div>
    </m.article>
  );
}

function WorkSampleCard({
  sample,
}: {
  sample: {
    image: string;
    title: string;
    project: string;
    slug: string;
    position: number;
    total: number;
  };
}) {
  const reduce = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  // Visibility is tracked on an unclipped wrapper. Observing an element that is itself clipped
  // away (clip-path) never reports it as visible, so the reveal would never start.
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: "some" });
  const show = reduce || seen;

  return (
    <div ref={ref}>
      <m.article
        className="relative rounded-[24px] bg-[#ededed]"
        initial={false}
        animate={
          show
            ? { clipPath: "inset(0 0 0% 0 round 24px)", y: 0 }
            : { clipPath: "inset(0 0 100% 0 round 24px)", y: 36 }
        }
        transition={{ duration: reduce ? 0 : 0.95, ease }}
      >
        <div className="relative overflow-hidden rounded-[24px] bg-white">
          <m.div
            initial={false}
            animate={
              show ? { scale: 1, filter: "grayscale(0)" } : { scale: 1.14, filter: "grayscale(1)" }
            }
            transition={{ duration: reduce ? 0 : 1.2, ease }}
          >
            <SkeletonImage src={sample.image} alt={sample.title} />
          </m.div>
          <m.div
            className="absolute left-3 top-3"
            initial={false}
            animate={show ? { x: 0, opacity: 1 } : { x: -24, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.6, ease, delay: reduce ? 0 : 0.55 }}
          >
            <Link
              to="/projects/$slug"
              params={{ slug: sample.slug }}
              onClick={rememberCaseStudyReturn}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1a1a1a]/88 px-3 py-1.5 text-[0.74rem] font-semibold tracking-[-0.02em] text-white backdrop-blur-sm transition-colors hover:bg-black"
              aria-label={`${sample.project}, screenshot ${sample.position} of ${sample.total}. Open case study`}
            >
              {sample.project}
              <span className="font-mono text-[0.66rem] text-white/55">
                {sample.position}/{sample.total}
              </span>
            </Link>
          </m.div>
        </div>
      </m.article>
    </div>
  );
}

function WorkHistoryCard({
  entry,
  index,
  total,
}: {
  entry: WorkHistoryEntry;
  index: number;
  total: number;
}) {
  const reduce = useReducedMotion();
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const isCurrent = /present/i.test(entry.period);
  const lineSpan = isFirst ? "top-7 bottom-0" : isLast ? "top-0 h-7" : "top-0 bottom-0";

  const chip =
    "rounded-full bg-white px-3 py-1 text-[0.78rem] font-semibold tracking-[-0.02em] text-[#111111]/55";

  return (
    <article className="grid grid-cols-[28px_minmax(0,1fr)] md:grid-cols-[150px_28px_minmax(0,1fr)]">
      <div className="hidden pr-4 pt-[1.6rem] text-right md:block">
        <p className="text-[0.95rem] font-semibold leading-tight tracking-[-0.03em] text-[#111111]/65">
          {entry.period}
        </p>
        {isCurrent ? (
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#1a1a1a] px-2.5 py-1 text-[0.7rem] font-semibold tracking-[-0.01em] text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00f06a]" aria-hidden />
            Now
          </span>
        ) : null}
      </div>

      <div className="relative" aria-hidden>
        {!(isFirst && isLast) ? (
          <span className={`absolute left-1/2 w-px -translate-x-1/2 bg-[#111111]/12 ${lineSpan}`}>
            <m.span
              className="block h-full w-full origin-top bg-[#111111]"
              initial={reduce ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ margin: "0px 0px -35% 0px" }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />
          </span>
        ) : null}
        {isCurrent ? (
          <>
            {reduce ? null : (
              <span
                className="absolute left-1/2 top-7 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00f06a]"
                style={{ animation: "sam-status-breathe 1.6s ease-in-out infinite" }}
              />
            )}
            <m.span
              className="absolute left-1/2 top-7 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00d45a] shadow-[0_0_14px_rgb(0_240_106/0.7)]"
              initial={reduce ? false : { scale: 0.4 }}
              whileInView={{ scale: 1 }}
              viewport={{ margin: "0px 0px -35% 0px" }}
              transition={{ type: "spring", stiffness: 380, damping: 16 }}
            />
          </>
        ) : (
          <m.span
            className="absolute left-1/2 top-7 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#111111]"
            initial={reduce ? false : { scale: 0.6, backgroundColor: "#ffffff" }}
            whileInView={{ scale: 1, backgroundColor: "#111111" }}
            viewport={{ margin: "0px 0px -35% 0px" }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
          />
        )}
      </div>

      <m.div
        className="pb-8 md:pb-10"
        initial={reduce ? false : { y: 44, scale: 0.97 }}
        whileInView={{ y: 0, scale: 1 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ type: "spring", stiffness: 110, damping: 20 }}
      >
        <div className="overflow-hidden rounded-[26px] bg-[#ededed] p-5 text-[#111111] sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`${chip} md:hidden`}>{entry.period}</span>
            <span className={chip}>{entry.location}</span>
          </div>

          <h3 className="mt-5 max-w-4xl text-[clamp(1.9rem,5vw,3.4rem)] font-semibold leading-[0.95] tracking-[-0.08em]">
            {entry.role}
          </h3>
          <h4 className="mt-3 text-[clamp(1.05rem,2.2vw,1.35rem)] font-semibold tracking-[-0.045em] text-[#111111]/55">
            {entry.company}
          </h4>

          <p className="mt-5 max-w-3xl text-[1rem] font-medium leading-7 tracking-[-0.035em] text-[#111111]/60 sm:text-[1.05rem]">
            {entry.summary}
          </p>

          {entry.points.length ? (
            <ol className="mt-6 max-w-3xl divide-y divide-[#111111]/10 overflow-hidden rounded-[20px] bg-white px-4">
              {entry.points.map((point, pointIndex) => (
                <m.li
                  key={point}
                  className="flex gap-4 py-3.5"
                  initial={reduce ? false : { x: -18 }}
                  whileInView={{ x: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    type: "spring",
                    stiffness: 140,
                    damping: 20,
                    delay: pointIndex * 0.07,
                  }}
                >
                  <span
                    className="pt-0.5 font-mono text-[0.72rem] font-semibold text-[#111111]/35"
                    aria-hidden
                  >
                    {String(pointIndex + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[0.95rem] font-medium leading-6 tracking-[-0.03em] text-[#111111]/72">
                    {point}
                  </span>
                </m.li>
              ))}
            </ol>
          ) : null}

          {entry.products?.length ? (
            <div className="mt-6">
              <p className="text-[0.84rem] font-semibold tracking-[-0.03em] text-[#111111]/45">
                Shipped products
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {entry.products.map((product) => (
                  <a
                    key={product.name}
                    href={product.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group grid gap-1.5 rounded-[20px] bg-[#1a1a1a] p-4 text-white transition-transform hover:-translate-y-0.5"
                  >
                    <span className="flex items-center justify-between gap-4 text-[1.02rem] font-semibold tracking-[-0.04em]">
                      {product.name}
                      <ArrowUpRight
                        className="h-4 w-4 text-white/55 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                    <span className="text-[0.88rem] font-medium leading-5 tracking-[-0.03em] text-white/55">
                      {product.description}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-6 border-t border-[#111111]/10 pt-4">
            <p className="text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-[#111111]/38">
              Tools used
            </p>
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={`${entry.company} tools`}>
              {entry.stack.map((item) => (
                <li
                  key={item}
                  className="rounded-full bg-white px-2.5 py-1 text-[0.74rem] font-medium tracking-[-0.01em] text-[#111111]/55"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </m.div>
    </article>
  );
}

/**
 * One project in the "Websites I've built" tab, shown the way samwrks.in shows its work: a large
 * picture of the site in a rounded frame and nothing else. The picture is the link to the case
 * study, named for keyboard and screen readers with the project title (and "concept project").
 */
function WebsiteFrame({
  project,
  animateIn,
  index = 0,
  picture,
}: {
  project: CaseStudyCardProject;
  animateIn: boolean;
  index?: number;
  /** A different picture for this project (the collage). It repeats the main link, so it is hidden from keyboards and screen readers. */
  picture?: string | undefined;
}) {
  const reduce = useReducedMotion() || !animateIn;
  const overview = picture !== undefined;
  const cover = picture ?? websitePictureOverrides[project.slug] ?? project.caseStudy?.cover;
  if (!cover) return null;

  const concept = project.labels.includes("Concept project");
  // The first picture is the largest thing above the fold, so it is visible in the page as it is
  // sent instead of waiting for the scripts to fade it in.
  const leadPicture = index === 0 && !overview;

  return (
    <m.article
      initial={reduce || leadPicture ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={projectInView}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: index < 3 ? index * 0.09 : 0 }}
    >
      <Link
        to="/projects/$slug"
        params={{ slug: project.slug }}
        onClick={rememberCaseStudyReturn}
        {...(overview
          ? { "aria-hidden": true, tabIndex: -1 }
          : {
              "aria-label": `${project.title}${concept ? ", concept project" : ""}: read the case study`,
            })}
        className="group block overflow-hidden rounded-[12px] bg-[#ededed]"
      >
        <div className="transition-transform duration-700 group-hover:scale-[1.012] motion-reduce:transition-none">
          <SkeletonImage
            src={cover}
            priority={leadPicture}
            alt={`${project.title}${concept ? " (concept project)" : ""} ${overview ? "whole home page, in columns" : "website preview"}`}
          />
        </div>
      </Link>
    </m.article>
  );
}

/**
 * The mobile view of a project, in phone frames, for the projects that have phone screenshots.
 * Like the desktop picture it opens the case study, and it is hidden from keyboard and screen
 * readers, who already have the desktop picture's link.
 */
function WebsitePhones({
  project,
  animateIn,
  index = 0,
}: {
  project: CaseStudyCardProject;
  animateIn: boolean;
  index?: number;
}) {
  const reduce = useReducedMotion() || !animateIn;
  const phones = project.caseStudy?.mobile ?? [];
  if (!phones.length) return null;

  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={projectInView}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: index < 3 ? index * 0.09 : 0 }}
    >
      <Link
        to="/projects/$slug"
        params={{ slug: project.slug }}
        onClick={rememberCaseStudyReturn}
        aria-hidden
        tabIndex={-1}
        className="block"
      >
        <PhoneStage screens={phones} title={project.title} />
      </Link>
    </m.div>
  );
}

/**
 * One project in the "Case studies" tab: a panel in the project's own colour (darkened a little, as
 * at the top of its case study) with the name, a one-line summary and the top of the site in a
 * browser window rising from the bottom edge. The whole panel is one link. The lead project runs the
 * full width; the rest sit two to a row on wide screens, so the list can be scanned.
 */
function CaseStudyCover({
  project,
  animateIn,
  index = 0,
  wide,
}: {
  project: CaseStudyCardProject;
  animateIn: boolean;
  index?: number;
  wide: boolean;
}) {
  const reduce = useReducedMotion() || !animateIn;
  const study = project.caseStudy;
  if (!study?.cover) return null;

  const concept = project.labels.includes("Concept project");
  const building = project.labels.includes("In development");
  const status = concept ? "Concept project" : building ? "In development" : null;
  const tint = { "--accent": project.accent } as MotionStyle;
  const srcSet = getImageSrcSet(study.cover);

  return (
    <m.article
      style={tint}
      className={wide ? "min-w-0 xl:col-span-2" : "min-w-0"}
      initial={reduce || index === 0 ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={projectInView}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: index < 3 ? index * 0.09 : 0 }}
    >
      <Link
        to="/projects/$slug"
        params={{ slug: project.slug }}
        onClick={rememberCaseStudyReturn}
        className="group flex h-full flex-col overflow-hidden rounded-[18px] bg-[color-mix(in_oklab,var(--accent)_88%,black)] text-white"
      >
        <div
          className={`flex flex-1 flex-col p-6 sm:p-9 ${wide ? "items-center text-center" : "items-start"}`}
        >
          <div className={`flex flex-wrap items-center gap-3 ${wide ? "justify-center" : ""}`}>
            <p className="text-[0.95rem] font-semibold tracking-[-0.025em] text-white/85">
              {study.eyebrow}
            </p>
            {status ? (
              <span className="rounded-full bg-white px-3 py-1 text-[0.72rem] font-semibold text-[#111111]">
                {status}
              </span>
            ) : null}
          </div>
          <h3
            className={`mt-4 font-semibold leading-[0.92] tracking-[-0.07em] [overflow-wrap:anywhere] ${
              wide ? "text-[clamp(2.4rem,6.4vw,5.6rem)]" : "text-[clamp(2.1rem,4vw,3.2rem)]"
            }`}
          >
            {project.title}
          </h3>
          <p
            className={`mt-4 max-w-xl font-medium leading-[1.45] tracking-[-0.03em] text-white/85 ${
              wide ? "text-[clamp(1.05rem,1.8vw,1.35rem)]" : "text-[1.02rem]"
            }`}
          >
            {study.summary}
          </p>
          <div className="mt-auto pt-6">
            <span className="sam-pill bg-white text-[#111111]">
              Read full case study
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden
              />
            </span>
          </div>
        </div>

        {/* The lead picture is held narrower, so on a desktop screen the whole panel is seen at once. */}
        <div className={wide ? "mx-auto w-full max-w-[900px] px-6 sm:px-14" : "px-6 sm:px-9"}>
          <BrowserFrame
            address={siteAddress(study.liveUrl)}
            // The window sits a little below the panel's edge, so lifting it never shows a gap.
            className="-mb-2 rounded-t-[12px] shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6)] transition-transform duration-700 ease-out group-hover:-translate-y-2 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
          >
            <img
              src={study.cover}
              {...(srcSet
                ? {
                    srcSet,
                    sizes: wide
                      ? "(min-width: 1280px) 70vw, 100vw"
                      : "(min-width: 1280px) 34vw, 100vw",
                  }
                : {})}
              alt={`${project.title} website, top of the home page`}
              className={`block w-full object-cover object-top ${"aspect-[16/10]"}`}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
          </BrowserFrame>
        </div>
      </Link>
    </m.article>
  );
}

function getShuffleRank(value: string) {
  return (
    Array.from(value).reduce((rank, char, index) => rank + char.charCodeAt(0) * (index + 17), 0) %
    997
  );
}

function getCertificationPriority(title: string) {
  const lowerTitle = title.toLowerCase();

  if (lowerTitle.includes("scrum")) return 0;
  if (lowerTitle.includes("six sigma")) return 1;
  if (lowerTitle.includes("aspire")) return 2;
  if (lowerTitle.includes("project management")) return 3;

  return 10;
}

function isViewMode(value: unknown): value is ViewMode {
  return viewOrder.some((item) => item === value);
}

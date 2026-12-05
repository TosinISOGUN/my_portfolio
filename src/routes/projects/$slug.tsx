import { useEffect, useLayoutEffect, type CSSProperties } from "react";
import { Link, createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { BrowserFrame } from "@/components/BrowserFrame";
import { siteAddress } from "@/lib/site-address";
import { CaseStudyScreens } from "@/components/CaseStudyScreens";
import { PhoneStage } from "@/components/PhoneStage";
import { CtaBlock } from "@/components/sections/BusinessSections";
import { SiteFooter } from "@/components/sections/SiteFooter";
import {
  featuredProjects,
  getImageSize,
  getImageSrcSet,
  projectCaseStudies,
} from "@/data/portfolio";
import { absoluteUrl } from "@/lib/seo";
import { prepareCaseStudyReturnRestore } from "@/lib/navigation-memory";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type CaseStudy = (typeof projectCaseStudies)[number];

/** A share picture that is roughly landscape, so link previews do not crop a tall capture. */
const getShareImage = (study: CaseStudy) =>
  study.gallery.find((image) => {
    const size = getImageSize(image);
    return size ? size.width / size.height >= 1.2 && size.width / size.height <= 2.2 : false;
  }) ?? study.cover;

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const project = projectCaseStudies.find((item) => item.slug === params.slug);
    if (!project) throw notFound();
    return project;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};

    const projectUrl = absoluteUrl(`/projects/${loaderData.slug}`);
    const projectImageUrl = absoluteUrl(getShareImage(loaderData));
    const title = `${loaderData.title}: website design and development | Oluwatomisin Isogun`;
    const description = `${loaderData.summary} Designed and built by Oluwatomisin Isogun.`;

    return {
      meta: [
        { title },
        {
          name: "description",
          content: description,
        },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: projectUrl },
        { property: "og:image", content: projectImageUrl },
        { property: "og:image:secure_url", content: projectImageUrl },
        { property: "og:image:alt", content: `${loaderData.title} interface preview` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: projectImageUrl },
        { name: "twitter:image:alt", content: `${loaderData.title} interface preview` },
      ],
      links: [{ rel: "canonical", href: projectUrl }],
    };
  },
  component: ProjectCaseStudyPage,
});

/** A large section heading with a short bar of the project's colour above it. */
function SectionHeading({ children, id }: { children: string; id: string }) {
  return (
    <h2
      id={id}
      className="text-[clamp(1.7rem,4vw,2.8rem)] font-semibold leading-none tracking-[-0.065em] before:mb-4 before:block before:h-[4px] before:w-10 before:rounded-full before:bg-[var(--accent)] before:content-['']"
    >
      {children}
    </h2>
  );
}

/** The top of a project's home page, cropped to a wide picture. */
function TopOfPage({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const srcSet = getImageSrcSet(src);
  return (
    <img
      src={src}
      {...(srcSet ? { srcSet, sizes } : {})}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      {...(priority ? { fetchPriority: "high" as const } : {})}
      className={`block w-full object-cover object-top ${className}`}
    />
  );
}

function ProjectCaseStudyPage() {
  const project = Route.useLoaderData();
  const router = useRouter();

  // Neighbours follow the order of the Websites tab on the home page, and wrap round at the ends.
  const order = featuredProjects.map((item) => item.slug);
  const position = order.indexOf(project.slug);
  const neighbour = (by: number) => {
    const slug = order[(position + by + order.length) % order.length];
    return projectCaseStudies.find((item) => item.slug === slug);
  };
  const previousProject = neighbour(-1);
  const nextProject = neighbour(1);
  const details = featuredProjects.find((item) => item.slug === project.slug);
  const concept = details?.labels.includes("Concept project") ?? false;
  const building = details?.labels.includes("In development") ?? false;
  const facts = [
    { label: "Type", value: project.eyebrow },
    { label: "My role", value: project.role },
    {
      label: "Status",
      value: concept ? "Concept project" : building ? "In development" : "Live site",
    },
    { label: "Built with", value: details?.tags.join(", ") ?? "" },
  ].filter((fact) => fact.value);
  const tint = { "--accent": details?.accent ?? "#1a1a1a" } as CSSProperties;
  useIsomorphicLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [project.slug]);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      prepareCaseStudyReturnRestore();
      window.history.back();
      return;
    }

    void router.navigate({ to: "/" });
  };

  const wrap = "mx-auto w-full max-w-[1180px] px-4 sm:px-8";
  const prose = "mt-5 text-[1.08rem] font-medium leading-8 tracking-[-0.025em] text-[#111111]/72";

  return (
    <main
      key={project.slug}
      className="sam-page min-h-dvh overflow-x-clip bg-[color-mix(in_oklab,var(--accent)_4%,white)] text-[#111111]"
      style={tint}
    >
      {/* Opening: the project's own colour, darkened a little so white text stays readable on all. */}
      <header className="bg-[color-mix(in_oklab,var(--accent)_88%,black)] pb-28 text-white sm:pb-44">
        <div className={`${wrap} pt-6 sm:pt-9`}>
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex min-h-[44px] items-center gap-2 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to home
          </button>

          <div className="case-rise mt-8 sm:mt-14">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[1.05rem] font-semibold tracking-[-0.03em] text-white/85">
                {project.eyebrow}
              </p>
              {concept ? (
                <span className="rounded-full bg-white px-3 py-1 text-[0.76rem] font-semibold text-[#111111]">
                  Concept project
                </span>
              ) : null}
            </div>
            <h1 className="mt-4 max-w-[12ch] text-[clamp(3rem,11vw,8.6rem)] font-semibold leading-[0.9] tracking-[-0.075em] [overflow-wrap:anywhere]">
              {project.title}
            </h1>
            <p className="mt-6 max-w-2xl text-[clamp(1.15rem,2.2vw,1.6rem)] font-medium leading-[1.4] tracking-[-0.035em] text-white/85">
              {project.summary}
            </p>
            <div className="mt-8">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="sam-pill bg-white text-[#111111] hover:bg-white"
              >
                Live project
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
              {/* Repository links are hidden for now. To show them again, restore the `githubUrl`
                  lines in src/data/portfolio.ts, import `Github` from lucide-react and uncomment:
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="sam-social-pill"
                  aria-label="Open source code"
                >
                  <Github className="h-4 w-4" aria-hidden />
                </a>
              ) : null}
              */}
            </div>
          </div>
        </div>
      </header>

      <div className={`${wrap} -mt-20 sm:-mt-32`}>
        <BrowserFrame
          address={siteAddress(project.liveUrl)}
          className="case-rise rounded-[14px] shadow-[0_50px_90px_-40px_rgb(0_0_0/0.55),0_10px_30px_-18px_rgb(0_0_0/0.35)] sm:rounded-[18px]"
        >
          <TopOfPage
            src={project.cover}
            alt={`${project.title} website, top of the home page`}
            sizes="(min-width: 1180px) 1116px, 100vw"
            priority
            className="aspect-[4/3] sm:aspect-[16/10]"
          />
        </BrowserFrame>

        <dl className="mt-10 grid grid-cols-2 gap-x-5 gap-y-7 sm:mt-14 lg:grid-cols-[1fr_1fr_1fr_1.5fr]">
          {facts.map((fact) => (
            <div key={fact.label} className="border-t-2 border-[var(--accent)] pt-3">
              <dt className="text-[0.85rem] font-medium text-[#111111]/55">{fact.label}</dt>
              <dd className="mt-1 text-[1.02rem] font-semibold leading-snug tracking-[-0.03em]">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="case-reveal grid gap-12 pt-16 sm:pt-24 lg:grid-cols-2 lg:gap-16">
          <section aria-labelledby="brief-heading">
            <SectionHeading id="brief-heading">The brief</SectionHeading>
            <p className={prose}>{project.challenge}</p>
          </section>
          <section aria-labelledby="built-heading">
            <SectionHeading id="built-heading">What I built</SectionHeading>
            <p className={prose}>{project.approach}</p>
          </section>
        </div>

        <section aria-labelledby="decisions-heading" className="case-reveal pt-16 sm:pt-24">
          <SectionHeading id="decisions-heading">Decisions that shaped it</SectionHeading>
          <ol className="mt-8 grid gap-5 lg:grid-cols-3">
            {project.decisions.map((decision, index) => (
              <li
                key={decision.label}
                className="rounded-[22px] bg-[color-mix(in_oklab,var(--accent)_10%,white)] p-6 sm:p-8"
              >
                <span
                  aria-hidden
                  className="block text-[3.6rem] font-semibold leading-none tracking-[-0.08em] text-[var(--accent)]"
                >
                  {index + 1}
                </span>
                <h3 className="mt-6 text-[1.35rem] font-semibold leading-tight tracking-[-0.045em]">
                  {decision.label}
                </h3>
                <p className="mt-3 text-[0.98rem] font-medium leading-7 tracking-[-0.02em] text-[#111111]/70">
                  {decision.value}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {project.mobile.length ? (
          <section aria-labelledby="mobile-heading" className="case-reveal pt-16 sm:pt-24">
            <SectionHeading id="mobile-heading">On a phone</SectionHeading>
            <PhoneStage className="mt-8" screens={project.mobile} title={project.title} />
          </section>
        ) : null}

        <section aria-labelledby="screens-heading" className="pt-16 sm:pt-24">
          <SectionHeading id="screens-heading">Screens</SectionHeading>
          <CaseStudyScreens images={project.gallery} title={project.title} />
        </section>

        <section aria-labelledby="result-heading" className="case-reveal pt-16 sm:pt-24">
          <SectionHeading id="result-heading">The result</SectionHeading>
          <p className="mt-6 max-w-4xl text-[clamp(1.5rem,3.4vw,2.5rem)] font-semibold leading-[1.22] tracking-[-0.05em]">
            {project.outcome}
          </p>
        </section>

        {project.review ? (
          <section aria-labelledby="review-heading" className="case-reveal pt-16 sm:pt-24">
            <SectionHeading id="review-heading">What the client said</SectionHeading>
            <figure className="mt-8 rounded-[24px] bg-[color-mix(in_oklab,var(--accent)_10%,white)] p-6 sm:p-12">
              <span
                aria-hidden
                className="block h-12 text-[6rem] font-semibold leading-none text-[var(--accent)]"
              >
                “
              </span>
              <blockquote className="mt-4 max-w-3xl text-[1.2rem] font-medium leading-8 tracking-[-0.03em] sm:text-[1.55rem] sm:leading-10">
                {project.review.quote}
              </blockquote>
              <figcaption className="mt-6 text-[1rem] text-[#111111]/70">
                <span className="font-semibold text-[#111111]">{project.review.name}</span>,{" "}
                {project.review.role}
              </figcaption>
            </figure>
          </section>
        ) : null}

        <div className="pt-16 sm:pt-24">
          <CtaBlock title="Want one like this?" />
        </div>

        <nav aria-label="More case studies" className="py-12 sm:py-16">
          {nextProject ? (
            <Link
              to="/projects/$slug"
              params={{ slug: nextProject.slug }}
              className="group block"
              aria-label={`Next case study: ${nextProject.title}`}
            >
              <span className="flex items-center gap-2 text-[0.95rem] font-semibold text-[#111111]/55">
                Next case study
                <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
              <span className="mt-2 block text-[clamp(2rem,6vw,4.4rem)] font-semibold leading-none tracking-[-0.07em]">
                {nextProject.title}
              </span>
              <span className="mt-6 block overflow-hidden rounded-[18px] border border-[#111111]/10 bg-white">
                <TopOfPage
                  src={nextProject.cover}
                  alt={`${nextProject.title} website, top of the home page`}
                  sizes="(min-width: 1180px) 1116px, 100vw"
                  className="aspect-[16/10] transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none sm:aspect-[21/9]"
                />
              </span>
            </Link>
          ) : null}
          {previousProject ? (
            <Link
              to="/projects/$slug"
              params={{ slug: previousProject.slug }}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-[0.95rem] font-semibold text-[#111111]/60 transition-colors hover:text-[#111111]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Previous: {previousProject.title}
            </Link>
          ) : null}
        </nav>
      </div>
      <SiteFooter />
    </main>
  );
}

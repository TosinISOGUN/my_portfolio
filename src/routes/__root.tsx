import {
  Outlet,
  Link,
  createRootRoute,
  useLocation,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

import appCss from "../styles.css?url";
import dmSansFont from "../assets/fonts/dm-sans-latin.woff2?url";
import archivoFont from "../assets/fonts/archivo-black-latin.woff2?url";
import caveatFont from "../assets/fonts/caveat-latin.woff2?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { ogImageUrl, seoDescription, seoTitle, shareTitle, siteUrl } from "../lib/seo";
import { LoadReveal } from "../components/LoadReveal";
import { restorePendingCaseStudyReturn } from "../lib/navigation-memory";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const earlyScrollScript = `
try {
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }

  if (window.location.pathname === "/" && !window.location.hash) {
    window.scrollTo(0, 0);
  }
} catch (_) {}
`;

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Oluwatomisin Isogun",
    jobTitle: "Freelance web designer and developer",
    email: "mailto:tomisin@isogunlabs.com",
    url: siteUrl,
    sameAs: [
      "https://github.com/TosinISOGUN",
      "https://www.linkedin.com/in/oluwatomisin-isogun-a38740356/",
      "https://www.upwork.com/freelancers/~0136c2f689158ada21",
    ],
    knowsAbout: [
      "Web design",
      "Web development",
      "Mobile-friendly websites",
      "Online booking",
      "Online ordering",
      "Website performance",
      "React",
      "TypeScript",
      "Atlassian Forge",
    ],
    makesOffer: {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Website design and development for businesses",
      },
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Oluwatomisin Isogun, web design and development",
    description: seoDescription,
    url: siteUrl,
    image: ogImageUrl,
    email: "mailto:tomisin@isogunlabs.com",
    serviceType: ["Web design", "Web development"],
    founder: { "@type": "Person", name: "Oluwatomisin Isogun" },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Oluwatomisin Isogun Portfolio",
    url: siteUrl,
    publisher: {
      "@type": "Person",
      name: "Oluwatomisin Isogun",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: shareTitle,
    url: siteUrl,
    mainEntity: {
      "@type": "Person",
      name: "Oluwatomisin Isogun",
    },
  },
];

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: seoTitle },
      {
        name: "description",
        content: seoDescription,
      },
      { name: "author", content: "Oluwatomisin Isogun" },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { name: "theme-color", content: "#f7f7f5" },
      { property: "og:site_name", content: "Oluwatomisin Isogun" },
      { property: "og:locale", content: "en" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Oluwatomisin" },
      {
        property: "og:title",
        content: shareTitle,
      },
      {
        property: "og:description",
        content: seoDescription,
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: siteUrl },
      { property: "og:image", content: ogImageUrl },
      { property: "og:image:secure_url", content: ogImageUrl },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content:
          "Oluwatomisin Isogun, web design and development. Websites that turn visitors into customers.",
      },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: shareTitle,
      },
      {
        name: "twitter:description",
        content: seoDescription,
      },
      { name: "twitter:image", content: ogImageUrl },
      {
        name: "twitter:image:alt",
        content:
          "Oluwatomisin Isogun, web design and development. Websites that turn visitors into customers.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      // The body font starts downloading with the page, not after the stylesheet has been read.
      {
        rel: "preload",
        href: dmSansFont,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      // The opening reveal is set in these two, so they load with the page and never swap in late.
      {
        rel: "preload",
        href: archivoFont,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        href: caveatFont,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "canonical", href: siteUrl },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

// Cloudflare Web Analytics: free, cookie-less. The site token is public (it is visible in the
// page source), so it ships as the default. Override with VITE_CF_ANALYTICS_TOKEN at build time,
// or set it to an empty string to turn analytics off. Production builds only.
const analyticsToken = import.meta.env.PROD
  ? ((import.meta.env["VITE_CF_ANALYTICS_TOKEN"] as string | undefined) ??
    "7c976b29e437431eb264f9bd4046f32c")
  : "";

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: earlyScrollScript }} />
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>
        <LoadReveal />
        {children}
        <Scripts />
        <script src="/register-sw.js" defer />
        {analyticsToken ? (
          <script
            type="module"
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: analyticsToken })}
          />
        ) : null}
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <>
      <ScrollManager />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </>
  );
}

function ScrollManager() {
  const location = useLocation({
    select: ({ pathname, hash }) => ({ pathname, hash }),
  });
  const hasMounted = useRef(false);
  const latestLocation = useRef(location);

  useEffect(() => {
    if (typeof window === "undefined") return;

    window.history.scrollRestoration = "manual";

    return () => {
      window.history.scrollRestoration = "auto";
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (typeof window === "undefined") return;

    if (!hasMounted.current) {
      hasMounted.current = true;
      latestLocation.current = location;

      return;
    }

    latestLocation.current = location;

    const hash = location.hash?.replace(/^#/, "");

    const restoreCaseStudyReturn = () => {
      const restored = restorePendingCaseStudyReturn({ persist: true });
      if (restored) {
        window.requestAnimationFrame(() => {
          restorePendingCaseStudyReturn({ persist: true });
          window.setTimeout(() => restorePendingCaseStudyReturn({ persist: true }), 80);
          window.setTimeout(() => restorePendingCaseStudyReturn(), 240);
        });
      }
      return restored;
    };

    if (restoreCaseStudyReturn()) {
      return;
    }

    if (hash) {
      document.getElementById(hash)?.scrollIntoView({ block: "start", behavior: "smooth" });
      return;
    }

    if (/^\/projects\/[^/]+$/.test(location.pathname)) {
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.hash, location.pathname]);

  return null;
}

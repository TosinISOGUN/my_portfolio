// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {
    // The year the pages were prerendered in, the same in the server and browser bundles (see SiteFooter.tsx).
    define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    prerender: {
      enabled: true,
      crawlLinks: false,
      failOnError: true,
    },
    pages: [
      { path: "/" },
      { path: "/projects/velora-beauty" },
      { path: "/projects/hearthline-realty" },
      { path: "/projects/juniper-ember" },
      { path: "/projects/everwell" },
      { path: "/projects/alder-rowe" },
      { path: "/projects/gloria-may-byron" },
      { path: "/projects/joshua-lindenblatt" },
      { path: "/projects/weseeu" },
      { path: "/projects/oyobooking" },
      { path: "/projects/infinitative" },
      { path: "/projects/samsoni" },
      { path: "/projects/thomason" },
      { path: "/projects/c-homes" },
      { path: "/projects/nachie-maridadi" },
    ],
  },
});

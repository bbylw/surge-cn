export type NavSection = {
  title: string;
  items: string[];
};

/**
 * Sidebar order. Slugs map to `docs/<slug with slashes replaced by __>.md`,
 * and the bare `overview` page is the docs index at `/docs/`.
 */
export const NAV: NavSection[] = [
  {
    title: "入门",
    items: ["getting-started", "agents"],
  },
  {
    title: "CLI",
    items: [
      "cli",
      "cli/publishing",
      "cli/previews",
      "cli/revisions",
      "cli/domains",
      "cli/ssl",
      "cli/config",
      "cli/analytics",
      "cli/teams",
      "cli/orgs",
      "cli/account",
      "cli/automation",
      "cli/what-surge-sends",
      "cli/reference",
    ],
  },
  {
    title: "指南",
    items: [
      "guides",
      "guides/vite",
      "guides/astro",
      "guides/eleventy",
      "guides/spa",
      "guides/github-actions",
      "guides/custom-domain",
      "guides/github-pages",
      "guides/netlify",
    ],
  },
  {
    title: "平台",
    items: [
      "platform",
      "platform/custom-domains",
      "platform/ssl",
      "platform/clean-urls",
      "platform/spa-routing",
      "platform/custom-404",
      "platform/redirects",
      "platform/auth",
      "platform/cors",
      "platform/cdn",
      "platform/plans",
      "platform/search-indexing",
    ],
  },
  {
    title: "API",
    items: ["api", "api/authentication", "api/deploys", "api/reference"],
  },
  {
    title: "SDK",
    items: ["sdk", "sdk/client", "sdk/publishing", "sdk/reference"],
  },
];

export const ALL_SLUGS: string[] = NAV.flatMap((section) => section.items);

export const site = {
  name: "Zend Discover",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://discover.usezend.app",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "https://app.usezend.app",
  api: process.env.ZEND_API ?? "https://api.usezend.app",
  docsUrl: "https://developers.usezend.app",
  marketingUrl: "https://usezend.app",
  description: "Find apps and games to use with your people on Zend. Every one is checked by Zend.",
} as const;

/** Where "Open in Zend" goes. Signed-out people sign in first and land in the app afterwards. */
export const openUrl = (slug: string) => `${site.appUrl}/apps/${encodeURIComponent(slug)}`;

export const CATEGORY_TITLES: Record<string, string> = {
  games: "Games",
  friends: "With friends",
  events: "Events",
  community: "Community",
  tools: "Tools",
};

export const categoryTitle = (key: string) => CATEGORY_TITLES[key] ?? "Apps";

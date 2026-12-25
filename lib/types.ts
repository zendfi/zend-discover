// Shapes returned by Zend's store endpoints (`src/app_store.rs`). Keep in step with the Rust types.

export interface Developer {
  name: string;
  slug: string;
}

export interface Card {
  slug: string;
  name: string;
  tagline: string | null;
  icon_url: string | null;
  category: string;
  developer: Developer | null;
  /** People who opened the app in the last 30 days. */
  people_using: number;
  /** "New", "128 people use this", "1.2K people use this". Built on the server. */
  people_label: string;
  results: "app" | "checked" | null;
  /** 480 px preview of the first screenshot. */
  preview: string | null;
  /** The app's own colour (#rrggbb), when its manifest sets one. */
  brand_color?: string | null;
  /** Only present for a signed-in viewer. */
  friends_using?: number;
  connected?: boolean;
}

export interface Hero extends Card {
  blurb: string | null;
}

export interface Shelf {
  key: string;
  title: string;
  total: number;
  apps: Card[];
}

export interface Collection {
  slug: string;
  title: string;
  subtitle: string | null;
  apps: Card[];
}

export interface NavItem {
  key: string;
  title: string;
  count: number;
}

export interface Home {
  featured: Hero[];
  your_people: Card[];
  new: Card[];
  popular: Card[];
  categories: Shelf[];
  collections: Collection[];
  /** Set instead of the shelves when fewer than 6 apps are listed. */
  all: Card[] | null;
  nav: NavItem[];
  total: number;
}

export interface Fact {
  value: string;
  label: string;
}

export interface Shot {
  url: string;
  thumb_url: string;
  width: number;
  height: number;
}

export interface Safety {
  review: { label: string; date: string | null };
  lines: string[];
  money: string;
  results: string | null;
  bot: string | null;
}

export interface Information {
  developer: Developer | null;
  category: string;
  category_title: string;
  listed_since: string | null;
  version: string | null;
  website: string | null;
  support: string | null;
  privacy: string | null;
}

export interface Detail extends Card {
  about: string | null;
  whats_new: { version: string | null; date: string; text: string } | null;
  screenshots: Shot[];
  facts: Fact[];
  safety: Safety;
  information: Information;
  more_from_developer: Card[];
  similar: Card[];
  share_url: string;
  /** Opens at <slug>.z.usezend.app when true. */
  standalone?: boolean;
}

export interface Page {
  apps: Card[];
  total: number;
  next_cursor: string | null;
}

/** What `/api/me` returns: the signed-in person and the parts of the store that are theirs. */
export interface Me {
  signedIn: boolean;
  user?: { name: string; avatar: string | null };
  your_people?: Card[];
  friends?: Record<string, number>;
  connected?: string[];
  /** The listed apps this person has connected, as cards. Used by the `/me` page. */
  connected_apps?: Card[];
}

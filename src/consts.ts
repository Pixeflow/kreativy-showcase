/** Site name. Appended to every page title and used as `og:site_name`. */
export const SITE_NAME = "Kreativy";
/** Fallback meta description for pages that don't set their own. */
export const SITE_DESCRIPTION =
  "Kreativy is a design agency based in Sydney, bringing your vision to life with a friendly, modern, and innovative touch.";
/** Canonical origin. Resolves canonical URLs, social images, and the sitemap. */
export const SITE_URL = "https://kreativy.pixeflowteam.workers.dev";
/** BCP 47 locale tag used to format dates and numbers. */
export const SITE_LOCALE = "en-US";
/** Languages of the site. `tag` is the BCP 47 tag that formats dates. */
export const LOCALES = {
  en: { label: "English", tag: SITE_LOCALE },
  fr: { label: "Français", tag: "fr-FR" },
} as const;
export type Locale = keyof typeof LOCALES;
/** Language served without a prefix in its URLs. */
export const DEFAULT_LOCALE: Locale = "en";
/**
 * Let search engines index the site. While `false`, every page is `noindex`
 * and there is no sitemap. Set `SITE_URL` before turning it on.
 */
export const SITE_INDEXABLE: boolean = false;
/** Routes excluded from search and the sitemap. Surrounding slashes are ignored. */
export const NOINDEX_ROUTES: string[] = ["/404"];
/** Contact details shared by the menu and the footer. */
export const CONTACT_EMAIL = "hello@kreativy.co";
export const CONTACT_PHONE = "+31 222 433 112";
/** Main pages, in menu order. */
export const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Contact", href: "/contact" },
  { label: "Services", href: "/services" },
  { label: "Careers", href: "/careers" },
  { label: "Insights", href: "/insights" },
];
/** Social profiles. */
export const SOCIAL_LINKS = [
  { label: "Behance", href: "#" },
  { label: "Dribbble", href: "#" },
  { label: "LinkedIn", href: "#" },
];
/** Endpoint the newsletter form posts to. Leave empty until there is one. */
export const NEWSLETTER_ENDPOINT = "";
/** Endpoint the contact form posts to. Leave empty until there is one. */
export const CONTACT_ENDPOINT = "";
/** Topics readers can filter insights by. */
export const INSIGHT_TOPICS = [
  "Brand Identity Design",
  "Website Design",
  "App Design",
  "Development",
  "UIUX Design",
  "Graphic Design",
  "Business",
] as const;

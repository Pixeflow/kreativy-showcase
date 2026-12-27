import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/consts.ts";
import { getI18n } from "@/i18n/index.ts";

const byOrder = (
  a: { data: { order: number } },
  b: { data: { order: number } },
) => a.data.order - b.data.order;

const isFeatured = <T extends { featuredOrder?: number }>(
  item: T,
): item is T & { featuredOrder: number } => item.featuredOrder !== undefined;

const pickFeatured = <T extends { featuredOrder?: number }>(items: T[]) =>
  items.filter(isFeatured).sort((a, b) => a.featuredOrder - b.featuredOrder);

const formatDate = (date: Date, locale: Locale) => {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(LOCALES[locale].tag, {
      ...options,
      timeZone: "UTC",
    }).format(date);
  return locale === "en"
    ? `${part({ month: "short" })}, ${part({ year: "2-digit" })}`
    : part({ month: "short", year: "numeric" });
};

/** Every project category, with a link to its page. */
export async function getProjectCategories(locale: Locale = DEFAULT_LOCALE) {
  const { localizeContent, path } = getI18n(locale);
  const entries = localizeContent(await getCollection("projectCategories"));
  return entries.sort(byOrder).map(({ id, data }) => ({
    id,
    label: data.title,
    text: data.text,
    href: path(`/projects/category/${id}`),
  }));
}

/** Every project, in list order. */
export async function getProjects(locale: Locale = DEFAULT_LOCALE) {
  const { localizeContent, path } = getI18n(locale);
  const categories = await getProjectCategories(locale);
  const entries = localizeContent(await getCollection("projects"));
  return entries.sort(byOrder).map(({ id, data }) => ({
    id,
    heading: data.title,
    text: data.text,
    tags: categories.filter((category) =>
      data.categories.some((item) => item.id === category.id),
    ),
    image: data.image,
    imageAlt: data.imageAlt,
    cover: data.cover,
    coverAlt: data.coverAlt,
    logo: data.logo,
    featuredOrder: data.featuredOrder,
    href: path(`/projects/${id}`),
  }));
}

/** Projects on the homepage, in order. */
export async function getFeaturedProjects(locale: Locale = DEFAULT_LOCALE) {
  return pickFeatured(await getProjects(locale));
}

const toService = ({ id, data }: CollectionEntry<"services">) => ({
  heading: data.title,
  text: data.text,
  image: data.image,
  imageAlt: data.imageAlt,
  points: data.points,
  anchor: data.parent?.id ?? id,
});

/** Services shown in lists. */
export async function getServices(locale: Locale = DEFAULT_LOCALE) {
  const entries = await getCollection("services", ({ data }) => data.listed);
  return getI18n(locale).localizeContent(entries).sort(byOrder).map(toService);
}

/** Services with their own section on the services page. */
export async function getCapabilities(locale: Locale = DEFAULT_LOCALE) {
  const entries = await getCollection("services", ({ data }) => !data.parent);
  return getI18n(locale).localizeContent(entries).sort(byOrder).map(toService);
}

const toTestimonial = ({ data }: CollectionEntry<"testimonials">) => ({
  text: data.text,
  name: data.name,
  role: data.role,
  image: data.image,
});

/** Client quotes, in order. */
export async function getTestimonials(locale: Locale = DEFAULT_LOCALE) {
  const entries = await getCollection("testimonials");
  return getI18n(locale)
    .localizeContent(entries)
    .sort(byOrder)
    .map(toTestimonial);
}

/** One project, with the quote it points to. */
export async function getProject(id: string, locale: Locale = DEFAULT_LOCALE) {
  const { localizeContent } = getI18n(locale);
  const entry = await getEntry("projects", id);
  if (!entry) throw new Error(`Unknown project: ${id}`);
  const quote =
    entry.data.testimonial && (await getEntry(entry.data.testimonial));
  return {
    project: localizeContent(entry.data),
    testimonial: quote && toTestimonial(localizeContent(quote)),
  };
}

/** Client logos, in order. */
export async function getCompanyBrands() {
  const entries = await getCollection("companyBrands");
  return entries
    .sort(byOrder)
    .map(({ data }) => ({ name: data.name, image: data.image }));
}

/** Open positions, in order. */
export async function getJobPosts(locale: Locale = DEFAULT_LOCALE) {
  const entries = getI18n(locale).localizeContent(
    await getCollection("jobPosts"),
  );
  return entries.sort(byOrder).map(({ data }) => ({
    heading: data.title,
    team: data.team,
    place: data.place,
    hours: data.hours,
    href: data.link,
  }));
}

type InsightEntry = {
  id: string;
  data: CollectionEntry<"insights">["data"];
  /** Entry whose Markdown body is the article. */
  source: CollectionEntry<"insights"> | CollectionEntry<"insightsFr">;
};

/** Insights in a language. Ones without a translation stay in English. */
async function getInsightEntries(locale: Locale): Promise<InsightEntry[]> {
  const entries = await getCollection("insights");
  const translations = locale === "fr" ? await getCollection("insightsFr") : [];
  return entries.map((entry) => {
    const translation = translations.find(({ id }) => id === entry.id);
    return {
      id: entry.id,
      data: { ...entry.data, ...translation?.data },
      source: translation ?? entry,
    };
  });
}

const toInsight = ({ id, data }: InsightEntry, locale: Locale) => ({
  heading: data.title,
  duration: data.duration,
  date: formatDate(data.date, locale),
  image: data.image,
  imageAlt: data.imageAlt,
  topics: data.topics,
  href: getI18n(locale).path(`/insights/${id}`),
});

const byDate = (a: InsightEntry, b: InsightEntry) =>
  b.data.date.getTime() - a.data.date.getTime() || byOrder(a, b);

/** One insight, with its card content. */
export async function getInsight(id: string, locale: Locale = DEFAULT_LOCALE) {
  const entry = (await getInsightEntries(locale)).find(
    (item) => item.id === id,
  );
  if (!entry) throw new Error(`Unknown insight: ${id}`);
  return { ...entry, insight: toInsight(entry, locale) };
}

/** Every insight, newest first. */
export async function getInsights(locale: Locale = DEFAULT_LOCALE) {
  return (await getInsightEntries(locale))
    .sort(byDate)
    .map((entry) => toInsight(entry, locale));
}

/** Insights at the top of the insights page, in order. */
export async function getFeaturedInsights(locale: Locale = DEFAULT_LOCALE) {
  const entries = await getInsightEntries(locale);
  return pickFeatured(
    entries.map((entry) => ({
      featuredOrder: entry.data.featuredOrder,
      insight: toInsight(entry, locale),
    })),
  ).map(({ insight }) => insight);
}

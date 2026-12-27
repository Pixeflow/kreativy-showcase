import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/consts.ts";
import fr from "./fr.json";

/** Translations keyed by the English text. */
const dictionaries: Partial<Record<Locale, Record<string, string>>> = { fr };

const codes = Object.keys(LOCALES) as Locale[];

const toLocale = (code?: string): Locale =>
  codes.find((locale) => locale === code) ?? DEFAULT_LOCALE;

const prefix = (locale: Locale) =>
  locale === DEFAULT_LOCALE ? "" : `/${locale}`;

const isPlain = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  Object.getPrototypeOf(value) === Object.prototype &&
  !("src" in value && "format" in value);

const warned = new Set<string>();

/** Translation helpers for a page's language. Pass `Astro.currentLocale`. */
export function getI18n(code?: string) {
  const locale = toLocale(code);
  const dictionary = dictionaries[locale];

  /**
   * Translates an English text and fills in its `{placeholders}`. Falls back to
   * the English text, with a warning in the terminal.
   */
  const t = (text: string, values: Record<string, string> = {}): string => {
    const found = dictionary?.[text];
    if (dictionary && found === undefined && !warned.has(text)) {
      warned.add(text);
      console.warn(`[i18n] No "${locale}" translation for: ${text}`);
    }
    return Object.entries(values).reduce(
      (result, [name, value]) => result.replaceAll(`{${name}}`, value),
      found ?? text,
    );
  };

  /** Translates every known text inside some data, and keeps the rest. */
  const localize = <T>(data: T): T => {
    if (!dictionary) return data;
    const walk = (value: unknown): unknown => {
      if (typeof value === "string") return dictionary[value] ?? value;
      if (Array.isArray(value)) return value.map(walk);
      if (!isPlain(value)) return value;
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, walk(item)]),
      );
    };
    return walk(data) as T;
  };

  /**
   * Swaps the texts of content entries for the ones in their `fr` group, at any
   * depth. Empty or missing texts stay in English. Removes the groups.
   */
  const localizeContent = <T>(data: T): T => {
    const walk = (value: unknown, translation: unknown): unknown => {
      if (typeof value === "string")
        return typeof translation === "string" && translation.trim()
          ? translation
          : value;
      if (Array.isArray(value)) {
        const items: unknown[] = Array.isArray(translation) ? translation : [];
        return value.map((item, index) => walk(item, items[index]));
      }
      if (!isPlain(value)) return value;
      const group = value[locale];
      const texts = isPlain(group) ? group : {};
      return Object.fromEntries(
        Object.entries(value)
          .filter(([key]) => !codes.some((code) => code === key))
          .map(([key, item]) => [key, walk(item, texts[key])]),
      );
    };
    return walk(data, undefined) as T;
  };

  /** Points a site path such as `/about` at the page in this language. */
  const path = (href: string): string =>
    href === "/" ? prefix(locale) || "/" : `${prefix(locale)}${href}`;

  return { locale, t, localize, localizeContent, path };
}

/** The same page in every language. Pages without translations give each homepage. */
export function getAlternates(pathname: string, routePattern: string) {
  const translated = routePattern.startsWith("/[...locale]");
  const current = codes.find(
    (locale) =>
      prefix(locale) && `${pathname}/`.startsWith(`${prefix(locale)}/`),
  );
  const base = current ? pathname.slice(prefix(current).length) : pathname;
  return codes.map((locale) => ({
    locale,
    label: LOCALES[locale].label,
    translated,
    href: `${prefix(locale)}${translated ? base || "/" : "/"}`,
  }));
}

/** Static paths of a page in every language. Pass the paths of a dynamic page. */
export function localePaths(): { params: { locale?: string } }[];
export function localePaths<P extends object, T extends object>(
  paths: { params: P; props: T }[],
): { params: P & { locale?: string }; props: T }[];
export function localePaths(
  paths: { params: object; props?: object }[] = [{ params: {} }],
) {
  return codes.flatMap((locale) =>
    paths.map(({ params, ...rest }) => ({
      ...rest,
      params: {
        ...params,
        locale: locale === DEFAULT_LOCALE ? undefined : locale,
      },
    })),
  );
}

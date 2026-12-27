import { defineCollection, reference, type SchemaContext } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { INSIGHT_TOPICS } from "./consts.ts";

const entries = (name: string) =>
  glob({ pattern: "**/*.json", base: `./src/content/${name}` });

/** Position in lists, lowest first. */
const order = z.number().default(0);

const picture = ({ image }: SchemaContext) =>
  z.object({
    image: image(),
    alt: z.string().optional(),
    wide: z.boolean().optional(),
    fr: z.object({ alt: z.string().optional() }).optional(),
  });

/** Detail pages at `/projects/<file name>`. */
const projects = defineCollection({
  loader: entries("projects"),
  schema: (context) =>
    z.object({
      title: z.string(),
      /** Short summary shown in lists. */
      text: z.string(),
      categories: z.array(reference("projectCategories")).default([]),
      /** Image in project lists. */
      image: context.image().optional(),
      /** Describe what the image shows. */
      imageAlt: z.string().optional(),
      /** Background of the large homepage card. */
      cover: context.image().optional(),
      coverAlt: z.string().optional(),
      /** Logo over the large homepage card. */
      logo: context.image().optional(),
      order,
      /** Position on the homepage. Leave out to keep the project off it. */
      featuredOrder: z.number().optional(),
      /** Everything below shows on the detail page. Empty parts are skipped. */
      description: z.string().optional(),
      headline: z.string().optional(),
      intro: z.string().optional(),
      website: z.url().optional(),
      hero: picture(context).optional(),
      overview: z.string().optional(),
      client: z.string().optional(),
      brandingImages: z.array(picture(context)).default([]),
      process: z
        .array(
          z.object({
            heading: z.string(),
            text: z.string(),
            fr: z
              .object({
                heading: z.string().optional(),
                text: z.string().optional(),
              })
              .optional(),
          }),
        )
        .default([]),
      processImages: z.array(picture(context)).default([]),
      timeline: z.string().optional(),
      credits: z
        .array(
          z.object({
            job: z.string(),
            name: z.string(),
            fr: z
              .object({
                job: z.string().optional(),
                name: z.string().optional(),
              })
              .optional(),
          }),
        )
        .default([]),
      /** `start` and `end` place each bar, in percent. */
      phases: z
        .array(
          z.object({
            heading: z.string(),
            duration: z.string(),
            text: z.string(),
            bar: z.string(),
            start: z.number(),
            end: z.number(),
            image: context.image().optional(),
            fr: z
              .object({
                heading: z.string().optional(),
                duration: z.string().optional(),
                text: z.string().optional(),
                bar: z.string().optional(),
              })
              .optional(),
          }),
        )
        .default([]),
      evidence: z
        .array(
          z.object({
            heading: z.string(),
            text: z.string(),
            fr: z
              .object({
                heading: z.string().optional(),
                text: z.string().optional(),
              })
              .optional(),
          }),
        )
        .default([]),
      testimonial: reference("testimonials").optional(),
      productImages: z.array(picture(context)).default([]),
      /** French text. Fields left empty show the English. */
      fr: z
        .object({
          title: z.string().optional(),
          text: z.string().optional(),
          imageAlt: z.string().optional(),
          coverAlt: z.string().optional(),
          description: z.string().optional(),
          headline: z.string().optional(),
          intro: z.string().optional(),
          overview: z.string().optional(),
          client: z.string().optional(),
          timeline: z.string().optional(),
        })
        .optional(),
    }),
});

/** Detail pages at `/projects/category/<file name>`. */
const projectCategories = defineCollection({
  loader: entries("projectCategories"),
  schema: z.object({
    title: z.string(),
    text: z.string(),
    order,
    /** French text. Fields left empty show the English. */
    fr: z
      .object({
        title: z.string().optional(),
        text: z.string().optional(),
      })
      .optional(),
  }),
});

/** No detail pages. */
const services = defineCollection({
  loader: entries("services"),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      text: z.string(),
      /** Image that follows the cursor on the homepage. */
      image: image().optional(),
      imageAlt: z.string().optional(),
      /** What the service includes. Shown on the services page. */
      points: z.array(z.string()).default([]),
      /** Section of the services page that covers this service. Leave out to give it its own. */
      parent: reference("services").optional(),
      /** Show in service lists. Turn off for a services page section only. */
      listed: z.boolean().default(true),
      order,
      /** French text. Fields left empty show the English. */
      fr: z
        .object({
          title: z.string().optional(),
          text: z.string().optional(),
          imageAlt: z.string().optional(),
          points: z.array(z.string()).optional(),
        })
        .optional(),
    }),
});

/** No detail pages. */
const testimonials = defineCollection({
  loader: entries("testimonials"),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      role: z.string().optional(),
      text: z.string(),
      image: image().optional(),
      order,
      /** French text. Fields left empty show the English. */
      fr: z
        .object({
          name: z.string().optional(),
          role: z.string().optional(),
          text: z.string().optional(),
        })
        .optional(),
    }),
});

/** No detail pages. */
const companyBrands = defineCollection({
  loader: entries("companyBrands"),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      /** Square logo. A brand without one stays hidden. */
      image: image().optional(),
      order,
    }),
});

/** No detail pages. */
const jobPosts = defineCollection({
  loader: entries("jobPosts"),
  schema: z.object({
    title: z.string(),
    /** Team the job belongs to. Each one becomes a choice in the roles filter. */
    team: z.string(),
    /** Where the work happens, such as `Onsite` or `Remote`. */
    place: z.string(),
    hours: z.string().default("Fulltime"),
    /** Page where people apply. Leave out to apply by email. */
    link: z.url().optional(),
    order,
    /** French text. Fields left empty show the English. */
    fr: z
      .object({
        title: z.string().optional(),
        team: z.string().optional(),
        place: z.string().optional(),
        hours: z.string().optional(),
      })
      .optional(),
  }),
});

/** Detail pages at `/insights/<file name>`. The Markdown body is the article. */
const insights = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/insights" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().optional(),
      date: z.coerce.date(),
      duration: z.string().optional(),
      topics: z.array(z.enum(INSIGHT_TOPICS)).default([]),
      /** Image in lists and behind the article title. */
      image: image().optional(),
      /** Describe what the image shows. */
      imageAlt: z.string().optional(),
      /** Sorts insights that share a date. */
      order,
      /** Position at the top of the insights page. The first one shows large. */
      featuredOrder: z.number().optional(),
      lead: z.string().optional(),
      /** Image under the lead. */
      cover: image().optional(),
      coverAlt: z.string().optional(),
      conclusion: z.string().optional(),
    }),
});

/**
 * French text of the insights, in files named like the English ones. Dates,
 * topics, and images come from the English files.
 */
const insightsFr = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/insightsFr" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    duration: z.string().optional(),
    imageAlt: z.string().optional(),
    lead: z.string().optional(),
    coverAlt: z.string().optional(),
    conclusion: z.string().optional(),
  }),
});

export const collections = {
  projects,
  projectCategories,
  services,
  testimonials,
  companyBrands,
  jobPosts,
  insights,
  insightsFr,
};

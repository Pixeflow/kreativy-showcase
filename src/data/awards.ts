import type { ComponentProps } from "astro/types";
import type Award from "@/components/item/Award.astro";
import award_trophy from "@/assets/images/award-trophy.webp";

/** Highlighted awards. */
export const AWARDS: ComponentProps<typeof Award>[] = [
  {
    heading: "AWWWARDS SOTD",
    text: "2022 - AWWWARDS",
    label: "AWWWARDS SITE OF THE DAY & DEVELOPER AWARD",
  },
  {
    heading: "FWA SOTD",
    text: "2022 - FWA",
    label: "FWA<br>SITE OF<br>THE DAY",
    size: "small",
    tone: "green",
  },
  {
    heading: "Agency of the Year Nominee",
    text: "2022 - AWWWARDS",
    image: award_trophy,
    imageAlt: "Black Awwwards trophy",
    size: "large",
    tone: "pink",
  },
];

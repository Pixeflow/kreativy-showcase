import adc_europe from "@/assets/images/awards/adc-europe.webp";
import adc_ua from "@/assets/images/awards/adc-ua.webp";
import awwwards from "@/assets/images/awards/awwwards.webp";
import css_design_award from "@/assets/images/awards/css-design-award.webp";
import san_francisco_design_week from "@/assets/images/awards/san-francisco-design-week.webp";
import webby from "@/assets/images/awards/webby.webp";

const mention = (heading: string, text: string) => ({
  heading,
  text,
  date: "2021",
});

const featured = [
  mention("Weave.Inc", "Honorable mentions"),
  mention("Payrole", "Site of the day"),
  mention("Sportly", "Website of the day"),
  mention("Showcasy", "Mobile website of the week"),
  mention("Jobhuntly", "Developer award"),
  mention("Foccus", "Honorable mentions"),
  mention("Cryptozy", "Honorable mentions"),
  mention("Palma Estate", "Mobile design excellence"),
];

/** Awards grouped by who gave them. Groups without entries stay closed. */
export const MENTIONS = [
  {
    heading: "Awwwards",
    image: awwwards,
    imageAlt: "Black Awwwards trophy",
    entries: featured,
    open: true,
  },
  {
    heading: "Webby",
    image: webby,
    imageAlt: "The Webby Awards logo",
    entries: featured.slice(0, 2),
  },
  {
    heading: "San Francisco Design Week",
    image: san_francisco_design_week,
    imageAlt: "San Francisco Design Week award winner badge",
  },
  {
    heading: "CSS Design Award",
    image: css_design_award,
    imageAlt: "CSS Design Awards logo",
    entries: featured,
  },
  {
    heading: "ADC Europe",
    image: adc_europe,
    imageAlt: "ADC*E Awards logo",
  },
  {
    heading: "ADC UA",
    image: adc_ua,
    imageAlt: "ADC*UA Awards logo",
  },
];

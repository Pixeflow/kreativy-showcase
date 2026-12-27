import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Media queries for `gsap.matchMedia()`. Animate only inside these. */
export const MOTION = "(prefers-reduced-motion: no-preference)";
export const MOTION_POINTER = `${MOTION} and (hover: hover) and (pointer: fine) and (width >= 64rem)`;

/** Settles once the loader opens, or straight away when there is none. */
export const introReady = new Promise<void>((resolve) => {
  if (!document.documentElement.classList.contains("loading")) {
    resolve();
    return;
  }
  window.addEventListener("intro:open", () => resolve(), { once: true });
});

export { gsap, ScrollTrigger, SplitText };

/**
 * Finishes an entrance as soon as something inside gets focus, so a keyboard
 * never lands on a part that has yet to appear.
 */
export function finishOnFocus(area: Element, entrance: gsap.core.Tween): void {
  area.addEventListener("focusin", () => entrance.progress(1), { once: true });
}

/** Fades each part up as it scrolls into view. */
export function reveal(parts: Iterable<Element>): void {
  for (const part of parts) {
    const entrance = gsap.from(part, {
      y: 48,
      opacity: 0,
      duration: 1,
      ease: "expo.out",
      clearProps: "all",
      scrollTrigger: { trigger: part, start: "top 95%", once: true },
    });
    finishOnFocus(part, entrance);
  }
}

/** Lights a text up word by word as it scrolls. Returns its cleanup. */
export function revealWords(text: HTMLElement): () => void {
  const split = new SplitText(text, { type: "words", aria: "none" });
  gsap.from(split.words, {
    opacity: 0.45,
    ease: "none",
    stagger: 0.1,
    scrollTrigger: {
      trigger: text,
      start: "top 80%",
      end: "bottom 55%",
      scrub: true,
    },
  });
  return () => split.revert();
}

/**
 * Lets a cursor ornament trail the pointer while it is over an area, and rest
 * in its own place otherwise. Returns its cleanup.
 */
export function trailPointer(
  area: HTMLElement,
  cursor: HTMLElement,
): () => void {
  const follow = { duration: 0.9, ease: "power3" };
  const moveX = gsap.quickTo(cursor, "x", follow);
  const moveY = gsap.quickTo(cursor, "y", follow);
  let pointer: { x: number; y: number } | undefined;

  const update = () => {
    const home = cursor.offsetParent?.getBoundingClientRect();
    if (!pointer || !home) return;
    const box = area.getBoundingClientRect();
    const inside = pointer.y >= box.top && pointer.y <= box.bottom;
    const half = cursor.offsetWidth / 2;
    moveX(inside ? pointer.x - home.left - cursor.offsetLeft - half : 0);
    moveY(inside ? pointer.y - home.top - cursor.offsetTop - half : 0);
  };
  const onMove = (event: PointerEvent) => {
    pointer = { x: event.clientX, y: event.clientY };
    const target = event.target;
    cursor.classList.toggle(
      "away",
      target instanceof Element && Boolean(target.closest("a, button")),
    );
    update();
  };
  const onLeave = () => {
    pointer = undefined;
    cursor.classList.remove("away");
    moveX(0);
    moveY(0);
  };

  window.addEventListener("pointermove", onMove);
  window.addEventListener("scroll", update, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("scroll", update);
    document.documentElement.removeEventListener("pointerleave", onLeave);
  };
}

import { chapters, spreadLink } from "../components/book/chapters.js";

const label = (id) => chapters.find((entry) => entry.id === id).title;
const chapterLink = (id) => ({
  label: label(id),
  href: spreadLink(id),
  chapter: id,
});

export const sections = [
  [
    "The Class",
    chapters.filter((chapter) => chapter.group).map(({ id }) => id),
  ],
  [
    "Big Scenes",
    ["lunch-table", "halloween", "winter-show", "spring-fling", "film-reel"],
  ],
  ["Play Along", ["passing-notes", "rulebook", "forecast", "friendship"]],
  ["Directories", []],
  ["Back Pocket", ["back-pocket", "end-credits"]],
].map(([name, ids]) => ({
  name,
  links:
    name === "Directories"
      ? [
          {
            label: "Contents",
            href: spreadLink("contents"),
            chapter: "contents",
          },
          { label: "Characters", href: "/characters" },
          { label: "Cast & Credits", href: "/credits" },
          { label: "Soundtrack", href: "/soundtrack" },
          { label: "Dictionary", href: "/glossary" },
          { label: "Search", href: "/search" },
          { label: "Full Film Reel", href: "/reel" },
        ]
      : [
          ...ids.map(chapterLink),
          ...(name === "Back Pocket"
            ? [
                { label: "My notes", href: "/burn-book" },
                { label: "Which Plastic Are You?", href: "/quiz" },
              ]
            : []),
        ],
}));

// Maintain once-published deep links after removing the separate bonus menu.
export function legacyFeatureLink(path) {
  if (!/^\/features(?:\/|$)/.test(path)) return null;
  if (path === "/features/scenes" || path === "/features/screenplay")
    return spreadLink("contents");
  return spreadLink("end-credits", { side: "right" });
}

export function randomChapter(current, draw = Math.random) {
  const choices = chapters.filter(
    ({ id }) => id !== current && id !== "end-credits",
  );
  return spreadLink(choices[Math.floor(draw() * choices.length)].id);
}

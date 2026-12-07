# The design document lives in the wiki

Players read the design document. Outside the wiki, only the repository shows it, so it drifts
from the build, and a divergence log records each drift instead of the documents changing.
[ADR 0009](./0009-the-wiki-is-a-prerendered-app.md) keeps the GDD out of the wiki because it mixes
targets, roadmap, and rules.

## Decision

1. The design document lives in `apps/wiki/content/design`, one page per document, rendered by the
   same Markdown pipeline as the rest of the wiki. `apps/wiki/content/design/index.md` is the section
   hub.
2. `design` is a section of its own, beside the four Diátaxis kinds. It appears in the header, the
   sidebar, and search, and stays out of the guided paths and the Era spoiler filter.
3. The build owns every number. The design pages describe what the game does, in the present tense. This is the one place in
   `apps/wiki/content` that may state a number by hand, because it is the design record rather than
   player reference ([AGENTS.md](../../AGENTS.md)).
4. Links out of the section that point at material outside it (`CONTEXT.md`, `docs/adr`,
   `docs/research`, `docs/accessibility-checklist.md`) go to the repository on GitHub. Links inside
   the section use wiki paths, such as `/design/04-simulation#time`.

## Consequences

- The design document has one home. The wiki renders its `/glossary` pages from
  `packages/simulation`'s catalog, and the game links every term to those pages, so there is one copy
  of each entry.
- The design section is public. It is written for developers, so it names simplifications, open
  questions, and unbuilt mechanics; the hub says so at the top.
- A design page is a wiki page: it needs frontmatter, and its links must resolve or the wiki test
  fails.
- A test fails when a design page links to a relative path, or to an internal target with no page.
- Live tuning and what the checks cover are part of `16. Balancing`, and the measurements live on
  their own page, stamped with the `SIM_VERSION` they were taken at.
- What would change it: if players should not see a document, it moves back out of the wiki and the
  page links to the repository instead.

# ShipAtoms agent instructions

Follow AGENTS.md. It holds the mission, page templates, image rules and the checks to run before pushing.

@AGENTS.md

## Copy style (always on)

Every current and future page uses short, scannable, plain copy in a human voice. The full guide is docs/copy-style.md.

- Lead with education.
- Keep paragraphs to two to four sentences and under 60 words.
- Use plain words, concrete verbs and real numbers. Cut filler and puffery.
- No AI tells, em dashes or emojis.
- Keep credits, source links, dated prices and safety steps.

`npm run check` runs scripts/copy-style.mjs, and any violation fails it. There is no baseline. The only exceptions are the narrow VERBATIM and NOT_RENDERED lists documented in docs/copy-style.md.

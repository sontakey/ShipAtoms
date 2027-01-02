# Copy style

Every ShipAtoms page, current and future, uses short, plain copy that sounds like a person wrote it. This covers guides, tools, project and product pages, data files, newsletters, metadata and FAQ answers.

## The rules

1. **Lead with education.** Open with what the reader needs to know or do. Put sourcing, sponsorship and promotion after it.
2. **Keep paragraphs short.** Two to four sentences. Never more than 60 words.
3. **Make it scannable.** Use headings that say what the section teaches. Use a list only when the content is a list.
4. **Use plain words and concrete verbs.** Say "use", "cut", "solder", "order". Name the part, the size, the price, the command.
5. **Write in a human voice.** Address the reader as "you". Write the way you would explain it at a bench.
6. **Say each thing once.** Cut filler, hedging, restated context and marketing puffery.
7. **No em dashes.** Use a period, a comma, a colon or parentheses.
8. **No emojis** in copy, UI or docs.
9. **No AI tells.** See the list below.
10. **Keep facts and credits.** Shortening must never drop a creator credit, a source link, a date on a price or a safety step. Don't claim more than the source says.

## AI tells to avoid

Don't use these words and patterns. `scripts/copy-style.mjs` flags the ones in the first list.

- delve, elevate your/the, seamless, unleash, unlock the potential, harness the power
- game-changer, cutting-edge, revolutionize, supercharge, empower, transformative
- tapestry, testament to, in the realm of, navigate the complexities, embark, myriad, plethora
- it's worth noting, in today's fast-paced world, look no further, whether you're a beginner or
- not just X but Y, dive into, deep dive, ever-evolving, meticulous, boasts, nestled
- ultimate guide, comprehensive guide, furthermore, moreover, stunning, breathtaking, effortless
- take it to the next level, in conclusion

Also avoid these patterns, which a reviewer should catch:

- Lists of exactly three adjectives or benefits added for rhythm ("fast, simple and powerful").
- Sentences that open with "Whether you're" or "Imagine".
- Closing summaries that repeat the section.

## Example

Before:

> Whether you're a seasoned maker or just starting out, PCB art offers a seamless way to elevate your designs. It's not just a circuit board, but a canvas that lets you unleash your creativity.

After:

> PCB art uses an ordinary two-layer circuit board as a print medium. Copper, solder mask, silkscreen and bare fiberglass give you five tones.

## The automated check

`npm run check` runs `scripts/copy-style.mjs` after the type check. It reads page copy in `app/`, `components/`, `data/` and `lib/`: string literals, template text, JSX paragraph text and JSON string values. It counts three rules per file:

| Rule | Flags |
|---|---|
| `ai-tell` | A phrase from the list above in prose |
| `long-paragraph` | A paragraph or copy string over 60 words |
| `em-dash` | Any em dash, including `&mdash;`, `&#8212;` and `&#x2014;` |

Emojis are checked separately by `npm run unicode`.

Example prompts in blog posts (lines that start with `> `) are text readers copy into a tool, like code. They skip the 60-word rule but are still checked for em dashes and AI tells. Fenced code in Markdown is not checked.

Existing violations are capped per file and per rule in `data/copy-style-baseline.json`. The check fails when:

- a file goes over its cap, or a new file has any violation; or
- a file drops below its cap. Run `npm run copy:baseline` to lower the caps, then commit the baseline with your copy change.

`npm run copy:baseline` only lowers caps. It refuses to run while any file is over its cap, so a regression can't be written into the baseline. Never edit the baseline by hand to raise a number.

`npm run copy:report` prints the remaining violations per directory. Use `node scripts/copy-style.mjs` output to find the file and line of each new hit.


### Verbatim third-party text

Import routines copy some text exactly, and we don't rewrite quotes. Only these JSON keys are exempt, only in these files and only when the value passes its test (`VERBATIM` in `scripts/copy-style.mjs`):

| File | Keys | Source |
|---|---|---|
| `data/x-demos.json` | `summary`, only when it ends in an ellipsis | X post excerpts, which the importer truncates |
| `data/captures.json` | `title` | A captured page's own title |
| `data/authors.json` | `bio` | GitHub bio |
| `data/research.json` | `title` | Paper title |

Every other field is checked, including editorial fields in the same files. A summary ShipAtoms writes in `x-demos.json` has no ellipsis, so it is checked. If a field quotes a verbatim sibling, such as a description that ends with the bio, the quoted text is removed and the rest is still checked. Don't add an exemption for ShipAtoms' own writing. If a routine starts importing new verbatim text, add only that key and a test.

### Records no page renders

A few data fields are records, not page copy. They are listed in `NOT_RENDERED` in `scripts/copy-style.mjs` and skip the rules:

| File | Keys | Why |
|---|---|---|
| `data/3d-models-registry.json` | `description`, `comparisonNotes` | Model verification notes that AGENTS.md requires. Reviewers read them; no page shows them. |
| `data/vibe-platforms.json` | `notable_news` | Copied from the platform tracker export by `scripts/refresh-vibe-platforms.mjs`. No page shows it, and the next refresh overwrites edits. |

If one of these fields starts appearing on a page, remove it from the list and rewrite it.

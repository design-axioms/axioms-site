---
stage: accepted
---

# RFC 0006: Universal Adaptive Code (`@design-axioms/code`)

## Summary

Create a sibling repository, `design-axioms/axiomatic-code`, publishing **`@design-axioms/code`**: one compiler-agnostic code presentation library that takes any code block, ingests existing editor language artifacts (a VS Code extension's `.tmLanguage.json` and `language-configuration.json`, or a Tree-sitter `.wasm` grammar and its standard queries), optionally layers a typed provider (TypeScript today, Rust next, or generic LSP), and lowers everything into one Wadler-Lindig `LineDoc` intermediate representation.

That `LineDoc` IR compiles to semantic HTML in one place, serving both static builds and a content-hashed server API for dynamic tools, while the browser ships strictly syntax-free hydration (`@design-axioms/layout/inline`, `<axiomatic-scroll>`, `@design-axioms/color`, and `<axm-popover>` from [RFC 0004](0004-web-native-elements.md) when typed marks are present). Every language with a VS Code extension or Tree-sitter grammar gets responsive, canonical-copy code boxes that wrap cleanly at legal structural boundaries and isolate genuinely unbreakable atoms (such as long URLs or base64 literals) inside `<axiomatic-scroll>`, with zero per-language parser maintenance on our side.

```ts
// 1. Build-time static emission OR cached server endpoint (Node / Worker)
import { renderCodeBlock } from "@design-axioms/code/render";
import { fromTextMate } from "@design-axioms/code/textmate";
import type { CodeTypeProvider } from "@design-axioms/code/doc";

// Any language with a VS Code extension or Tree-sitter grammar works untyped:
const htmlPane = await renderCodeBlock({
  source: rowMarkup,
  lang: "html",
  grammar: fromTextMate({ theme: "github", languageConfig: htmlConfig }),
  marks: collectColorTokenMarks(rowMarkup),
});

// Adding any CodeTypeProvider (e.g. Typebook's TypeScript provider initially,
// later extracted to @design-axioms/code/providers/ts) attaches UTF-16
// NameMarks + LineDoc inspection views through the exact same IR and renderer:
const typedPane = await renderCodeBlock({
  source: apiSnippet,
  lang: "ts",
  grammar: fromTextMate({ theme: "github", languageConfig: tsConfig }),
  typed: tsTypeProvider satisfies CodeTypeProvider,
});
```

```ts
// 2. Browser runtime: strictly syntax-free hydration (0 KB parsers/grammars)
import { hydrateCodeBlock } from "@design-axioms/code/client";

hydrateCodeBlock(preElement); // installs @design-axioms/layout/inline + <axiomatic-scroll>
```

## Motivation

We ran into this failure directly while building `/elements/` (`One row, twenty times`) in `axioms-site`. On an ordinary desktop viewport, the side-by-side `Row r1 HTML` pane (`pre#elements-authored-source`) overflowed horizontally on plain HTML attributes (`<button type="button" command="show-modal" commandfor="r1-rename">`), forcing horizontal scrolling right beside a responsive specimen whose whole point was graceful adaptation to width.

The browser-side layout primitive to fix that already exists and ships in `@design-axioms/layout/inline`. Its `InlineSwitcher` implements Wadler-Lindig `suffixBeforeBreak` group breaking over `[data-axm-inline="group"]` and `[data-axm-inline="break"]` elements while keeping Ctrl+F search and screen-reader reading order aligned with the rendered code and letting `extractCanonicalCodeText()` recover the exact LF-normalized authored source for Copy even when flat rendering normalizes whitespace. Paired with `<axiomatic-scroll>`, any genuinely unbreakable atom remains keyboard-reachable without breaking page flow.

The missing piece sits one layer above layout: turning arbitrary source code into those Wadler-Lindig groups without building a parser farm. Right now, the work is fragmented across three places, each exposing a different limitation:

1. **Per-language scanner dead end in Typebook.** `vercel-labs/typebook` already invested in a compiler-neutral `LineDoc` IR (`packages/typebook/src/code-reflow/doc.ts`) and UTF-16 offset marks (`NameMark`, `TextLink` in `highlight-core.ts`), yet its only emitter (`ts-groups.ts`) is a 450-line hand-written TypeScript token scanner that does not even consult the typechecker. Extending that pattern to HTML, CSS, Rust, Python, JSON, YAML, SQL, and Bash puts us on an endless maintenance treadmill while leaving every newly launched language unsupported on day one.
2. **Unstructured fallback wrapping on typed inspection views.** Typebook's type inspector (`display-text.ts`, `shared/type-inspector/inspector.css`) preserves compiler line breaks through `formatDisplay()` and uses `inspectionColumns` (`60ch` preview, `80ch` inline) for prose measure and clipped previews, but unclipped signatures have no Wadler-Lindig reflow and fall back to `white-space: pre-wrap; overflow-wrap: anywhere` (mid-word wrapping!) whenever a single compiler line exceeds the popover width.
3. **Duplicated site-local highlighters and dynamic tool gaps.** `axioms-site` maintained its own Shiki pipeline (`scripts/build.ts` and `src/tokens.ts`) separate from Typebook's `CodeHighlighter`, and operational meta-tools (`workbench`, `locald-dashboard`, `cut-studio`) render dynamic code snippets at runtime where static build-time generation alone is not available.

A single sibling package, `@design-axioms/code`, closes all three loops at once. Typebook becomes a consumer and documentation orchestrator on top of it, `axioms-site` drops its bespoke snippet plumbing, dynamic tools call the exact same renderer behind a cached server route, and any brand-new language can drop its existing editor extension into Typebook to get high-fidelity adaptive code documentation out of the gate.

## Guide-Level Explanation

### Constellation Placement: Why `@design-axioms/code` Is a Sibling Package

With [RFC 0004](0004-web-native-elements.md) (`@design-axioms/elements`) and [RFC 0005](0005-axiomatic-instruments.md) (`@design-axioms/instruments`), the Axiomatic stack has clear separation between light browser primitives and heavy build or server pipelines:

- **`@design-axioms/layout/inline` and `<axiomatic-scroll>`** stay 100% syntax-free in the browser. They know nothing about programming languages, grammars, or types.
- **`@design-axioms/elements` ([RFC 0004](0004-web-native-elements.md))** supplies the web-native floor (`<axm-popover>`, `<axm-choice>`) used for focus-safe inspection popovers and controls.
- **`@design-axioms/instruments` ([RFC 0005](0005-axiomatic-instruments.md))** stays a lightweight domain-blind reading and specimen package (`<axm-json>`, `<axm-prose>`, `<axm-specimen>`, token pills, theme switcher) with zero compiler or grammar runtime dependencies.
- **`@design-axioms/code` (this RFC)** owns code ingestion, `LineDoc` lowering, HTML serialization, optional typed inspection providers, and a tiny syntax-free browser hydration entry. Isolating Shiki/Oniguruma WASM, Tree-sitter WASM, and compiler providers (TypeScript, `rustdoc` JSON, LSP) in a dedicated sibling package keeps `@design-axioms/instruments` lean for apps that never ingest grammars or typecheckers.

### The Organizing Constraint: Editor Self-Documentation as Input Spec

Languages already self-document for editors. Rather than inventing a proprietary reflow grammar or curating per-language heuristics, `@design-axioms/code` treats existing editor extension artifacts as a derived input specification.

Two empirical surveys run in December 2026 across the **top 100 VS Code languages** (sampling Shiki's `tm-grammars`, `microsoft/vscode/extensions`, `nvim-treesitter`, and Zed's `extensions.toml`) and **22 brand-new 2024 to 2026 Hacker News language launches** established four facts that shape the entire design:

1. **VS Code extensions cover both mature languages and day-1 indie launches.** Shiki ships 332 TextMate grammars covering 97 of the top 100 VS Code languages, and 48 of 51 (94%) of VS Code's built-in TextMate extensions ship `language-configuration.json` declaring deterministic `brackets`, `autoClosingPairs`, `comments`, and `indentationRules`. Among 14 fresh Show HN languages, 7 shipped an official `.tmLanguage.json` first (6 of those 7 also shipped `language-configuration.json`), while 6 had not shipped any editor grammar yet.
2. **TextMate scopes are reliable as opaque masks and unreliable for brackets.** Inspecting 14 real Shiki grammars showed 14 of 14 reliably emit `comment.*` and `string.*` scopes (and markup grammars like HTML and Svelte emit rich `meta.tag.*` and `entity.other.attribute-name` scopes), whereas bracket and separator scope names vary wildly (`punctuation.brackets.*` in Rust, `punctuation.definition.begin.bracket.*` in Go, `meta.brace.*` in TypeScript, none at all in SQL and Dockerfile). Pairing TextMate's opaque masks with `language-configuration.json`'s `brackets` and `comments` eliminates the need to guess bracket scopes.
3. **Tree-sitter is the modern IDE AST currency, including for languages that skip TextMate.** Ninety of the top 100 VS Code languages (including 100% of mainstream general-purpose languages) ship `nvim-treesitter` parsers. Among 8 high-traction 2024 to 2026 HN language launches (`Gleam`, `Pkl`, `C3`, `Amber`, `GritQL`, `MoonBit`, `Uiua`, `Bend`), 6 ship an official Tree-sitter grammar and 7 appear in Zed. Crucially, 2 of those 8 (`Pkl` and `GritQL`) and 1 of the 14 indie launches (`Fuse`) ship Tree-sitter without any `.tmLanguage.json` at all.
4. **External C scanners rule out ad-hoc browser compilation.** Nineteen of 24 (79%) of top Tree-sitter grammars rely on a custom C/C++ external `scanner.c` for indentation, raw strings, heredocs, or regex disambiguation. Precompiled `.wasm` or native binaries handle `scanner.c` cleanly at build time or behind a server API, while confirming that the browser should never download or compile arbitrary language parsers.

Together, Tier 1 (VS Code `.tmLanguage.json` + `language-configuration.json`) and Tier 2 (Tree-sitter `.wasm` + standard `.scm` queries) form a symmetrical ingestion pair covering languages that ship either editor artifact with zero per-language authoring, while Tier 0 provides a heuristic fallback for plain text or nascent languages that have not yet shipped an editor grammar.

### Three Orthogonal Overlays Over One UTF-16 Coordinate Space

Every code block is modeled as three independent projections over the same UTF-16 offsets of the authored source text:

- **Syntax theme runs** paint light/dark contrast-safe colors (`--syn-light`, `--syn-dark`).
- **Structural `LineDoc` trees** (`slice | break | group`) declare legal break points, flat-mode whitespace, and continuation indentation.
- **Semantic or domain `DocMark` spans** attach interactive or visual annotations: Typebook's inspectable `NameMark`s and cross-reference `TextLink`s, `axioms-site`'s live self-wearing Color `.code-pill` badges, or callout anchors.

None of these three layers ever parses the HTML output of another. The serializer walks the `LineDoc` tree and sweeps syntax runs and `DocMark`s across each `slice` range in one pass.

### Running Scenario: One Code Block Through Reflow, Edge Cases, and Failure Modes

To see how the pieces compose, follow `axioms-site`'s `/elements/` `Row r1 HTML` pane (developed on the local `feat/elements-playable-lab` spike branch) alongside a typed TypeScript or Rust API line.

#### Ordinary use: HTML attributes and nested single-line markup

Consider two lines from `elements-row`:

```html
<li class="service-row border-decorative" id="r1">
          <li><button type="button" command="show-modal" commandfor="r1-rename">Rename service</button></li>
```

At build time (or inside the cached server API), Shiki tokenizes the snippet with `includeExplanation: "scopeName"`. Reading `tok.explanation[]` instead of Shiki's merged display tokens is a load-bearing lesson from the Tier-1 spike: Shiki merges adjacent tokens that share a theme color into single strings like `"><"` or `"(tokens"`, which would erase structural boundaries, whereas `explanation` preserves exact Oniguruma sub-tokens and full scope stacks (`text.html.basic > meta.tag... > entity.other.attribute-name.html`).

Passing those unmerged `ScopeRun`s and VS Code's standard `html/language-configuration.json` into `lowerLineFromTextMate()` produces nested `LineDoc` groups with zero HTML-specific branching outside universal TextMate `meta.tag.*` and `entity.other.attribute-name` signals:

- On line 1, the opening `<li>` gets an attribute group with breaks before `class=` and `id=`. Meanwhile, `collectColorTokenMarks()` scans the exact same UTF-16 document text and returns an orthogonal `DocMark` covering `"border-decorative"` (`kind: "color-pill"`, `className: "code-pill surface-card text-high border-decorative"`, `preserveSyntax: false`).
- On line 2, the outer `<li>...</li>`, inner `<button ...>...</button>`, and `<button>`'s three attributes form three strictly nested groups.

When the pane sits at `419px` wide on `/elements/`, `@design-axioms/layout/inline` breaks only the groups that exceed the measured column budget (`22` of `39` groups break; `scrollWidth === clientWidth === 419px`, zero horizontal overflow, exact `1,636`-character canonical Copy). Widening the viewport immediately collapses them back onto single lines with zero server round-trips and zero re-parsing.

#### Edge case 1: Zero-width boundary breaks and emitted-event indentation

On `<li><button ...>Rename service</button></li>` (and equally in TypeScript `fn(a, { b; c })`), the outer group's zero-width break sits at the exact UTF-16 offset where the inner child group begins (`<button`) or ends (`</button>`). Treating a zero-width break at `child.start` or `child.end` as inside the child drops the break and breaks indentation. `buildLineDocTree()` enforces two structural rules across all tiers: a zero-width break is inside a child only when `child.start < pos && pos < child.end` (sorted before `child` when tied at `child.start`, and naturally after `child` when at `child.end`), and child base indentation accumulates strictly from **surviving emitted breaks** rather than discarded inner breaks (so a union operator inside `fn<A | B, C>(x, y)` never leaks extra indentation into the sibling `(x, y)` argument group).

#### Edge case 2: Canonical Copy with normalized whitespace and visual-only breaks

Sometimes authored code contains multi-space runs (`fn(a,   b)`) that flat rendering prefers as a single space, or template literals where a break before `${expr}` has no underlying source whitespace (`visualOnly: true`, structurally validated to require `origStart === origEnd`). Copying from the rendered `<pre>` must always yield the exact LF-normalized authored source (preserving every character and intra-line whitespace run verbatim; hosts needing verbatim CRLF round-tripping may store explicit line-ending metadata). `LineDoc`'s `break` node carries both `origStart`/`origEnd` and `flat` plus optional `visualOnly`, emitting `<span data-axm-inline="source">` paired with `<span data-axm-inline="flat" data-uncopied>` whenever `orig !== flat`. `@design-axioms/layout/inline` hides `source` visually while measuring `flat` inside breaks; explicit canonical Copy extraction (`extractCanonicalCodeText()`) strips `[data-uncopied]` nodes, and `\n` separators sit strictly *between* measured lines rather than inside them.

#### Edge case 3: Metric-neutral inline decorations inside monospace measurement

Because `@design-axioms/layout/inline` runs per-line UTF-16 column counting in `monospace` mode, any decoration that shifts font size, font weight, or horizontal box advance causes monospace column budgets to drift — and deducting a pill's extra pixels at the authored-line level over-charges later visual lines once an outer group breaks. Inline code decorations are therefore **metric-neutral by default**: `.code-pill` preserves the exact monospace font metrics and balances its subtle inline padding and `1px` live Color border with an equal negative inline margin (`margin-inline: calc(-0.06em - 1px)`), producing net `0px` horizontal advance with zero runtime measurement hacks.

#### Edge case 4: Typed inspection lowering into the same IR

When a TypeScript or Rust snippet also configures a `CodeTypeProvider`, the provider runs at build time or behind the cached API. It returns document-relative UTF-16 `NameMark` spans attached to identifiers in the main code block (preserving explicit source-file origin offsets for excerpts) plus `InspectionContent` records whose progressive `views` are themselves per-line `LineDoc` trees. Before lowering, the provider runs `normalizeCompilerDisplay()` to separate vertical schema structure from horizontal flow: empty and single-member `{ ... }` wrappers (such as `T extends { _zod: { output: any } }` or single-field union branches like `z.ZodObject<{ text: z.ZodString }, ...>`) collapse bottom-up onto one logical line so they stay compact on wide popovers and break cleanly via `LineDoc` when narrow, while multi-member blocks (`≥ 2` members, or wrapping a multi-member inner block) keep their compiler hardlines so multi-field records and progressive expansions (`v0 -> v2`) stay scannable vertically. When the reader clicks an identifier in the browser, `<axm-popover>` opens the pre-rendered signature view and `hydrateCodeBlock()` reflows those lines to the popover's live width instead of falling back to `overflow-wrap: anywhere`.

#### Failure mode: A brand-new language with zero editor artifacts, or an unbreakable token

Suppose a user pastes a snippet from a day-1 Show HN language that has neither a `.tmLanguage.json` nor a Tree-sitter grammar yet. Tier 0 takes over automatically: it emits Layer-1 `.wl-l` hanging-indent variables (`--wl-lead`, `--wl-cont`) for zero-JS wrapping and applies quote-safe `()` / `[]` / `{}` delimiter grouping so long parameter lists still reflow cleanly. If a single token is genuinely wider than the container (such as a 90-character URL or base64 hash inside a string literal), the lowerer refuses to split inside opaque strings, and `<axiomatic-scroll>` makes the overflow keyboard-scrollable with visible scroll cues instead of clipping text or blowing out the page grid.

## Reference-Level Explanation

### Package Boundary and Subpath Exports

`design-axioms/axiomatic-code` publishes `@design-axioms/code` under `Apache-2.0` with strict separation between pure IR, server/build ingestion, and browser hydration:

| Export path | Runtime environment | Contents and dependency budget |
| :--- | :--- | :--- |
| `@design-axioms/code/doc` | Universal (0 deps) | Canonical `LineDoc`, `DocNode`, `DocMark`, `SyntaxRun`, `sourceLines()`, `buildLineDocTree()`, `partitionMarksForSlice()`, `renderLineDocHtml()`, `normalizeCompilerDisplay()`, `indentColumns()`, `reconstructSourceText()`, `reconstructFlatText()`. |
| `@design-axioms/code/render` | Node / Edge / Worker | Composable line serializer plus `renderCodeBlock()` wrapper and Tier-0 fallback merging syntax runs + `LineDoc` + `DocMark[]`. |
| `@design-axioms/code/textmate` | Node / Worker | Tier-1 adapter: whole-document unmerged Shiki `ScopeRun` extraction + `language-configuration.json` loader (`fromTextMate()`, `lowerDocumentFromTextMate()`). |
| `@design-axioms/code/treesitter` | Node / Worker | Tier-2 adapter: precompiled `.wasm` Tree-sitter CST ingestion + ecosystem `.scm` queries (`highlights.scm`, `indents.scm`, `injections.scm`, plus optional Zed `brackets.scm` / `language-configuration.json` brackets) lowerer. |
| `@design-axioms/code/providers/ts` | Node | Optional Tier-3 TypeScript `CodeTypeProvider` (kept inside Typebook initially until the cross-compiler contract settles across TS and Rust). |
| `@design-axioms/code/server` | Node / Edge / Worker | Content-hashed cached HTTP handler with strictly typed mark allowlist reusing `renderCodeBlock()` for dynamic meta-tools. |
| `@design-axioms/code/client` | Browser (syntax-free) | Tiny hydration entry (`hydrateCodeBlock()`, `extractCanonicalCodeText()`) wiring `@design-axioms/layout/inline`, `<axiomatic-scroll>`, disposal on dynamic replacement, and optional `<axm-popover>` typed inspection binding. |
| `@design-axioms/code/styles.css` | Browser CSS (`@layer axm.code`) | Layer-1 `.wl-l` hanging-indent rules, metric-neutral decoration primitives, `light-dark()` syntax token hooks (`.syn-tok`), High Contrast / Forced Colors overrides (`.hc-simulate`, `.fc-simulate`, `@media (forced-colors: active)`). |

`@design-axioms/code/client` MUST NOT import Shiki, Oniguruma, `web-tree-sitter`, TypeScript, or any grammar JSON. A consumer rendering static build-time HTML imports only `@design-axioms/code/styles.css` (for zero-JS Layer-1 hanging indent) plus `@design-axioms/code/client` (for dynamic Wadler-Lindig reflow).

### Canonical Intermediate Representation (`@design-axioms/code/doc`)

All tiers lower into one superset IR uniting Typebook's `packages/typebook/src/code-reflow/doc.ts` and the distilled prototype IR developed on `feat/elements-playable-lab`:

```ts
export type DocNode =
  | { readonly kind: "slice"; readonly start: number; readonly end: number }
  | {
      readonly kind: "break";
      readonly origStart: number;
      readonly origEnd: number;
      readonly flat: string;
      readonly indent: number;
      readonly visualOnly?: boolean;
    }
  | { readonly kind: "group"; readonly children: readonly DocNode[] };

export interface LineDoc {
  readonly lineIndex: number;
  readonly start: number;
  readonly end: number;
  readonly baseIndent: string;
  readonly leadingColumns: number;
  readonly continuationColumns: number;
  readonly nodes: readonly DocNode[];
}

export type SafeMarkAttrName = `data-${string}` | `aria-${string}` | "role" | "id" | "title";

export interface DocMark {
  readonly start: number;
  readonly end: number;
  readonly kind: string;
  readonly className?: string;
  readonly href?: string;
  readonly label?: string;
  readonly inspectAt?: number;
  readonly preserveSyntax?: boolean;
  readonly attrs?: Readonly<Partial<Record<SafeMarkAttrName, string>>>;
}
```

All offsets (`start`, `end`, `origStart`, `origEnd`) are **document-relative UTF-16 code-unit indices** into the displayed document, matching JavaScript's `source.slice(start, end)`. `sourceLines()` splits strictly on ASCII line breaks (`\r\n`, `\n`, `\r`, treating `\r\n` as one line break that advances the next line's start index by 2 UTF-16 code units, while `\n` and `\r` advance by 1). Unicode line/paragraph separators (U+2028, U+2029) remain verbatim inside source slices rather than acting as line delimiters so serialization never mutates string literals containing them. Compiler-origin coordinates for excerpts (such as Typebook's `inspectAt` offset into the underlying source file) remain explicit separate fields rather than overloading displayed offsets.

Every valid `LineDoc` MUST satisfy four invariants:

1. **Exact contiguous source partition (canonical Copy):** Flattening `nodes` in order MUST form a non-decreasing, contiguous, non-overlapping partition of `[line.start, line.end)` (validated before serialization so malformed third-party adapters cannot duplicate or skip characters), where each `slice` covers `[start, end)` (`start < end`) and each `break` covers `[origStart, origEnd)` (`origStart <= origEnd`, with `visualOnly: true` breaks required to satisfy `origStart === origEnd`, enforced by `buildLineDocTree()` throwing `RangeError`, and every leaf starting at the previous leaf's end). Walking `nodes` in order and concatenating `source.slice(start, end)` for `slice` nodes and `visualOnly ? "" : source.slice(origStart, origEnd)` for `break` nodes therefore equals `source.slice(line.start, line.end)` verbatim (`reconstructSourceText`).
2. **Strict tree nesting and emitted-event indentation:** `buildLineDocTree()` validates `[line.start, line.end)` containment, sorts candidate `RawGroup`s outermost-first, deduplicates identical spans, drops partial overlaps, emits zero-width boundary breaks outside any child group at `child.start` (before the child) or `child.end` (after the child), and updates child base indentation strictly from **surviving emitted breaks**.
3. **Opaque protection:** No `break` node may have `origStart` or `origEnd` strictly inside an opaque span (`comment.*`, `string.*` outside embedded/interpolated expressions, or Tree-sitter string/comment nodes), except explicitly opted-in zero-width `visualOnly` interpolation breaks (`${...}`).
4. **Safe mark composition, escaping, and attribute enforcement:** `partitionMarksForSlice()` clips all `DocMark` spans cleanly to each `slice` range (so a mark crossing a `group` or `break` boundary never produces invalid HTML nesting), allows visual marks to compose around syntax spans (`preserveSyntax !== false`) alongside at most one interactive owner (`href` or `inspectAt`), and lets self-wearing Color `.code-pill` marks opt into `preserveSyntax: false` so their `.text-*` class owns contrast. Every serializer entry point (both build-time `renderCodeBlock()` and HTTP `@design-axioms/code/server`) MUST apply context-aware HTML escaping to all emitted text and attribute values (`source`, `label`, `attrs` values), split `className` on whitespace and validate **each individual token** against `/^[A-Za-z0-9_-]+$/`, enforce the `SafeMarkAttrName` allowlist (`data-*`, `aria-*`, `role`, `id`, `title`) while **excluding renderer-owned control attributes** (`data-uncopied`, `data-axm-inline`, `data-axm-indent`, `data-axm-inspect-key`, `data-axm-inspect-url`) from caller-supplied `attrs`, and validate `href` by rejecting control characters (`U+0000`–`U+001F`, `U+007F`) and backslashes (`\`), then parsing with `new URL(href, baseOrigin)` and permitting only `https:` / `http:` protocols (or same-origin relative/fragment references whose parsed `origin === baseOrigin`, preventing `javascript:`/`data:` and protocol-relative cross-origin bypasses), backed by hostile-value and reserved-attribute unit tests.

### Four Monotonic Ingestion Tiers

Adapters analyze the **whole document** (preserving cross-line context such as multi-line bracket depth or Tree-sitter ancestry) and emit validated line-local `LineDoc`s directly through `buildLineDocTree()`, sharing helper primitives where semantics genuinely coincide rather than forcing Tree-sitter through a flat lexing-only intermediate:

#### Tier 0: Plain / zero-grammar fallback

Computes `baseIndent`, `leadingColumns`, and `continuationColumns` for Layer-1 `.wl-l` hanging indent, masks simple single- and double-quoted literals conservatively, and applies `DEFAULT_BRACKETS` (`()`, `[]`, `{}`) with `,` / `;` separators. Guarantees adaptive structural reflow (with `<axiomatic-scroll>` isolating unbreakable single atoms) even when no grammar exists.

#### Tier 1: VS Code `.tmLanguage.json` + `language-configuration.json`

Consumes whole-document unmerged `ScopeRun`s from Shiki (`includeExplanation: "scopeName"`) plus an optional VS Code `language-configuration.json` (`brackets`, `comments`, `indentationRules`) with zero per-language branching inside the lowerer:

- **Opaque mask with un-masked interpolations:** `comment.*` runs are always opaque, and `string.*` runs are opaque *except* inner embedded/interpolated expression scopes (`meta.template.expression`, `meta.interpolation`, `meta.embedded`, `format.placeholder`). Template literal boundaries emit zero-width `visualOnly` breaks before `${` interpolations while recursing into the inner expressions.
- **Whole-document unified bracket stack:** Tracks `language-configuration.json` `brackets` (falling back to `()`, `[]`, `{}`), TextMate-scoped angle brackets (`punctuation.*.angle`, `meta.brace.angle`, `typeparameters.begin|end`), and template `${...}` pairs across the entire document. Multi-line delimited blocks (such as `run(\n  alpha, beta, gamma\n)`) therefore emit valid line-local list groups on inner lines, and operators inside `<...>` never masquerade as top-level breaks.
- **Universal markup tags and attributes:** Runs carrying `meta.tag.*` paired with `punctuation.definition.tag.begin`, `punctuation.definition.tag.end`, and `entity.other.attribute-name` emit attribute break groups, nested single-line `<tag>...</tag>` body groups, and trailing-text breaks after void tags.
- **Recursive expression segment lowering:** Within every bracket frame, recursively lowers `,`/`;` lists, ternaries (`keyword.operator.ternary`), arrows (`storage.type.function.arrow`), assignments (`keyword.operator.assignment`), key-value/type colons (`punctuation.separator.*key-value|type|label`), whitespace-preceded binary chain operators (`&&`, `||`, `??`, `|`, `&` — naturally skipping compact closures like Rust `|x|` and unary `&T`), and member access chains (`punctuation.accessor`, `keyword.operator.access.dot`, `punctuation.separator.period`), while preserving hugged single-argument calls and single simple arrow parameters.

An exploratory Tier-1 prototype developed on the local `feat/elements-playable-lab` spike branch (pending extraction into `design-axioms/axiomatic-code` during Stage 2, and not yet present on `axioms-site`'s `main` branch) was exercised against Typebook's 450-line hand-written TypeScript scanner (`ts-groups.ts`) on its `FORMAT_DIGEST` `.map(...)` regression specimen and matched 15/15 structural breaks and 4/4 visual-only template breaks without TypeScript-specific branching, while also breaking Rust iterator chains, Python signatures, HTML attributes, JSON, Bash pipelines, multi-line `run(\n  alpha, beta, gamma\n)`, and CRLF inputs. These prototype measurements will be ported as reproducible unit and browser regression fixtures when `design-axioms/axiomatic-code` is scaffolded in Stage 2. Where a grammar lacks `brackets`/`comments` in its VS Code extension, the primary fix is an upstream PR to that language's `language-configuration.json` (benefiting VS Code users too). In the rare case where an upstream fix is stalled for a language that matters, a tiny, strictly sunsettable overlay of standard `language-configuration.json` fields may serve as a temporary placeholder linked to the upstream issue or PR (never a proprietary per-language reflow DSL), while true AST ambiguities (such as Rust's TextMate grammar scoping closure pipes `|x|` as `keyword.operator.logical`, or Python's keyword ternary `x if cond else y`) are resolved structurally by Tier 2 Tree-sitter. Specialized adapters (such as Typebook's `ts-groups.ts`) remain valid adapters and regression baselines wherever they demonstrate materially better reading ergonomics.

#### Tier 2: Tree-sitter `.wasm` + standard ecosystem queries

Consumes precompiled `.wasm` Tree-sitter grammars (or native `tree-sitter` Node bindings where prebuilt `.wasm` files are absent) alongside optional standard query files shipped by `nvim-treesitter` (`highlights.scm`, `indents.scm`, `injections.scm`) and Zed (`highlights.scm`, `indents.scm`, `injections.scm`, `config.toml`, and `brackets.scm` where present). Because Tier 2 targets `LineDoc` / `buildLineDocTree()` directly from the CST rather than flattening to lexing facts, it resolves grammar-homograph ambiguities structurally (Rust `closure_parameters` vs. `binary_expression`, `<T>` generics vs. `<`, `where` clauses, match arms, Python conditional expressions, and language injections such as `<script>` / `<style>` inside HTML or SQL inside strings) and handles Tree-sitter-only languages (`Pkl`, `GritQL`, `Fuse`).

A pre-Stage-2 clean-room spike exercised one ~270-line strictly language-agnostic CST lowerer across 9 languages (`TypeScript`, `Rust`, `Python`, `HTML`, `CSS`, `Elixir`, `Bash`, plus Tree-sitter-only `Apple Pkl` and `GritQL`) plus multi-line containers and non-ASCII emoji/CJK fixtures (10/10 passing, 100% canonical copy fidelity, ≤40ch reflow at 40ch) and established three binding Stage 2 contract requirements:

1. **CST-shape-first lowering (no mandatory `indents.scm` / `brackets.scm`):** Real Tree-sitter-only grammars (`@apple/tree-sitter-pkl`, `tree-sitter-gritql`) ship only `highlights.scm` and `injections.scm`, and some grammars skip `;`/`,` as Tree-sitter `extras` between consecutive named children inside `{ ... }`. Tier 2 MUST derive delimiter, separator, chain, accessor, and markup breaks directly from CST node shape (including `;`/`,` gaps between adjacent named block children) and treat `indents.scm`/`brackets.scm` strictly as optional refinements.
2. **Explicit `offsetEncoding: "utf16" | "utf8"` (defaulting `"utf16"` for JS bindings):** Both `web-tree-sitter` (WASM) and native `tree-sitter` Node bindings report `startIndex`/`endIndex` in UTF-16 code units matching JS `String.prototype.slice()` (verified empirically on surrogate-pair emoji + CJK), whereas raw C/Rust Tree-sitter adapters report UTF-8 byte offsets. `@design-axioms/code/treesitter` MUST default `offsetEncoding` to `"utf16"` for both JavaScript bindings, provide an opt-in `"utf8"` byte-to-UTF-16 mapping table for UTF-8 adapters, and guard both paths with surrogate-pair emoji/CJK regression fixtures.
3. **Pinned `web-tree-sitter` / `.wasm` ABI compatibility:** `web-tree-sitter@0.27.3` fails `getDylinkMetadata` when loading older Emscripten dynamic-linked grammars such as `tree-sitter-wasms@0.1.13`, whereas `web-tree-sitter@0.22.6` loads them cleanly. Stage 2 MUST pin a tested runtime/grammar ABI pair and document how build-time consumers compile or load `.wasm` grammars for Tree-sitter-only packages that ship only `grammar.js` / `src/parser.c`.

#### Tier 3: Typed provider contract (`CodeTypeProvider`)

A typed provider is orthogonal to structural lowering: it can attach symbols and inspection views on top of any Tier-1, Tier-2, or specialized structural adapter. It attaches compiler-resolved `DocMark`s (`NameMark` / `TextLink`) to the displayed block and returns progressive inspection views whose signatures preserve Typebook's existing presentation model (`InspectionContent`: documentation, actions, accessibility roles, contextual highlighting) while lowering each view's formatted signature through per-line `LineDoc`:

```ts
export interface CodeInspectionView {
  readonly annotation?: string;
  readonly notice?: { readonly text: string; readonly about: "shown" | "next" };
  readonly source: string;
  readonly lines: readonly LineDoc[];
  readonly marks: readonly DocMark[];
  readonly interactive: boolean;
}

export interface CodeInspectionContent {
  readonly name: string;
  readonly subject: { readonly name: string; readonly kind: string; readonly owner: string | null } | null;
  readonly expansion?: { readonly next: string | null; readonly multiple: boolean };
  readonly preview?: CodeInspectionView;
  readonly views: readonly [CodeInspectionView, ...CodeInspectionView[]];
  readonly documentation: readonly string[];
  readonly definition: string | null;
  readonly declaration: boolean;
}

export interface CodeTypeProvider {
  readonly id: string;
  analyze(source: string, lang: string): Promise<{
    readonly marks: readonly DocMark[];
    inspect(at: number, level?: number): Promise<CodeInspectionContent | null>;
  }>;
}
```

**Serializable inspection transport (server/build → browser):** Because `CodeTypeProvider.analyze()` executes at build time or on the server, the syntax-free browser runtime never invokes `inspect()` directly. Instead, `renderCodeBlock()` stamps each inspectable `DocMark` (`inspectAt !== undefined`) with a deterministic key (`data-axm-inspect-key`) and delivers pre-rendered inspection HTML fragments in one of two ways:

- **Static build mode:** Emits an adjacent `<script type="application/json" data-axm-inspections>` map (serialized with `<` escaped as `\u003c` to prevent `</script>` breakouts) or `<template data-axm-inspect="...">` elements containing the pre-rendered Level-0 inspection HTML keyed by `data-axm-inspect-key`, plus optional static chunk URLs for deeper `expansion.next` levels (matching Typebook's `InspectionContinuationAddress`).
- **Dynamic server mode (`@design-axioms/code/server`):** Stamps `data-axm-inspect-url` on the code container pointing to the companion inspection endpoint (`GET /inspect?key=<hash>&at=<offset>&level=<n>`), which returns the pre-rendered HTML fragment for `<axm-popover>` on demand.

**Adaptive compiler-newline policy:** Authored source treats every authored newline as authoritative (`LineDoc` is strictly per-authored-line). Compiler-generated signatures use the exact same per-line `LineDoc` IR after a language-agnostic display normalization pass (`normalizeCompilerDisplay()` in `@design-axioms/code/doc`):

1. **Horizontal-first expressions** (parameter lists, generic argument lists, union/intersection chains, conditional types) remain single logical lines so `@design-axioms/layout/inline` reflows them cleanly to any popover width instead of falling back to `overflow-wrap: anywhere`.
2. **Brace-delimited blocks (`{ ... }`)** are normalized bottom-up outside strings, templates, and comments: **empty blocks** (`{\n}` -> `{}`) and **single-member wrappers** (whose trimmed interior contains no remaining line break and no `//` line comment, such as `{ _zod: { output: any } }` or `z.ZodObject<{ text: z.ZodString }, z.core.$strip>`) collapse onto one logical line — where `LineDoc` still breaks them at narrow widths — while **multi-member blocks** (`≥ 2` members, or wrapping a multi-member inner block, such as `openEnvelope`'s `Receipt`/`Parcel` records or `conversationConfiguration`'s `{ steps, delayMs }` and `{ toolName, input }` schemas) preserve their compiler hardlines so progressive unfolding (`verbosity 0 -> 4`) grows stably downward without collapsing into horizontal soup. Unclosed braces in truncated compiler hovers are preserved verbatim.

### Composable HTML Serialization, Canonical Copy, and Browser Contract

The core serializer operates at the **line level** (`renderLineDocHtml(line, source, runs, marks)`), with `renderCodeBlock()` as a whole-block convenience wrapper. Keeping line serialization composable lets Typebook continue layering omissions, emphasis, callout gutters, and import folds around individual lines, and lets `axioms-site` attach `data-source-target` linked highlighting and tab switching without forfeiting shared reflow:

- Every source line (including empty lines and a trailing empty line after a final newline) renders in source order separated by authored `\n` text nodes between line elements, so `extractCanonicalCodeText()` preserves blank lines and trailing newlines verbatim; non-empty lines render inside `<span class="code-line wl-l" data-axm-inline="line" style="--wl-lead:Nch;--wl-cont:Mch">` (using `display: inline-block; inline-size: 100%; vertical-align: top;`), and empty lines render as empty `<span class="code-line"></span>` placeholders between their surrounding `\n` separators.
- Leading whitespace wraps in `<span class="wl-indent">` so Layer-1 CSS hanging indent works with 0 KB of JavaScript.
- Each `group` emits `<span data-axm-inline="group">`, and each `break` emits `<span data-axm-inline="break" data-axm-indent="I">` following `@design-axioms/layout/inline`'s exact `flat` / `source` / `data-uncopied` contract.
- **Explicit Canonical Copy contract:** Authored source, flat display text, and raw DOM `textContent` are distinct whenever `orig !== flat` (where `source` holds authored whitespace and `flat[data-uncopied]` holds normalized display whitespace). Copy buttons MUST call `extractCanonicalCodeText(codeRoot)` (stripping `[data-uncopied]` nodes), yielding exact LF-normalized authored source (matching HTML's `\r\n`/`\r` → `\n` line-ending normalization while preserving every character and intra-line whitespace sequence verbatim; hosts that require verbatim CRLF preservation may record an explicit line-ending metadata attribute) while native browser selection and Ctrl+F continue operating on rendered text.

The same serializer serves three delivery modes:

1. **Build-time static emission:** Site and Typebook builds emit final HTML directly into pages, shipping zero grammar data and zero `DocNode` JSON to the client.
2. **Cached dynamic server API (`@design-axioms/code/server`):** Dynamic tools (`workbench`, `locald-dashboard`, `cut-studio`) call a server/worker endpoint keyed by SHA-256 `(source, lang, grammarVersion, langConfigHash, themeId, marksHash, providerId, providerVersion, typeContextKey, inspectionSchemaVersion, rendererVersion)` and receive the exact same semantic HTML fragment. Because HTTP callers cross a trust boundary, server-accepted marks MUST use a strictly typed allowlist (rejecting arbitrary raw HTML attributes or untrusted `javascript:` URLs).
3. **Syntax-free browser hydration (`@design-axioms/code/client`):** `hydrateCodeBlock(pre)` registers `@design-axioms/layout/inline` in `mode: "monospace"` (automatically disposing any prior registration when dynamic tabs or live panes replace content), wraps in `<axiomatic-scroll>` when present, and binds `<axm-popover>` (from [RFC 0004](0004-web-native-elements.md)) to `[data-axm-inspect-key]` triggers by reading either the co-emitted static inspection payload or the container's `data-axm-inspect-url` endpoint. When embedded inside Shadow-DOM instruments such as `<axm-prose>`'s `renderSource` hook ([RFC 0005](0005-axiomatic-instruments.md)), the host adapter adopts `@design-axioms/code/styles.css` into that shadow root and owns hydration/disposal on re-render. Resizing a pane or toggling Light/Dark/High Contrast/Forced Colors requires zero re-fetches and zero re-parsing.

## Drawbacks

Introducing `design-axioms/axiomatic-code` adds another repository and published package to coordinate within `design-axioms/`, alongside `@design-axioms/instruments` ([RFC 0005](0005-axiomatic-instruments.md)) and `@design-axioms/elements` ([RFC 0004](0004-web-native-elements.md)). Migrating Typebook from its internal `code-reflow/` modules to `@design-axioms/code` and wiring its unclipped type-inspector views through per-line `LineDoc` reflow will also require a focused integration pass in `vercel-labs/typebook` (with Typebook retaining its TypeScript `TypeChecker` provider initially until a second typed language exercises the shared interface).

Tier 1 (TextMate + `language-configuration.json`) has real structural ceilings. Because Oniguruma grammars are line-oriented and vary in how consistently they scope punctuation, Tier 1 cannot reliably parse multi-line constructs or disambiguate context-sensitive syntax (such as `<` in Rust or C++ generics when a grammar omits `punctuation.*.angle`). Relying on Tier 2 (Tree-sitter) to close those gaps means server and build environments that want Tier 2 must host precompiled `.wasm` binaries (and accept WASM cold-start latency on serverless functions, mitigated by module caching and content-hashed HTML responses).

Finally, serving dynamic meta-tools through a cached server API introduces a network hop on cache miss compared to a hypothetical all-in-browser highlighter. Although resizing and theme changes stay purely local once the HTML arrives, offline-only browser apps without a local server or build step will only have Tier 0 unless they bundle a specific grammar explicitly.

## Rationale and Alternatives

### Alternative 1: Put Code Reflow Inside `@design-axioms/instruments` (RFC 0005)

Folding `@design-axioms/code` into `@design-axioms/instruments` as `/code` subpaths would keep every reading and inspection surface in one repository and avoid creating a new package.

The force that tips toward a sibling package is dependency and release gravity. `@design-axioms/instruments` is a lightweight UI package (`lit` + pure JS/CSS) targeting Next.js/Tailwind dashboards and static docs that want `<axm-json>`, `<axm-prose>`, token pills, and `<axm-specimen>`. Code ingestion pulls in Shiki/Oniguruma WASM, `web-tree-sitter` WASM, grammar registries, server cache handlers, and compiler integrations (TypeScript, `rustdoc` JSON, LSP). Keeping those behind `@design-axioms/code` lets `@design-axioms/instruments` stay small and browser-first while `@design-axioms/code` evolves its grammar and compiler adapters on its own cadence. `<axm-prose>` can still accept `renderCodeBlock` via its existing `renderSource` callback without coupling the two packages.

### Alternative 2: Compile `.tmLanguage.json` Deterministically Into Tree-sitter

If `.tmLanguage.json` were simply a noisier subset of Tree-sitter, we could write one build-time compiler from TextMate grammars to Tree-sitter and unify Tier 1 and Tier 2 into a single parser engine.

In practice, that equivalence breaks down. TextMate grammars rely on Oniguruma regular expressions with backreferences, lookarounds, line-by-line `begin`/`end` stateful stacks, and ordered first-match priority, none of which map cleanly onto Tree-sitter's GLR grammar formalism (which itself needs custom C `scanner.c` code in 79% of top languages). Lowering both TextMate + `language-configuration.json` and Tree-sitter CSTs into the same tiny `LineDoc` IR achieves the same goal (one downstream renderer and zero per-language code) without pretending the two front-ends are isomorphic.

### Alternative 3: Run Tree-sitter WASM Directly in the Browser

Bundling `web-tree-sitter` and per-language `.wasm` grammars in client JS would eliminate the cached server API for dynamic meta-tools and let browsers parse arbitrary pasted code locally.

Two constraints argue against browser-side parsing. First, loading Oniguruma or Tree-sitter WASM plus 200 KB to 2 MB per language grammar violates Axiomatic's zero-JS static baseline and slows initial paint on documentation sites like `axioms.design` and Typebook. Second, dynamic meta-tools in our ecosystem (`workbench`, `locald-dashboard`, `cut-studio`) already run beside a local daemon or serverless backend where Node/WASM execution and content-hash caching are trivial. Putting the renderer in one server/build pipeline avoids maintaining two parser environments while keeping browser reflow instant.

### Alternative 4: Expand Hand-Written Per-Language Scanners (Typebook's `ts-groups.ts`)

Writing dedicated scanners for the top 8 to 10 languages (TS, HTML, CSS, Rust, Python, JSON, YAML, SQL, Bash) would give tight control over formatting aesthetics without loading `language-configuration.json` or Tree-sitter queries.

The cost is permanent maintenance and zero day-1 coverage. Every new syntax feature in Rust, TypeScript, CSS, or Python requires scanner updates, and every brand-new language starts completely broken. Ingesting existing VS Code and Tree-sitter artifacts turns the entire editor ecosystem into our parser maintenance layer, while still leaving room for targeted AST-shape refinements in Tier 2 if a real formatting flaw shows up.

### Doing Nothing

Doing nothing leaves Typebook's `LineDoc` IR stuck on one hand-written TypeScript scanner and leaves unclipped type-inspector signatures falling back to `overflow-wrap: anywhere`, leaves `axioms-site` maintaining a parallel site-local snippet pipeline, and forces every new Axiomatic app or documentation site to either suffer horizontal code overflow or reinvent syntax-aware wrapping.

## Prior Art

Within our own repositories, this proposal directly synthesizes three existing threads: `vercel-labs/typebook`'s compiler-neutral `LineDoc` IR (`code-reflow/doc.ts`), `renderReflowLines` Layer-1 `.wl-l` + Layer-2 inline-Switcher pipeline (`code-reflow/render.ts`), and `InspectionContent` progressive type expansion (`shared/type-inspector/content.ts`); `@design-axioms/layout/inline`'s `InlineSwitcher` and `<axiomatic-scroll>` primitives; and the exploratory Tier-1 TextMate + `language-configuration.json` prototype on `feat/elements-playable-lab`.

Outside Axiomatic, the layout algebra descends from Philip Wadler's *A Prettier Printer* (1998), Christian Lindig's *Strictly Pretty* (2000), and Prettier's `Doc` IR, adapted here so breaking runs live in the browser against actual container width rather than once at a fixed 80-column print width. On the ingestion side, Shiki demonstrated that VS Code's TextMate grammar corpus can power build-time highlighting across 300+ languages with dual-theme CSS variables, while Neovim (`nvim-treesitter`) and Zed standardized `.scm` query conventions (`highlights.scm`, `indents.scm`, `injections.scm`, plus Zed's per-language `brackets.scm`) that let editors derive structural behavior from third-party grammars without language-specific code. Twoslash and `rustdoc` JSON established the pattern of precomputing compiler type hover and definition metadata at build time rather than running language servers in the browser.

## Unresolved Questions

### Generic Tree-sitter CST to `LineDoc` Lowering *(Resolved at Stage 1→2)*

The clean-room Tier-2 spike validated one zero-language-branch CST lowerer across 9 languages (`TypeScript`, `Rust`, `Python`, `HTML`, `CSS`, `Elixir`, `Bash`, `Apple Pkl`, `GritQL`) without requiring `indents.scm` or `brackets.scm`, settling the CST-shape-first lowering rule, explicit `offsetEncoding: "utf16" | "utf8"`, and `web-tree-sitter`/`.wasm` ABI pinning in the Tier 2 Reference-Level section above. Remaining Stage 2 polish covers optional `where`-header grouping for narrow function signatures and packaging precompiled `.wasm` grammar bundles for Tree-sitter-only languages.

### Non-Brace Vertical Clauses Across Second-Language Compilers

The interactive RFC 0006 lab (`/code/` in `axioms-site`) validated the adaptive compiler-newline policy across real TypeScript 7 hovers from Typebook (`openEnvelope` v0–v2, `describe`, `output<T>`, and `conversationConfiguration`'s `scripted` union), confirming that bottom-up single-member `{ ... }` collapsing solves single-field wrapper bloat without flattening multi-member schemas. During Stage 2, when we add a second typed provider (Rust via `rustdoc` JSON / `rust-analyzer`), we should verify whether non-brace vertical compiler constructs — specifically multi-predicate Rust `where` clauses and multi-line tuple variants — need any companion rule in `normalizeCompilerDisplay()` or already render cleanly from compiler hardlines + per-line `LineDoc`.

### Typed Provider Demand-Loading and Serialization Boundary

Deep TypeScript and Rust types can expand into megabytes of JSON if materialized eagerly for every identifier on a documentation page. Typebook solves this via `InspectionContinuationAddress` (`next: string | null`) for on-demand deeper expansion. During Stage 2, we need to verify that `CodeTypeProvider.inspect(at, level)` maps cleanly onto all three target backends without leaking compiler internals:

1. TypeScript's `TypeChecker` (kept inside Typebook initially, then extracted once validated against a second compiler).
2. Rust via `rustdoc` JSON (static crate documentation) and `rust-analyzer` (source snippets).
3. Generic LSP (`textDocument/hover` + `textDocument/definition`) as the zero-customization 1-view floor for any language with a language server.

### Metric-Neutral Inline Decorations vs. Local Advance in `@design-axioms/layout`

Our distilled `axioms-site` implementation makes `.code-pill` metric-neutral (net `0px` horizontal advance via balanced `padding-inline` + negative `margin-inline`, preserving monospace font metrics) so Layout's monospace ruler needs zero per-line width deductions. If a future consumer genuinely requires padded badges or inline icons that advance horizontal width inside a monospace code line, that extra advance must be accounted for locally inside `@design-axioms/layout/inline`'s group and suffix calculations rather than deducted across an entire authored line.

### Cached Server API Packaging, Trust Boundary, and Invalidation

Dynamic meta-tools (`workbench`, `locald-dashboard`, `cut-studio`) run on heterogeneous stacks (Node/Hono, Next.js Route Handlers, Vite dev middleware). During Stage 2 prototyping, we will settle the minimal Web Standards `(Request) => Promise<Response>` handler signature in `@design-axioms/code/server`, its full cache-key contract (covering source, language, grammar/config versions, theme, marks, type context, and renderer version), the strictly typed allowlist for HTTP-supplied `DocMark` kinds, and its bounded LRU memory policy.

## Future Possibilities

Once `@design-axioms/code` ships and powers both `axioms-site` and `vercel-labs/typebook`, three natural extensions build directly on the same IR. First, Typebook can pair `@design-axioms/code`'s Tier-1/Tier-2 ingestion with a generic LSP Tier-3 adapter so any newly launched language with a VS Code or Zed extension gets an interactive, adaptive documentation site in minutes. Second, unified code diff views can compose `LineDoc` lines with `<axm-prose>` and `<axm-json>` from [RFC 0005](0005-axiomatic-instruments.md) under the same `--axm-*` token contract. Third, `@design-axioms/devtools` ([RFC 0003](0003-feature-flags-and-devtools.md)) can add an automated audit check verifying that every rendered code block preserves canonical Copy fidelity and exhibits zero unintended horizontal overflow across viewport widths.



# Axiomatic: Building on the Web's Portable Semantics

HTML (especially paired with CSS and ARIA) is humanity's best effort to create a single set of portable semantics for content and interaction in computing.

Native UI toolkits are designed for one operating system, one input model, and one set of visual conventions. The web had to solve a harder problem from the beginning: describe what an interface means once, and let browsers, operating systems, and assistive technologies project it onto every screen, preference regime, and input device.

That makes the web far more than a deployment target, and certainly not a consolation prize where we port desktop or mobile toolkits into JavaScript. It is already the best system in the world for describing content and interaction semantically.

Yet when teams build real applications on the web, they keep falling off that foundation.

You pick a palette that looks crisp on your monitor, then switch to dark mode and watch a subtle border vanish.

You tune a card layout at three viewport widths, then a user bumps their default font size or opens a split pane and the action bar breaks.

You build a custom popover and wire up `Escape`, only to learn later that `Escape` while typing Japanese closes the whole dialog instead of the input-method menu, or that Android's Back button leaves the page altogether. Or you add list reordering and find that clicking a boundary button drops keyboard focus back to the top of the document.

Those look like separate bugs: a contrast slip here, a responsive quirk there, an accessibility ticket at the end of a sprint.

They are not. They are what happens when the web leaves a gap between raw primitives and real application design, and teams fill that gap by abandoning portable semantics and authoring outputs one permutation at a time.

The web already gave computing its universal language for meaning and interaction. What it has never had, in one coherent place, is a practical semantic system you can actually use to build real websites on top of that foundation: one that covers color, layout, and interaction without forcing you to throw the web's universality away the moment your UI gets complicated.

That is what Axiomatic is. You describe surfaces, groups, and user intent in one unified model, and everything you build targets the portable semantics the web already knows how to project everywhere.

---

## Composition Doesn't Stop at Your Component Tree

Good software systems preserve invariants under composition. When you drop a card into a sidebar, or nest an action group inside a panel, you should not have to re-audit every color pair, recalculate every margin, or re-wire every focus transition by hand.

The system should know what needs to remain true: that text stays legible against its surface, that related items stay visually bound together as space tightens, and that opening and dismissing a task returns you to where you left off. Those guarantees should hold automatically without asking the author to juggle them on every screen.

On the web, composition goes one step further than most design systems acknowledge. Your interface does not only compose with the other components in your repository.

It composes with the user's environment.

Someone may read your page in bright sunlight, in dark mode, with increased contrast, or in Windows Forced Colors. They may navigate with a mouse, a keyboard, a screen reader, a game controller, voice commands, a switch device, a touch keyboard with a CJK input method, or gaze and pinch on a headset.

They may live with low vision, color-vision deficiency, essential tremor, or ADHD. Or they may simply be tired, holding a phone in one hand, or working in a cramped window at the end of a long day.

Accessibility is often taught as a specialized checklist for screen readers, bolted on after the "real" design is finished. In practice, accessibility and everyday usability live on the same spectrum. What feels like a minor annoyance when you are rested at a large desktop monitor becomes a wall when you are using another modality or carrying higher cognitive load.

When an interface hardcodes assumptions about a single "normal" user (hover-only controls, hand-picked colors that ignore system contrast, `<div>` widgets that only answer mouse clicks), it is rarely out of malice. It simply fails to imagine anyone outside that narrow frame.

Building interfaces that belong on the web means designing so they work well for everybody, regardless of how they interact with the page. And it means making that happen *for free* when authors use the system in the usual way, rather than asking developers to eat their accessibility vegetables on every component.

---

## Act Two of the Extensible Web

More than a decade ago, the [Extensible Web Manifesto](https://extensiblewebmanifesto.org/) argued that the web was stuck in a bad cycle. Because browsers shipped rigid, high-level features without exposing the lower-level primitives underneath, library authors had little choice but to rebuild entire layers of the platform in JavaScript.

The manifesto proposed a different division of labor: expose real, composable primitives in the browser, let libraries experiment on top of them to prove out the cow-paths, and then let browsers pave those paths so library code could shrink rather than grow forever.

That first act worked better than many of us expected. Over the past several years, browsers have paved a remarkable stretch of those cow-paths into Baseline platform primitives:

- Perceptual color math (`oklch()`), polarity switching (`light-dark()`), typed custom properties (`@property`), cascade layers (`@layer`), and user-preference queries (`prefers-contrast`, `forced-colors`, `prefers-reduced-motion`).
- Intrinsic sizing, container queries, `gap`, and `subgrid`.
- Native top-layer modal and non-modal surfaces (`<dialog>`, `popover="auto"`), `inert`, and standard form controls that every engine maps directly to platform accessibility APIs.

The next wave of primitives is landing across engines right now: CSS Anchor Positioning, declarative invokers, `CloseWatcher`, and atomic DOM moves (`moveBefore()`).

Yet much of modern UI engineering still behaves as though it is 2014. We keep shipping custom color engines, viewport breakpoint tables, overlay managers, and focus traps in JavaScript. That maintains a parallel universe that drifts out of sync with the browser and breaks whenever a user brings a modality the library never simulated.

Axiomatic is an attempt to live in Act Two: **stop re-implementing the platform out of habit, and design directly on the primitives the web now provides.**

Give the browser first claim on every job it already knows how to do, and hold our own abstractions to a clear standard wherever genuine gaps remain.

---

## Seven Principles

These principles guide what Axiomatic builds across Color, Layout, and Interaction. They are meant to be sharp enough to settle real design disagreements, including telling us when *not* to write a library.

### 1. Describe relationships, not every combination

An author already knows which elements belong together, which surface carries an action, and what verb a control performs. You should not have to translate that understanding into dozens of static hex codes, arbitrary viewport breakpoints, or device-specific event listeners.

Declare the relationships instead: surfaces and text grades, nested groups, semantic controls. Let perceptual contrast solve across themes, space adapt to content and available room, and the browser project user intent across every input device. Save preference queries like `prefers-contrast`, `forced-colors`, and `any-pointer` for adapting to real human context, not for guessing container widths or hiding actions.

### 2. Stop overriding what the browser already gets right

Native HTML elements and CSS mechanisms encode years of cross-device behavior: keyboard activation, IME composition guards, top-layer stacking, conditional focus restoration, form participation, and system colors under Forced Colors. Start from the native default and stay out of its way.

Attaching a manual `Escape` handler to a native dialog or popover does not add safety. It cancels input-method menus out from under people typing CJK text, ignores Android Back and Xbox B, and races the browser's own close algorithm. Bolting blanket focus restoration onto every popover close breaks pointer light-dismiss, where the browser deliberately leaves focus where the user clicked.

### 3. Don't lose the user's place when the UI moves

Interfaces shift constantly while someone is using them. Themes invert, containers narrow, overflow panels open, lists reorder, and content updates asynchronously.

Those shifts should preserve the user's place (element identity, keyboard focus, text selection, scroll position, and in-progress text entry) instead of tearing down subtrees and making the person find their way back. When a change genuinely removes or disables the control someone is standing on, like an overflow button disappearing as a toolbar widens or a Move Up button hitting the top of a list, that operation owns handing focus forward cleanly.

### 4. Let people look around before they commit

With a mouse, your eyes scan a list or toolbar for free, and only a click commits an action. With a keyboard, screen reader, switch device, or game controller, moving focus *is* how you look around.

Moving attention across choices must stay safe and reversible. Never navigate, submit, or trigger an irreversible write simply because an element received focus, and even when arrow keys change a local selection (as in a radio group), keep that change local and harmless.

### 5. Color, layout, and interaction share the same pixels

Individual design primitives are easy to make look clean in isolation. Real bugs live at the seams where independent decisions collide.

A row that collapses into a column still needs spacing, borders, and surface contrast to keep group boundaries unmistakable. A card elevation built only from `box-shadow` vanishes under Windows Forced Colors unless a real border carries the edge. A sticky header swallows focus and fragment targets unless scroll margins account for it, and hover or simulation styles break user accessibility preferences whenever accidental CSS specificity lets them win.

### 6. Not every pillar should be a JavaScript library

A unified philosophy does not require every domain to ship the same shape of JavaScript library. One of the easiest traps in systems design is forcing symmetry at the package level when the underlying domains have completely different relationships to the browser.

The dividing line is simple: **introduce relational abstractions for cross-element invariants the platform cannot express natively** (contrast budgets across surfaces, hierarchical spacing across nested groups), **not as wrappers around single elements the browser already models faithfully.**

The same line rules out the opposite mistake. A library that rebuilds a control, an overlay, or a focus model the browser already has is a shadow platform, however small it starts: it grows its own API and its own state, and it breaks in every modality it never simulated. Axiomatic ships none.

One narrow kind of runtime code is different: a bridge for behavior the web has already settled and a single engine has yet to ship. A bridge has to pass four tests, and failing any one of them makes it a widget runtime:

- **Converged.** The behavior is specified, or ships natively in at least two engines, and the holdout is a tracked engine bug. We never bridge toward behavior we wish the platform had.
- **Domain-blind.** The trigger is a predicate over DOM and geometry, nothing more. The bridge has no widget API, holds no application state, and never decides what the app means or where the user goes next.
- **Composable.** It runs the same predicate in every engine, writes only standard markup, and yields to anything the author wrote. Ordinary HTML and CSS around it behave as if it were not there.
- **Sunsettable.** When the holdout ships, we delete the bridge and no author changes a line.

Keyboard-focusable scrollers are the worked example. Chromium and Firefox put an overflowing scroll container in the Tab order when nothing inside it can take focus, so a keyboard user can always scroll it. WebKit does not yet ([bug 190870](https://bugs.webkit.org/show_bug.cgi?id=190870)), which leaves a wide table in Safari out of reach without a pointer. Layout's scroll container adds `tabindex="0"` exactly when its content overflows and no descendant is focusable, and removes it otherwise. It leaves an authored `tabindex` alone, invents no role or label, and goes away the day WebKit ships.

That is why Axiomatic's packages do not look alike. Color solves contrast math ahead of time into plain CSS with zero runtime JavaScript required for ordinary use. Layout ships a small runtime coordinator only where CSS cannot yet express intrinsic row-to-column switching and overflow admission atomically, plus that one bridge, and both are built to shrink as the platform catches up. Interaction ships zero client runtime at all: copyable native HTML patterns paired with a read-only auditor that verifies rendered geometry and live behavior without getting between your markup and the browser.

### 7. Passing a DOM check doesn't prove it works

A web interface does not go straight from your code to a human being. It passes through HTML and DOM behavior, CSS geometry and preference regimes, each browser's accessibility API mappings, and finally real assistive technologies and hardware. Passing a check at one layer never proves what happens at the next: valid ARIA in the DOM does not guarantee how VoiceOver on iOS actually speaks it.

That demands two kinds of honesty. When a constraint cannot hold (a contrast budget that cannot be met, or a layout that cannot fit), the system says so loudly instead of quietly handing back broken output. And when we have not tested a behavior on real assistive technology or hardware, we say it is unverified instead of painting it green.

---

When an interface declares relationships through the web's own primitives, composition holds all the way out to the person on the other side of the screen. The work does not depend on predicting every device, preference, or assistive technology in advance, because the web's portable semantics were built to carry that projection from the start.

Principles are easiest to test with your own hands. The interactive Field Guide, platform-gap architecture notes, and package guides for Color, Layout, and Interaction let you push on these ideas directly: drag widths, flip contrast regimes, and inspect how one piece of markup projects across modalities.

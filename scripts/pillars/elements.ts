/**
 * Specimen builder for `/elements/specimen/index.html` (HTML: The Good Parts).
 *
 * Emits a clean, standalone, same-origin HTML document that works natively
 * even when opened with JavaScript disabled ("Open without scripts").
 * When hosted inside `/elements/`, the parent lab synchronizes theme/regime
 * state and observes focus/events strictly from outside the specimen's own
 * markup, or toggles individual controlled experiments.
 */
import fs from "node:fs";
import path from "node:path";
import { writeText } from "./io.ts";

export interface ServiceSeed {
  readonly id: string;
  readonly name: string;
  readonly status: string;
  readonly textLog: string;
  readonly rawLog: string;
}

export const SERVICE_SEEDS: ReadonlyArray<ServiceSeed> = [
  {
    id: "r1",
    name: "api",
    status: "Running · port 4100",
    textLog: "17:56:42  INFO  GET /health 200 OK (4ms)",
    rawLog:
      '{"ts":"17:56:42","lvl":"info","http":{"method":"GET","path":"/health","status":200,"ms":4}}',
  },
  {
    id: "r2",
    name: "workers",
    status: "Running · 4 queues",
    textLog: "17:56:44  INFO  Drained 18 jobs from billing-sync",
    rawLog:
      '{"ts":"17:56:44","lvl":"info","queue":{"name":"billing-sync","drained":18,"retries":0}}',
  },
  {
    id: "r3",
    name: "postgres",
    status: "Running · port 5432",
    textLog: "17:56:45  INFO  Checkpoint complete (0.12s, 3 buffers)",
    rawLog:
      '{"ts":"17:56:45","lvl":"info","checkpoint":{"sec":0.12,"buffers":3,"wal":"0/1A04C80"}}',
  },
];

function buildAllTwentyServices(): ServiceSeed[] {
  const extraNames = [
    "redis",
    "gateway",
    "auth",
    "search",
    "scheduler",
    "metrics",
    "webhooks",
    "mailer",
    "storage",
    "pdf-render",
    "indexer",
    "realtime",
    "flags",
    "billing",
    "audit-log",
    "cdn-purge",
    "edge-proxy",
  ];
  const rows: ServiceSeed[] = [...SERVICE_SEEDS];
  extraNames.forEach((name, idx) => {
    const n = idx + 4;
    const port = 4100 + n * 10;
    rows.push({
      id: `r${n}`,
      name,
      status: `Running · port ${port}`,
      textLog: `17:56:${String(40 + (n % 19)).padStart(2, "0")}  INFO  ${name} heartbeat ok (port ${port})`,
      rawLog: `{"ts":"17:56:${String(40 + (n % 19)).padStart(2, "0")}","lvl":"info","heartbeat":{"svc":"${name}","port":${port},"ok":true}}`,
    });
  });
  return rows;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderServiceRowHtml(
  svc: ServiceSeed,
  hiddenInitially: boolean,
): string {
  const id = svc.id;
  const name = escapeHtml(svc.name);
  const status = escapeHtml(svc.status);
  const textLog = escapeHtml(svc.textLog);
  const rawLog = escapeHtml(svc.rawLog);
  const hiddenAttr = hiddenInitially ? " data-extra-row hidden" : "";

  return `      <li class="service-row text-high border-decorative" id="${id}" data-row-id="${id}" data-service="${name}"${hiddenAttr}>
        <axiomatic-layout>
          <div class="service-row-top" data-axm="Switcher" data-axm-attachment="related">
            <div class="service-identity" data-axm-atom>
              <h3 id="${id}-name" class="text-strong">${name}</h3>
              <p class="service-status text-subtle">${status}</p>
            </div>

            <div class="service-controls" data-axm-atom="container">
              <!-- 1. Local preference: native radios inside <axm-choice> + inner Layout Switcher -->
              <axm-choice data-source-ref="choice">
                <fieldset>
                  <legend class="sr-only">Log format for ${name}</legend>
                  <axiomatic-layout>
                    <div class="choice-track" data-axm="Switcher" data-axm-attachment="fused">
                      <label data-axm-atom>
                        <input type="radio" name="format[${id}]" value="text" checked autocomplete="off">
                        <span>Text</span>
                      </label>
                      <label data-axm-atom>
                        <input type="radio" name="format[${id}]" value="json" autocomplete="off">
                        <span>JSON</span>
                      </label>
                    </div>
                  </axiomatic-layout>
                </fieldset>
              </axm-choice>

              <!-- 2. Repeated row popover: implicit invoker anchor + logical flip -->
              <axm-popover data-source-ref="popover">
                <button type="button" id="${id}-actions-trigger" popovertarget="${id}-actions" class="surface-action text-high">
                  ${name} actions
                </button>
                <div id="${id}-actions" popover="auto"
                     class="surface-card text-strong">
                  <ul role="list">
                    <li><a class="text-link" href="#${id}-logs">View logs</a></li>
                    <li><button type="button" command="show-modal" commandfor="${id}-rename">Rename service</button></li>
                    <li><button type="button" data-action="download" data-service="${name}">Download JSON</button></li>
                  </ul>
                </div>
              </axm-popover>
            </div>
          </div>
        </axiomatic-layout>

        <div class="service-logs text-subtle" id="${id}-logs" tabindex="-1">
          <pre data-log="text">${textLog}</pre>
          <pre data-log="json">${rawLog}</pre>
        </div>

        <!-- 3. Blocking modal task: native <dialog> (no wrapper needed) -->
        <dialog id="${id}-rename" closedby="closerequest" aria-labelledby="${id}-rename-title"
                class="surface-card text-strong" data-source-ref="dialog">
          <form method="dialog" data-rename-form>
            <h2 id="${id}-rename-title" class="text-strong">Rename ${name}</h2>
            <p class="dialog-note text-subtle">Outside clicks will not close this draft. Press Escape or Cancel to dismiss.</p>
            <div>
              <label for="${id}-rename-input">Service name</label>
              <input id="${id}-rename-input" name="name" type="text" value="${name}" required autofocus autocomplete="off">
            </div>
            <div class="dialog-actions">
              <button type="submit" class="surface-action text-high">Save</button>
              <button type="button" command="request-close" commandfor="${id}-rename">Cancel</button>
            </div>
          </form>
        </dialog>
      </li>`;
}

/**
 * Stages the standalone, script-optional specimen document at
 * `.assembled/passthrough/elements/specimen/index.html` (served at
 * `/elements/specimen/index.html`).
 */
export function stageElementsSpecimen(root: string, assembled: string): void {
  const services = buildAllTwentyServices();
  const rowsHtml = services
    .map((svc, i) => renderServiceRowHtml(svc, i >= 3))
    .join("\n");

  const specimenHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>HTML: The Good Parts · Standalone HTML Specimen</title>
  <link rel="stylesheet" href="../../assets/color.css" />
  <link rel="stylesheet" href="../../assets/elements-specimen.css" />
</head>
<body class="surface-page text-high hue-brand">
  <main class="specimen-app">
    <header class="specimen-bar">
      <div class="specimen-bar-title">
        <span class="specimen-kicker text-subtle">SERVICES</span>
        <span class="specimen-count text-subtle" id="row-count-readout">3 services visible</span>
      </div>
      <search class="specimen-search">
        <label for="filter-services" class="sr-only">Filter services</label>
        <input id="filter-services" type="search" placeholder="Filter services…" autocomplete="off" />
      </search>
    </header>

    <ul class="service-list" id="service-list" role="list">
${rowsHtml}
    </ul>

    <p class="specimen-status text-subtle" role="status" id="specimen-status" aria-live="polite"></p>
  </main>

  <div class="lens-overlay" id="specimen-lens-overlay" popover="manual" aria-hidden="true"></div>

  <script type="module" src="../../assets/elements-specimen.js"></script>
</body>
</html>
`;

  const outDir = path.join(assembled, "passthrough", "elements", "specimen");
  fs.mkdirSync(outDir, { recursive: true });
  writeText(path.join(outDir, "index.html"), specimenHtml);

  // Also emit a genuinely zero-script copy so "Open without scripts" loads
  // pure HTML + CSS with zero <script> tags anywhere in the document.
  const noScriptHtml = specimenHtml.replace(
    /\s*<script type="module" src="\.\.\/\.\.\/assets\/elements-specimen\.js"><\/script>\n/,
    "\n",
  );
  writeText(path.join(outDir, "no-script.html"), noScriptHtml);

  void root;
}

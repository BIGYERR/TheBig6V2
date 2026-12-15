// The e2e runner. It runs inside the runner container (npm run e2e starts it; see launch.ts) and shares the backend
// container's network, so the backend is at http://127.0.0.1:3000, the same secure localhost origin a dev server has.
//
// Two surfaces, the collage's two bands:
//   WEBSITE  the public site the backend serves at /, full height at a desktop and a phone viewport, and the pages it
//            links to on the same host (pages.ts).
//   ADMIN    the staff admin the backend serves at /admin/: the login, every section after signing in, and the
//            signed out screen, full height at desktop width (pages.ts).
// The app's five journeys and their parity against the single-file page went with the old app at the delete step; the
// Expo app's journeys are the Maestro flows (tests/maestro), which CI's native (Expo) job runs.
//
// Writes to E2E_REPORT_DIR (default e2e/report):
//   index.html    the report, self-contained: every screenshot is embedded, nothing else is referenced
//   collage.png   every screen on one labelled image in two titled bands, numbered as in the report
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import type { Browser } from 'puppeteer';
import { TIMEZONE, openPage, settle } from './browser.ts';
import { pngSize, renderCollage, shutBrowser } from './collage.ts';
import type { CollageBand } from './collage.ts';
import { DESKTOP, EXPECTED_STATUS, PAGE_JOURNEYS, PHONE, viewportLabel } from './pages.ts';
import type { FlowState, PageJourney } from './pages.ts';
import { externalRefs, renderReport } from './report.ts';
import type { CollageInfo, PageBand, PageStepResult, RunReport, TargetResult } from './types.ts';
import { BAND_PREFIX, pageLabel } from './types.ts';
import { semver } from '@ia/core';

const E2E = dirname(fileURLToPath(import.meta.url));
const REPORT = process.env['E2E_REPORT_DIR'] ?? join(E2E, 'report');
const BACKEND = (process.env['E2E_BACKEND_URL'] ?? 'http://127.0.0.1:3000').replace(/\/$/, '');
/** E2E_ONLY=website-phone,admin runs just those journeys; step numbers stay those of the full suite. */
const ONLY = (process.env['E2E_ONLY'] ?? '').split(',').map((s) => s.trim()).filter(Boolean);

/** Chrome flags for repeatable pixels: two renders of the same page can otherwise differ at the edges of layers. */
const DETERMINISTIC_RENDERING = [
  '--force-color-profile=srgb',
  '--disable-lcd-text',
  '--disable-partial-raster',
  '--run-all-compositor-stages-before-draw',
  '--disable-threaded-animation',
  '--disable-threaded-scrolling',
  '--disable-checker-imaging',
];

const message = (err: unknown): string => (err instanceof Error ? err.message : String(err));
const notRun = (): TargetResult => ({ status: 'skipped', problems: [], warnings: [] });

/**
 * Runs one website or admin journey in a fresh browser context at its own viewport, on the real clock. After each
 * step, the page it shows must have answered 200; then the whole page is photographed, top to bottom. A failed step
 * stops the rest of its journey, never another journey.
 */
async function runPageJourney(browser: Browser, journey: PageJourney, results: PageStepResult[]): Promise<string[]> {
  const { context, page, problems, warnings, blocked, documents } = await openPage(browser, {
    viewport: journey.viewport,
    origin: BACKEND,
    expected: EXPECTED_STATUS,
  });
  // The site fades sections in as they scroll into view; asked for reduced motion it shows them at once, so the one
  // full-page screenshot has every section in it.
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const state: FlowState = { base: BACKEND };
  let broken = false;
  for (const [i, step] of journey.steps.entries()) {
    const s = results[i]!;
    const r = s.result;
    if (broken) continue;
    const seenProblems = problems.length;
    const seenWarnings = warnings.length;
    const started = performance.now();
    try {
      await step.run(page, state);
      const doc = documents.at(-1);
      if (!doc) throw new Error('no page was loaded');
      if (doc.status !== 200) throw new Error(`${doc.url} answered ${doc.status}, not 200`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await settle(page);
    } catch (err) {
      r.error = message(err);
    }
    try {
      r.png = await page.screenshot({ type: 'png', fullPage: true });
    } catch (err) {
      r.error ??= `the screenshot failed: ${message(err)}`;
    }
    s.url = page.url();
    r.ms = Math.round(performance.now() - started);
    r.problems = problems.slice(seenProblems);
    r.warnings = warnings.slice(seenWarnings);
    r.status = r.error || r.problems.length ? 'fail' : 'pass';
    s.ok = r.status === 'pass';
    broken = !s.ok;
  }
  await context.close();
  return blocked;
}

/** Prints one line per step: its verdict, viewport, the page's full size, and why it failed. */
function judgePages(pages: PageStepResult[]): void {
  for (const s of pages) {
    const r = s.result;
    const size = r.png ? pngSize(r.png) : null;
    const why = r.error ?? r.problems[0] ?? (r.status === 'skipped' ? 'not run: an earlier step failed' : '');
    console.log(`  ${s.ok ? 'PASS' : 'FAIL'} #${pageLabel(s)} ${s.journeyId}/${s.id}  ${s.viewport}${size ? `, full page ${size.width}×${size.height}` : ''}${why ? `  ${why}` : ''}`);
  }
}

/** "4/4", how many of `items` passed. */
const tally = (items: { ok: boolean }[]): string => `${items.filter((s) => s.ok).length}/${items.length}`;

async function main(): Promise<number> {
  const t0 = performance.now();
  mkdirSync(REPORT, { recursive: true });
  for (const f of ['index.html', 'collage.png']) rmSync(join(REPORT, f), { force: true });

  // The old page the backend serves at /app/, frozen at its last build: its version, read by @ia/core's semver.
  const served = await (await fetch(BACKEND + '/app/')).text();
  const version = /<meta name="ia-version"/.test(served) ? String(semver.fromHtml(served)) : 'unknown';

  // Chrome's sandbox needs kernel namespaces that Docker's default profile withholds. The container is the boundary
  // here, and the browser only ever loads the backend's pages and their web font.
  const launchChrome = (): Promise<Browser> => puppeteer.launch({ headless: true, args: ['--no-sandbox', ...DETERMINISTIC_RENDERING] });
  const browser = await launchChrome();
  try {
    const browserVersion = await browser.version();
    const every = PAGE_JOURNEYS.map((j) => j.id);
    const unknown = ONLY.filter((id) => !every.includes(id));
    if (unknown.length) throw new Error(`E2E_ONLY names no journey: ${unknown.join(', ')} (journeys: ${every.join(', ')})`);
    // Steps are numbered within their band (W01, A01), counting every journey so E2E_ONLY keeps them.
    const pageJourneys = new Map<PageJourney, PageStepResult[]>();
    const pages: PageStepResult[] = [];
    const counted: Record<PageBand, number> = { website: 0, admin: 0 };
    for (const journey of PAGE_JOURNEYS) {
      const first = counted[journey.band];
      counted[journey.band] += journey.steps.length;
      if (ONLY.length && !ONLY.includes(journey.id)) continue;
      const own = journey.steps.map((s, i) => ({
        band: journey.band,
        n: first + i + 1,
        journeyId: journey.id,
        journey: journey.name,
        id: s.id,
        page: s.page,
        viewport: viewportLabel(journey.viewport),
        result: notRun(),
        ok: false,
      }));
      pageJourneys.set(journey, own);
      pages.push(...own);
    }
    const blocked: string[] = [];
    for (const [journey, results] of pageJourneys) {
      console.log(`e2e: ${journey.band} at ${BACKEND}: ${journey.name} (${viewportLabel(journey.viewport)})`);
      blocked.push(...(await runPageJourney(browser, journey, results)));
    }
    judgePages(pages);
    const passed = pages.filter((s) => s.ok).length;
    const total = pages.length;
    const website = pages.filter((s) => s.band === 'website');
    const admin = pages.filter((s) => s.band === 'admin');
    const byBand = `website ${tally(website)}, admin ${tally(admin)}`;
    const ranAt = new Date().toISOString();

    // Every journey is done, so their Chrome goes before the collage is drawn: the collage opens its own (collage.ts,
    // CAPTURE_TRIES), and nothing after this line needs the first one.
    await shutBrowser(browser);
    let collage: CollageInfo | null = null;
    let collageError: string | null = null;
    try {
      const pageTiles = (band: PageStepResult[]) =>
        band.map((s) => ({
          n: s.n,
          prefix: BAND_PREFIX[s.band],
          id: `${s.journeyId}/${s.id}`,
          title: s.page,
          status: s.ok ? ('pass' as const) : s.result.status === 'skipped' ? ('skipped' as const) : ('fail' as const),
          png: s.result.png,
        }));
      const all: CollageBand[] = [
        {
          title: 'WEBSITE',
          subtitle: `the public site at / and the pages it links to, full height · desktop ${viewportLabel(DESKTOP)}, phone ${viewportLabel(PHONE)} · served by the backend`,
          // A full-height page is drawn at its native size up to this tall; a longer one is scaled down to fit.
          box: { width: DESKTOP.width, height: 14000 },
          missing: { width: DESKTOP.width, height: DESKTOP.height },
          // A phone page is 393 wide; its label gets room for the whole title and its PASS or FAIL chip.
          labelMin: 1100,
          tiles: pageTiles(website),
        },
        {
          title: 'ADMIN',
          subtitle: `the staff admin at /admin/: login, every section, signed out · full height · ${viewportLabel(DESKTOP)}`,
          box: { width: DESKTOP.width, height: 4000 },
          missing: { width: DESKTOP.width, height: DESKTOP.height },
          tiles: pageTiles(admin),
        },
      ];
      const bands = all.filter((b) => b.tiles.length);
      const subtitle = `/app/ ${semver.tag(version)} · ${passed}/${total} steps passed: ${byBand} · ${ranAt.slice(0, 16).replace('T', ' ')} UTC`;
      const { png, layout } = await renderCollage(launchChrome, bands, { title: 'IRON ASYLUM e2e screens', subtitle });
      writeFileSync(join(REPORT, 'collage.png'), png);
      collage = {
        file: 'collage.png',
        width: layout.width,
        height: layout.height,
        screens: bands.reduce((n, b) => n + b.tiles.length, 0),
        bands: bands.map((b) => ({ title: b.title, screens: b.tiles.length })),
      };
    } catch (err) {
      collageError = message(err);
      console.error(`e2e: the collage failed: ${collageError}`);
    }

    const report: RunReport = {
      ok: pages.every((s) => s.ok) && !collageError,
      pages,
      version,
      backendUrl: BACKEND,
      browserVersion,
      timezone: TIMEZONE,
      blocked,
      ranAt,
      durationMs: performance.now() - t0,
      collage,
    };
    const html = renderReport(report);
    const external = externalRefs(html);
    if (external.length) throw new Error(`the report is not self-contained; it references ${external.slice(0, 5).join(', ')}`);
    writeFileSync(join(REPORT, 'index.html'), html);
    const mb = (bytes: number) => (bytes / 1e6).toFixed(1);
    console.log(`e2e: ${passed}/${total} steps passed (${byBand}); report index.html (${mb(Buffer.byteLength(html))} MB)` +
      (collage ? `, collage.png ${collage.width}×${collage.height}` : ''));
    return report.ok ? 0 : 1;
  } finally {
    if (browser.connected) await shutBrowser(browser);
  }
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (err: unknown) => {
    console.error(`e2e: ${message(err)}`);
    process.exitCode = 1;
  },
);

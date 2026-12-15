// The shapes one e2e run produces. run.ts fills them; report.ts and collage.ts only read them.

export type Status = 'pass' | 'fail' | 'skipped';

/** One step's outcome: its checks, its screenshot and what went wrong on the way. */
export interface TargetResult {
  status: Status;
  error?: string;
  /** The screenshot, PNG bytes. Absent when the step never ran or the capture failed. */
  png?: Uint8Array;
  ms?: number;
  problems: string[];
  warnings: string[];
}

/** The collage's two bands, top to bottom, and the report's sections in the same order. */
export type PageBand = 'website' | 'admin';

/** The letter before a step number in its band's labels: W01, A03. */
export const BAND_PREFIX: Record<PageBand, string> = { website: 'W', admin: 'A' };

/**
 * One step of a journey: a website or admin page, as the backend serves it. It stands on its own checks and one
 * screenshot of the whole page, top to bottom.
 */
export interface PageStepResult {
  band: PageBand;
  /** 1-based within its band, the number its label prints after the band's letter ("W02"). */
  n: number;
  journeyId: string;
  journey: string;
  id: string;
  page: string;
  /** The viewport the page was drawn at, as the labels print it: "1440×900 @1x". */
  viewport: string;
  /** The address the screenshot shows. */
  url?: string;
  result: TargetResult;
  ok: boolean;
}

export interface Viewport {
  width: number;
  height: number;
  deviceScaleFactor: number;
  isMobile: boolean;
  hasTouch: boolean;
}

export interface CollageInfo {
  file: string;
  width: number;
  height: number;
  screens: number;
  /** Each band's title and how many screens it holds, top to bottom. */
  bands?: { title: string; screens: number }[];
}

export interface RunReport {
  ok: boolean;
  /** The website and admin steps, in band order. */
  pages: PageStepResult[];
  /** The version of the old page the backend serves at /app/ (frozen since the delete step). */
  version: string;
  /** Where the backend (website, admin, and the old page at /app/) was reached. */
  backendUrl: string;
  browserVersion: string;
  timezone: string;
  blocked: string[];
  ranAt: string;
  durationMs: number;
  collage: CollageInfo | null;
}

/** Zero-padded step number, the handle used in the report, the collage and comments: 9 -> "09". */
export const stepLabel = (n: number): string => String(n).padStart(2, '0');

/** A website or admin step's handle, its band's letter and its number: "W02", "A05". */
export const pageLabel = (s: { band: PageBand; n: number }): string => `${BAND_PREFIX[s.band]}${stepLabel(s.n)}`;

/**
 * The release version, MAJOR.MINOR.PATCH, and the one place it lives (docs/architecture-migration.md, section 5).
 *
 * The Expo app (frontends/native/app.config.js) and the repo's tools (tools/claims.mjs, tools/land.mjs) read it here.
 * The root index.html is the old page, frozen at 1.1.2 since the delete step: its `ia-version` meta no longer moves.
 */
export const VERSION = '1.10.0';

# Profile page: the beta's Bugs tab becomes Profile, with Your watch first and a settings button

## D298 P-PROFILE: the Profile page (ruling in progress, 2026-11-29)

- **Date:** 2026-11-29, Post-v0.263.0. **Ruled by:** Mario, one call at a time, on the measure
  (`tests/measure/profile-page_rows.md`) and the mockup (`docs/design/profile-page.html`, published at
  https://claude.ai/artifact/NPTSPjrUyyfsBam49GN4dM). **Amends:** nothing; it builds Mario's word of 2026-11-22 (the
  Bugs page becomes the Profile page with a settings button, Your watch first, above Engine and Backup) and the cut of
  2026-11-29 (`docs/decisions/watch-import.md`, the build cut in two; `MIGRATION.md` section 6 decision 18). Only the
  Expo app (`frontends/native`) changes: today's app keeps its Bugs tab, and the page does not move. **Shipped:** not
  built.
- **The measure, in short.** The beta's Bugs page draws 7 rows today: the bug report (tester), Look and Your data
  (athlete), Engine (developer), the Run recorder (tester), the build's label; Your watch is the eighth, to come. By
  the stylesheet's arithmetic the report fills the first screen and Your data's buttons fall under the tab bar. With no
  program, a cold start opens Bugs, a rule from before the beta could build a program. The icon set already holds
  **user** and **sliders**. Amendment 3's taps hold on Mario's phone after the iOS update: Health's picture, then Apps
  under Privacy; COROS's Profile, **Settings** (not Setting), 3rd Party Apps, Data Sync, Apple Health.

### Call 1: the athlete's own numbers stay off Profile (Mario, 2026-11-29)

- **Asked:** whether Profile should hold the athlete's own numbers that every program reads (bodyweight, mile time,
  lifts). Recommended: leave them off in this build. Each program keeps the mile time its wizard was given, and
  `buildProgram` reads it from that program's cfg; a second copy on Profile could disagree with it, so either old
  programs ignore Profile or they change under the athlete and the frozen weeks break. The lifts already come from
  what is logged (`ia_exw_`). Numbers that feed programs are new behaviour and need a measure and a ruling of their
  own; phase 4 builds what today's app does, and Your watch. Against: a Profile page with no stats on it can feel
  thin.
- **Mario:** "leave them off". **Ruled:** the Profile page holds no bodyweight, mile time, lift or other number a
  program reads, and nothing it holds changes what a program prescribes. Stats on Profile, if ever, are a ruling of
  their own after the migration.

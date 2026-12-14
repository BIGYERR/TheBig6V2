# skip-pill: what the page writes on a tap and an untap

Written by `tests/measure/skip-pill_tap-writes.ts` (today's page, HALF_MANNY, week 11). The first line's parts are read before the program is installed.

```
HALF_MANNY, program id skippill, week 11. Parts: tue [], thu []

1. tue: tap the lift pill
  ia_hist_skippill: (none)  ->  {"w11_tue":{"title":"Strength Support","dot":"run","tags":["lift","run","core"],"cardio":{"type":"run","subtype":"Recovery Run","detail":"15 min recovery run at… (1459 bytes)
  ia_parts_skippill: (none)  ->  {"w11_tue":{"lift":1}}
2. tue: tap the run pill (both parts now skipped)
  ia_parts_skippill: {"w11_tue":{"lift":1}}  ->  {"w11_tue":{"lift":1,"run":1}}
  ia_comp_skippill: (none)  ->  {"w11_tue":{"title":"Strength Support","ts":1797219114569,"status":"skipped","parts":1}}
3. tue: tap the run pill again (put back)
  ia_parts_skippill: {"w11_tue":{"lift":1,"run":1}}  ->  {"w11_tue":{"lift":1}}
  ia_comp_skippill: {"w11_tue":{"title":"Strength Support","ts":1797219114569,"status":"skipped","parts":1}}  ->  {}
4. tue: tap the lift pill again (put back)
  ia_parts_skippill: {"w11_tue":{"lift":1}}  ->  {}

5. thu (one part): tap the lift pill
  ia_hist_skippill: (none)  ->  {"w11_thu":{"title":"Leg Strength + Mobility","dot":"lift","tags":["lift","hip"],"cardio":null,"sections":[{"label":"Main — Back squat","items":[{"name":"Back s… (923 bytes)
  ia_parts_skippill: (none)  ->  {"w11_thu":{"lift":1}}
  ia_comp_skippill: (none)  ->  {"w11_thu":{"title":"Leg Strength + Mobility","ts":1797219114570,"status":"skipped","parts":1}}
6. thu: tap it again
  ia_parts_skippill: {"w11_thu":{"lift":1}}  ->  {}
  ia_comp_skippill: {"w11_thu":{"title":"Leg Strength + Mobility","ts":1797219114570,"status":"skipped","parts":1}}  ->  {}

7. tue skipped the old way: tap the run pill
  ia_comp_skippill: {"w11_tue":{"title":"Strength Support","ts":1,"status":"skipped"}}  ->  {}
  ia_hist_skippill: (none)  ->  {"w11_tue":{"title":"Strength Support","dot":"run","tags":["lift","run","core"],"cardio":{"type":"run","subtype":"Recovery Run","detail":"15 min recovery run at… (1459 bytes)
  ia_parts_skippill: (none)  ->  {"w11_tue":{"lift":1}}

8. wed (no parts): tap a run pill
  (nothing)
```

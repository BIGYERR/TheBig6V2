# Age and recovery: rest and deloads by age and experience

Printed by `node tests/measure/age-recovery_rest-deloads.js <page>` on the parked onboarding prototype (0.263.0 with
`tests/parked/onboarding-choices/prototype.patch`), 2026-12-08: Strength, Size and Balanced, commercial, seeds 11, 222,
3333. Strength / Physique programs run 6 weeks and the deload needs 10 or more (`_deloadActive` in
`core/src/engine/engine-a-b-calendar.ts`), so no recovery week prints; race and Hybrid programs deload every 4th week,
with no age or experience input. Ruling: `docs/decisions/onboarding-choices.md`, Age and recovery.

```
beginner 18-35       items 1761 with a rest line 207 | recovery weeks 0/54 | [["3 min rest @ Main — Barbell",37],["3 min rest @ Main — Back sq",33],["3 min rest @ Main — Close-g",30],["3 min rest @ Main — Machine",30]]
beginner 36-54       items 1748 with a rest line 207 | recovery weeks 0/54 | [["3 min rest @ Main — Dumbbel",40],["3 min rest @ Main — Barbell",37],["3 min rest @ Main — Close-g",30],["3 min rest @ Main — Back sq",27]]
beginner 55+         items 1766 with a rest line 207 | recovery weeks 0/54 | [["3 min rest @ Main — Dumbbel",40],["3 min rest @ Main — Barbell",37],["3 min rest @ Main — Close-g",30],["3 min rest @ Main — Back sq",27]]
intermediate 18-35   items 1724 with a rest line 153 | recovery weeks 0/54 | [["3 min rest @ Main — Barbell",37],["3 min rest @ Main — Back sq",33],["3 min rest @ Main — Front s",18],["3 min rest @ Main — Deadlif",17]]
intermediate 36-54   items 1711 with a rest line 153 | recovery weeks 0/54 | [["3 min rest @ Main — Barbell",37],["3 min rest @ Main — Back sq",27],["3 min rest @ Main — Dumbbel",22],["3 min rest @ Main — Deadlif",17]]
intermediate 55+     items 1742 with a rest line 153 | recovery weeks 0/54 | [["3 min rest @ Main — Barbell",37],["3 min rest @ Main — Back sq",27],["3 min rest @ Main — Dumbbel",22],["3 min rest @ Main — Deadlif",17]]
advanced 18-35       items 1441 with a rest line 153 | recovery weeks 0/54 | [["3 min rest @ Main — Barbell",37],["3 min rest @ Main — Back sq",33],["3 min rest @ Main — Front s",18],["3 min rest @ Main — Deadlif",17]]
advanced 36-54       items 1635 with a rest line 153 | recovery weeks 0/54 | [["3 min rest @ Main — Barbell",37],["3 min rest @ Main — Back sq",27],["3 min rest @ Main — Dumbbel",22],["3 min rest @ Main — Deadlif",17]]
advanced 55+         items 1563 with a rest line 153 | recovery weeks 0/54 | [["3 min rest @ Main — Barbell",37],["3 min rest @ Main — Back sq",27],["3 min rest @ Main — Dumbbel",22],["3 min rest @ Main — Deadlif",17]]
```

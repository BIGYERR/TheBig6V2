# Swim lifting: what each Race / Event card gives a swimmer

Printed by `node tests/measure/swim-lifting_cards.js <pages>` on 2026-12-08, three pages: 0.263.0 (base_v0.263.0.html,
dev b12091a); the onboarding prototype with D330 to D341 (proto_ak.html); and the same with the swim rulings D342 to
D345 (proto.html, `tests/parked/onboarding-choices/prototype.patch`). Six swim goals, seeds 11, 222, 3333, intermediate,
commercial. Shoulder care counts rotator cuff, shoulder blade, face pull and rear delt work; sets a week are averages
over every week including the taper. Rulings: `docs/decisions/onboarding-choices.md`, Swim lifting.

```
## base_v0.263.0.html
support_prevention  sets/wk 53.6 | shoulder care 0.6 press 15.6 pull 4.9 power 2.8 legs 9.2 | weeks with shoulder care 57/186 | week 2 mains [["3×12 — RPE 6.5 (leave ~4 r",54],["2×6–10 @ RPE 7",18],["3×12 — RPE 6–7, leave 3+ i",18]]
support_strength    sets/wk 58.5 | shoulder care 0.6 press 15.6 pull 5.2 power 3.8 legs 12.2 | weeks with shoulder care 57/186 | week 2 mains [["4×5 — RPE 7 (leave ~3 reps",54],["2×6–10 @ RPE 8",18],["2×12 — RPE 6–7, leave 3+ i",18]]
support_athletic    sets/wk 69.3 | shoulder care 0.0 press 15.2 pull 6.7 power 9.0 legs 14.1 | weeks with shoulder care 0/186 | week 2 mains [["4×5 — RPE 8 (leave ~2 reps",54],["3×6–10 @ RPE 8",18],["3×12 — RPE 6–7, leave 3+ i",18]]
## proto_ak.html
support_prevention  sets/wk 51.6 | shoulder care 1.6 press 11.0 pull 8.1 power 3.1 legs 9.2 | weeks with shoulder care 150/186 | week 2 mains [["3×12 — RPE 6.5 (leave ~4 r",54],["2×6–10 @ RPE 7",18],["3×12 — RPE 6–7, leave 3+ i",18]]
support_strength    sets/wk 56.2 | shoulder care 1.6 press 11.3 pull 8.4 power 3.8 legs 12.2 | weeks with shoulder care 150/186 | week 2 mains [["4×5 — RPE 7 (leave ~3 reps",54],["2×6–10 @ RPE 8",18],["2×12 — RPE 6–7, leave 3+ i",18]]
support_athletic    sets/wk 66.6 | shoulder care 2.4 press 11.3 pull 9.1 power 8.2 legs 14.1 | weeks with shoulder care 150/186 | week 2 mains [["4×5 — RPE 8 (leave ~2 reps",54],["3×6–10 @ RPE 8",18],["3×12 — RPE 6–7, leave 3+ i",18]]
## proto.html
support_prevention  sets/wk 56.4 | shoulder care 6.5 press 8.6 pull 10.5 power 3.1 legs 9.2 | weeks with shoulder care 150/186 | week 2 mains [["3×5 — RPE 7.5 (leave ~3 re",54],["3×12 — RPE 6–7, leave 3+ i",18],["2×6–10 @ RPE 7",12]]
support_strength    sets/wk 56.4 | shoulder care 6.5 press 8.6 pull 10.5 power 3.1 legs 9.2 | weeks with shoulder care 150/186 | week 2 mains [["3×5 — RPE 7.5 (leave ~3 re",54],["3×12 — RPE 6–7, leave 3+ i",18],["2×6–10 @ RPE 7",12]]
support_athletic    sets/wk 71.3 | shoulder care 7.3 press 8.9 pull 11.5 power 8.2 legs 14.0 | weeks with shoulder care 150/186 | week 2 mains [["4×5 — RPE 7.5 (leave ~3 re",54],["3×12 — RPE 6–7, leave 3+ i",18],["3×6–10 @ RPE 8",12]]
```

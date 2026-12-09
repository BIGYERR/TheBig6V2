# Twin finder

Printed by `node tests/measure/onboarding-choices_twins.js <page>` on 2026-12-08, on the parked onboarding prototype with
the swim rulings and the age cap (0.263.0 plus `tests/parked/onboarding-choices/prototype.patch`, D330 to D346).

Page proto.html. 990 programs built, 0 failed to build, 0 of 20 rebuilt unstable, 23 s. Seed 5. Strength Support is left out of Race / Event (hidden by D340 and D345).

| path · choice · values | pairs | identical | twin | close | mean dose distance | lifts in common |
|---|---:|---:|---:|---:|---:|---:|
| event · equipment · home_full ↔ crossfit | 90 | 0% | 76% | 100% | 0.020 | 97% |
| event · age · 36-54 ↔ 55+ | 150 | 0% | 70% | 83% | 0.022 | 98% |
| event · age · 18-35 ↔ 36-54 | 150 | 0% | 67% | 70% | 0.038 | 98% |
| both · age · 18-35 ↔ 36-54 | 120 | 0% | 60% | 76% | 0.031 | 96% |
| event · equipment · home_full ↔ commercial | 90 | 0% | 57% | 100% | 0.022 | 95% |
| event · equipment · commercial ↔ crossfit | 90 | 0% | 49% | 87% | 0.033 | 94% |
| body · age · 18-35 ↔ 36-54 | 60 | 0% | 48% | 67% | 0.038 | 92% |
| both · age · 36-54 ↔ 55+ | 120 | 0% | 27% | 69% | 0.037 | 99% |
| body · age · 36-54 ↔ 55+ | 60 | 0% | 13% | 68% | 0.030 | 98% |
| event · experience · intermediate ↔ advanced | 150 | 0% | 10% | 39% | 0.081 | 87% |
| body · experience · intermediate ↔ advanced | 60 | 0% | 7% | 35% | 0.076 | 87% |
| body · equipment · home_full ↔ commercial | 36 | 0% | 6% | 31% | 0.093 | 77% |
| event · equipment · home_basic ↔ home_full | 90 | 0% | 0% | 100% | 0.038 | 50% |
| event · equipment · home_basic ↔ crossfit | 90 | 0% | 0% | 90% | 0.042 | 49% |
| event · equipment · home_basic ↔ commercial | 90 | 0% | 0% | 83% | 0.046 | 48% |
| body · equipment · home_basic ↔ home_full | 36 | 0% | 0% | 50% | 0.110 | 48% |
| both · equipment · home_basic ↔ home_full | 72 | 0% | 0% | 50% | 0.096 | 50% |
| both · equipment · home_full ↔ commercial | 72 | 0% | 0% | 50% | 0.075 | 85% |
| body · equipment · home_basic ↔ commercial | 36 | 0% | 0% | 47% | 0.123 | 42% |
| both · equipment · home_basic ↔ commercial | 72 | 0% | 0% | 43% | 0.114 | 47% |
| both · equipment · home_full ↔ crossfit | 72 | 0% | 0% | 43% | 0.062 | 82% |
| both · equipment · home_basic ↔ crossfit | 72 | 0% | 0% | 39% | 0.075 | 50% |
| body · equipment · home_basic ↔ crossfit | 36 | 0% | 0% | 33% | 0.089 | 49% |
| both · equipment · commercial ↔ crossfit | 72 | 0% | 0% | 26% | 0.085 | 79% |
| body · equipment · home_full ↔ crossfit | 36 | 0% | 0% | 25% | 0.107 | 79% |
| body · experience · beginner ↔ intermediate | 60 | 0% | 0% | 23% | 0.076 | 91% |
| both · experience · intermediate ↔ advanced | 120 | 0% | 0% | 23% | 0.103 | 86% |
| both · experience · beginner ↔ intermediate | 120 | 0% | 0% | 21% | 0.114 | 92% |
| both · focus · balanced ↔ fatloss | 90 | 0% | 0% | 16% | 0.119 | 97% |
| body · equipment · commercial ↔ crossfit | 36 | 0% | 0% | 8% | 0.126 | 72% |
| event · experience · beginner ↔ intermediate | 150 | 0% | 0% | 6% | 0.114 | 88% |
| body · focus · hypertrophy ↔ strength | 45 | 0% | 0% | 2% | 0.109 | 80% |
| body · equipment · bodyweight ↔ home_basic | 36 | 0% | 0% | 0% | 0.188 | 14% |
| body · equipment · bodyweight ↔ home_full | 36 | 0% | 0% | 0% | 0.241 | 12% |
| body · equipment · bodyweight ↔ commercial | 36 | 0% | 0% | 0% | 0.243 | 11% |
| body · equipment · bodyweight ↔ crossfit | 36 | 0% | 0% | 0% | 0.235 | 12% |
| body · focus · fatloss ↔ strength | 45 | 0% | 0% | 0% | 0.248 | 57% |
| body · focus · fatloss ↔ hypertrophy | 45 | 0% | 0% | 0% | 0.256 | 57% |
| body · focus · balanced ↔ strength | 45 | 0% | 0% | 0% | 0.113 | 61% |
| body · focus · balanced ↔ hypertrophy | 45 | 0% | 0% | 0% | 0.132 | 61% |
| body · focus · balanced ↔ fatloss | 45 | 0% | 0% | 0% | 0.158 | 92% |
| event · equipment · bodyweight ↔ home_basic | 90 | 0% | 0% | 0% | 0.154 | 19% |
| event · equipment · bodyweight ↔ home_full | 90 | 0% | 0% | 0% | 0.173 | 15% |
| event · equipment · bodyweight ↔ commercial | 90 | 0% | 0% | 0% | 0.180 | 15% |
| event · equipment · bodyweight ↔ crossfit | 90 | 0% | 0% | 0% | 0.176 | 15% |
| event · focus · support_athletic ↔ support_prevention | 225 | 0% | 0% | 0% | 0.119 | 84% |
| both · equipment · bodyweight ↔ home_basic | 72 | 0% | 0% | 0% | 0.136 | 17% |
| both · equipment · bodyweight ↔ home_full | 72 | 0% | 0% | 0% | 0.164 | 14% |
| both · equipment · bodyweight ↔ commercial | 72 | 0% | 0% | 0% | 0.194 | 14% |
| both · equipment · bodyweight ↔ crossfit | 72 | 0% | 0% | 0% | 0.174 | 14% |
| both · focus · hypertrophy ↔ strength | 90 | 0% | 0% | 0% | 0.125 | 74% |
| both · focus · fatloss ↔ strength | 90 | 0% | 0% | 0% | 0.192 | 54% |
| both · focus · fatloss ↔ hypertrophy | 90 | 0% | 0% | 0% | 0.219 | 50% |
| both · focus · balanced ↔ strength | 90 | 0% | 0% | 0% | 0.104 | 55% |
| both · focus · balanced ↔ hypertrophy | 90 | 0% | 0% | 0% | 0.137 | 50% |
| run_half · path · event prevention ↔ hybrid balanced | 45 | 0% | 0% | 0% | 0.279 | 81% |
| swim_mile · path · event prevention ↔ hybrid balanced | 45 | 0% | 0% | 0% | 0.322 | 74% |

## Twin examples (not identical)

- body · age · 18-35 ↔ 36-54: strength beginner 18-35 home_basic; strength beginner 18-35 home_full
- body · age · 36-54 ↔ 55+: strength beginner 36-54 bodyweight; strength advanced 36-54 bodyweight
- body · equipment · home_full ↔ commercial: fatloss beginner 18-35 home_full; fatloss intermediate 18-35 home_full
- body · experience · intermediate ↔ advanced: fatloss intermediate 36-54 home_basic; fatloss intermediate 36-54 home_full
- event · age · 18-35 ↔ 36-54: support_prevention beginner 18-35 bodyweight run_half; support_prevention beginner 18-35 bodyweight run_5k
- event · equipment · home_full ↔ commercial: support_prevention beginner 18-35 home_full run_half; support_prevention beginner 18-35 home_full run_5k
- event · equipment · home_full ↔ crossfit: support_prevention beginner 18-35 home_full run_half; support_prevention beginner 18-35 home_full run_5k
- event · equipment · commercial ↔ crossfit: support_prevention beginner 18-35 commercial run_half; support_prevention beginner 36-54 commercial run_half
- event · age · 36-54 ↔ 55+: support_prevention beginner 36-54 bodyweight run_half; support_prevention beginner 36-54 bodyweight run_5k
- event · experience · intermediate ↔ advanced: support_prevention intermediate 36-54 bodyweight swim_100_time; support_prevention intermediate 36-54 home_basic swim_100_time
- both · age · 18-35 ↔ 36-54: strength beginner 18-35 bodyweight run_half; strength beginner 18-35 bodyweight swim_mile
- both · age · 36-54 ↔ 55+: strength beginner 36-54 bodyweight run_half; strength beginner 36-54 bodyweight swim_mile

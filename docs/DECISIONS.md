# Decision log

Agreed during Sprint 0 (1–9 Dec 2026).

## Product

| # | Decision |
|---|---|
| D1 | The app runs all year, organised in 12-week blocks (Block 1 = the original plan). The programme is data, editable in-app from v1.1. |
| D2 | Android first (Samsung A21s, Android 12). iPhone (12 Pro) in v2.0 once the $99/yr Apple Developer account is worth it. |
| D3 | Free reasons: illness, injury, severe period symptoms, travel or genuine emergency. |
| D9 | One free pass per week, resets Monday, no rollover. Beyond that, the accountability partner approves or declines. Declined = penalty. |
| D4 | Penalty KES 5,000 to an MMF, Ziidi or bank. Proof = screenshot, read on-device (amount ≥ 5,000, date in window, transaction code never reused). |
| D10 | Partner gets messages on WhatsApp. The app prepares message + proof and opens WhatsApp. Cate taps Send, then confirms in the app. Unconfirmed shares keep nagging. |
| D11 | The partner is called "Accountability Partner" until chosen. Name and number are in Settings. The partner never sees body photos or measurements. |
| D6 | Reminders on training days every 30 min, 06:00–10:00 and 16:00–20:00, final call at 20:00. Penalty if nothing is logged by midnight. |
| D7 | Starting waist 30 in, hips 42 in. |
| A1 | "Done" = check-in photo (in-app camera, time + GPS) + at least 80% of planned sets logged. |
| A2 | One free reschedule per week, made before 06:00 on the original day. |
| A3 | Max 1 home workout per week counts in place of the gym. |
| A4 | A missed weekly check-in counts as a missed day and the partner is told. No KES penalty. |
| A5 | Unpaid penalty after 48 h: partner told, stays on the Today screen until paid. No doubling. |
| A6 | Planned breaks: at least 3 days' notice, max 14 days a year, no penalties during a break. |
| A7 | Weekly check-in on Sunday morning, after the toilet, before eating. |
| A8 | Progress photos: front, side, back, plus optional flexed, with a ghost overlay of last week's photo. |
| A9 | Optional daily weigh-ins. Progress is judged on the weekly average. |
| A10 | Cycle tracking from period start dates. Phases are worked out automatically. |
| A11 | Reminder tone: **savage** by default (mild / spicy / savage setting). It roasts effort, never the body. Automatically mild on logged period days and for the weigh-in. |
| A12 | App name: **Sofa So Good**. Package `com.sofasogood.app`. |

## Technical

| # | Decision |
|---|---|
| B1 | Expo Router (file-based navigation) |
| B2 | expo-sqlite + Drizzle ORM, offline-first |
| B3 | Zustand for app state |
| B4 | NativeWind for styling: spike in Sprint 1 to confirm SDK 58 support, otherwise keep the template's theme + StyleSheet |
| B5 | Supabase email magic-link sign-in |
| B6 | Cloud backup in Sprint 2 |
| B7 | Body photos encrypted on the phone before upload |
| B8 | Jest (jest-expo) for rules, manual testing on the A21s for camera and reminders |
| B9 | Private GitHub repo, one branch per story, PRs reviewed by each other |

## Still open

- Gym location pin (needed by Sprint 2, 17 Dec)
- Sample MMF / Ziidi / bank screenshots (promised 10 Dec)
- Programme start date: the code assumes **Monday 7 Dec 2026** as week 1. Confirm.

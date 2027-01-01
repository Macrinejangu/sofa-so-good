# Backlog

## Sprint 1: 10–16 Dec 2026, "Usable at the gym"

Status: ✅ done and merged · 🔍 PR open / waiting for testing on the A21s · ⛔ blocked on Cate

From 1 Jan 2027 a nightly bot builds one story per night in order. Report bugs as GitHub issues labelled `bug`; they jump the queue.

**Sprint goal:** On Saturday 12 Dec, Cate opens the app at the gym, sees today's session and logs every set.

| ID | Story | Owner | Est. |
|---|---|---|---|
| S1-00 ✅ | Run the project on the A21s with Expo Go, set up Git and push to a private GitHub repo | **Cate** | 1 h |
| S1-01 🔍 | Database wiring: open SQLite, run Drizzle migrations on launch, seed the profile | Claude | 3 h |
| S1-02 🔍 | Today screen: today's session, week number, reconditioning banner, step target, start button | Claude | 4 h |
| S1-03 🔍 | Workout logger: log weight + reps for each set, prefilled from last time, saved instantly, survives closing the app | Claude | 6 h |
| S1-04 🔍 | Onboarding: name, programme start date, savage level → profile table | Claude (bot) | 4 h |
| S1-05 🔍 | Load-advice badge on each exercise after logging (↑ increase / = hold / ↓ reduce), using `loadAdvice()` | Claude (bot) | 3 h |
| S1-06 🔍 | Exercise detail sheet: focus, trial load, home alternative | Claude (bot) | 3 h |
| S1-07 | Spike: NativeWind on SDK 58. Adopt it or stay with StyleSheet (decision B4) | Claude | 2 h |
| S1-08 | Week strip on Today: Mon–Sun with status dots, using `resolveDayStatus()` | Claude | 3 h |

### Acceptance criteria

**S1-00 (Cate)**
- `npm install`, `npm test` (25 passing) and `npx expo start` work on the Mac
- The Today screen shows on the A21s through Expo Go
- Code is pushed to a private GitHub repo and Claude is told the repo name

**S1-04 Onboarding**
- Shown on first launch only, when there's no profile row
- Fields: display name; programme start date (a Monday; any other date snaps to its Monday); savage level (mild / spicy / savage, default savage)
- Saves to the `profile` table; the Today screen uses the stored start date instead of `PROGRAMME_START`
- Where to start: `src/app/` (new route `onboarding.tsx`), `src/db/schema.ts` (`profile`)

**S1-05 Load-advice badge**
- After the last planned set of an exercise is logged, show ↑ / = / ↓ with a one-line explanation
- Logic comes from `loadAdvice()` in `src/domain/progression.ts`. No new rules in the UI.
- Component test for each of the three states

**S1-06 Exercise detail**
- Tap an exercise to open a sheet with its name, focus, trial load and home alternative (when there is one)
- Data comes from `EXERCISES` in `src/domain/programme.ts`

**S1-03 Workout logger (Claude)**
- One row per planned set: weight (kg) and reps (or seconds for planks)
- Prefilled with the same set from the last session of that exercise
- Each set saves on blur, with no Save button. Kill the app mid-workout, reopen it, and nothing is lost.
- Works with no internet

## Sprint 2: 17–23 Dec, "Accountability"
Check-in camera (no gallery) + GPS geofence · reminders via expo-notifications · Samsung battery setup guide · exemption flow and weekly pass · penalty flow + WhatsApp share · Supabase auth and backup · development build (EAS)

## Sprint 3: 24–30 Dec, "Progress" (lighter if travelling)
Weekly check-in · progress photos with ghost overlay · weight and measurement charts · planned-break mode

## Sprint 4: 31 Dec–6 Jan, "Daily life"
Daily habits checklist · steps from Health Connect · nutrition targets and meal templates · shopping list

## Sprint 5: 7–13 Jan, "Smart rules"
Cycle tracking · §20 adjustment prompts and safety flags · screenshot reading (ML Kit) · polish

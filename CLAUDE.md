# Working on Sofa So Good

Personal fitness accountability app for Cate (GitHub: Macrinejangu). Android first (Samsung A21s, Android 12), iPhone later. Read `docs/DECISIONS.md` before changing behaviour. Every rule there was agreed with Cate.

## Stack
Expo SDK 58 · React Native 0.88 · TypeScript · Expo Router (`src/app`) · expo-sqlite + Drizzle (`src/db`) · Jest via jest-expo.

## Rules for every change
- **Business rules live in `src/domain`**, as pure TypeScript with unit tests. Screens call them and never re-implement rules.
- **Schema changes:** edit `src/db/schema.ts`, then run `npm run db:generate` and commit the new file in `drizzle/`. Never edit an existing migration.
- **Dependencies:** use the versions in `node_modules/expo/bundledNativeModules.json` for any Expo or React Native package (`npx expo install` can't reach Expo's API from the cloud). **Never run `npm audit fix --force`.**
- **Before opening a PR:** `npm test`, `npm run typecheck` and `EXPO_OFFLINE=1 CI=1 npx expo export --platform android --output-dir /tmp/export` must all pass.
- **Offline-first:** everything saves locally first. Nothing may depend on the network to log a workout.
- **Privacy:** body photos and measurements never leave the device unencrypted and are never shared with the accountability partner.
- **Tone:** savage reminders roast effort, never the body. No weight, food or appearance jokes.
- **Money and messages:** the app prepares WhatsApp messages and penalty records, but never sends messages or moves money itself.

## Workflow (nightly bot runs)
1. Read `docs/BACKLOG.md` and pick the first story not marked ✅ or 🔍. Bugs Cate has reported come first.
2. Branch from `main`: `feat/<story-id>-<short-name>` (or `fix/...`).
3. Build it with tests and update the story's status in `docs/BACKLOG.md` to 🔍 (built, waiting for phone testing).
4. Open a PR against `main`. Include what changed, how it was checked, and a **"Test on the A21s"** checklist Cate can follow. **If `package.json` changed, the checklist must start with `npm install` then `npx expo start --clear`**, otherwise Metro fails with a 500 error on the phone.
5. One story per PR. Never merge your own PR. Cate merges after testing.
6. If a story is blocked on Cate (accounts, keys, decisions, gym pin, screenshots), skip it, note why in the backlog, and take the next one.

## Status markers in the backlog
✅ done and merged · 🔍 PR open, waiting for testing · ⛔ blocked on Cate

# Sofa So Good 🛋️

A personal fitness accountability app. It runs a year-long training programme, makes you prove you showed up, and turns every skipped workout into KES 5,000 invested.

- **Platform:** Android first (Samsung A21s), iPhone later
- **Stack:** Expo SDK 58 · React Native · TypeScript · Expo Router · SQLite + Drizzle · Zustand · Supabase (from Sprint 2)
- **Docs:** [Decisions](docs/DECISIONS.md) · [Backlog](docs/BACKLOG.md)

## Getting started (on your Mac)

```bash
cd ~/Documents/fitness-app
npm install
npm test
npm run typecheck
npx expo start
```

`npm test` should show 25 passing tests. `npx expo start` prints a QR code to scan with Expo Go.

> zsh tip: don't paste `# comments` on the same line as a command. zsh passes them to the command as arguments.

**On the phone:** install **Expo Go** from the Play Store, make sure the phone and Mac are on the same Wi-Fi, then scan the QR code. From Sprint 2 (camera, reminders) we switch to a development build.

## First-time Git setup

```bash
git init
git add .
git commit -m "chore: Sprint 0 scaffold"
gh repo create sofa-so-good --private --source=. --push
```

No `gh` CLI? Create an empty private repo on github.com, then `git remote add origin <url>` and `git push -u origin main`.

## Project layout

```
src/
  app/            Screens (Expo Router: one file = one route)
  components/     Shared UI
  constants/      Theme colours and spacing
  db/schema.ts    Local SQLite tables (Drizzle)
  domain/         Pure TypeScript rules — no React, fully unit-tested
    programme.ts      Block 1 exercises, schedule, nutrition and step targets
    progression.ts    Programme week, reconditioning sets, load advice
    accountability.ts Passes, exemptions, penalties, breaks, day status
    reminders.ts      Reminder windows and tone
    messages.ts       Savage / spicy / mild reminder copy
```

**Rule of thumb:** business rules live in `src/domain` with tests. Screens just call them.

## Working agreement

- One branch per story: `feat/S1-03-workout-logger`
- Conventional commits: `feat:`, `fix:`, `chore:`, `test:`, `docs:`
- Every story merges through a pull request. Cate reviews Claude's PRs and Claude reviews Cate's.
- Definition of Done: tests pass, works offline, tested on the A21s, no data lost when the app closes, photos stay private.

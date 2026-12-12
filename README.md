# Math-Quiz1

Interactive command-line math quiz originally created on Replit (`https://replit.com/@AayushGupta30/Math-Quiz`) and modernized to run natively with Node.js built-in modules and zero external dependencies.

## Issues Fixed

- **Removed `readline-sync` dependency & fixed piped stdin support:** Replaced the unmaintained `readline-sync` dependency with Node.js's built-in `node:readline`, so `node index.js` runs immediately out-of-the-box and works cleanly in both interactive terminals and piped input.
- **Fixed loose answer comparison (`==`):** Trims whitespace and checks numeric equivalence (`4.0` matches `4`) while rejecting blank or non-numeric inputs cleanly.
- **Dynamic scoring & player name fallback:** Uses `questions.length` instead of hardcoded `/4` and falls back to `"Player"` when no name is entered.
- **Improved feedback & testability:** Displays the expected answer on incorrect/invalid entries, exports pure helpers from [`index.js`](index.js), fixed the lowercase package name in [`package.json`](package.json), added a working `npm test` suite using `node --test`, and added [`.gitignore`](.gitignore).

## Usage

Requires **Node.js 18+**.

```bash
# Run interactively
npm start
# or directly:
node index.js
```

### Example Non-Interactive Run

```bash
printf "Aayush\n9\n12\n1\n4\n" | node index.js
```

## Verification

```bash
npm test
```

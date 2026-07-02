# saucedemo-tests

Playwright end-to-end test suite for [saucedemo.com](https://www.saucedemo.com), using the Page Object Model (`pages/`) with specs in `tests/`.

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ (tested on Node 24)

## Install

```bash
npm install
npx playwright install
```

`npx playwright install` downloads the browser binaries (Chromium, Firefox, WebKit) that Playwright needs. You only need to run it once, or again after upgrading `@playwright/test`.

## Run the whole suite

```bash
npm test
```

Other full-suite variants:

```bash
npm run test:headed   # run with a visible browser window
npm run test:ui       # open Playwright's interactive UI mode
npm run report        # open the HTML report from the last run
```

## Run a single test file

Point `playwright test` at one spec file:

```bash
npx playwright test tests/auth.spec.ts
npx playwright test tests/shopping.spec.ts
```

## Run a single scenario

Each spec file currently contains these scenarios:

**`tests/auth.spec.ts` — Authentication**
- `standard user can log in successfully`
- `locked-out user sees an error and cannot reach inventory`
- `wrong password shows a generic credentials error`
- `submitting empty credentials shows a validation error`

**`tests/shopping.spec.ts` — Shopping cart and checkout**
- `full checkout flow: add two items, complete purchase`
- `cart badge updates and item can be removed from inventory page`
- `checkout step 1 with missing fields shows validation errors`
- `problem_user: image assets on inventory are broken (known defect)`

Use `-g` (`--grep`) with a substring or regex of the test title to run just one. For example, to run **only the login scenario**:

```bash
npx playwright test -g "standard user can log in successfully"
```

Other examples:

```bash
# Run every auth test, but only within auth.spec.ts
npx playwright test tests/auth.spec.ts

# Run everything with "checkout" in the title, across all files
npx playwright test -g "checkout"

# Run one scenario in headed mode, watching the browser
npx playwright test -g "standard user can log in successfully" --headed

# Debug one scenario step-by-step (Playwright Inspector)
npx playwright test -g "standard user can log in successfully" --debug

# Run one scenario in interactive UI mode
npx playwright test -g "standard user can log in successfully" --ui
```

You can also target a test by its line number in the file:

```bash
npx playwright test tests/auth.spec.ts:12
```

## Useful flags

| Flag | What it does |
|---|---|
| `--headed` | Run with a visible browser instead of headless |
| `--debug` | Open the Playwright Inspector and step through the test |
| `--ui` | Open interactive UI mode (time-travel debugging, watch mode) |
| `-g "<pattern>"` | Only run tests whose title matches the pattern |
| `--project=chromium` | Restrict to a specific browser project (see `playwright.config.ts`) |
| `--retries=0` | Disable retries (config default is 1 retry) |

## Viewing results

After a run, an HTML report is generated automatically. Open it with:

```bash
npm run report
```

Traces (on first retry) and screenshots (on failure) are saved under `test-results/` and can be inspected via the HTML report or `npx playwright show-trace <trace.zip>`.

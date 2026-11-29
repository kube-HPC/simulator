---
name: write-ui-test
description: "Write a Playwright UI/E2E test for the HKube simulator (dashboard). Use whenever the user asks to create, add, or fix a test for a screen, chart, sidebar, table, or flow. Tests live in the sibling ui-automation-testing project, not in simulator."
argument-hint: "Describe the screen/flow to test and what should be asserted"
user-invocable: true
---

# Write UI Test

## Use When

- The user asks for a test ("write a test", "build a test", "add e2e") for anything in the simulator UI.

## Where Tests Go

simulator has no test framework. Write every test in the sibling Playwright project:
`../ui-automation-testing` (usually `~/projects/hkube/ui-automation-testing`).
If it is not found there, ask the developer where the ui-automation-testing project is located.

## Steps

1. Read the automation project's conventions first:
   - `../ui-automation-testing/.github/copilot-instructions.md`
   - `../ui-automation-testing/docsHelp/HowAddTest.md`
   - A similar existing spec under `../ui-automation-testing/tests/` as a style reference.
2. Find selectors in the simulator source (`src/`): `data-testid`, `data-*` attributes, sidebar names in `src/const/sidebar-names.js`.
   If a needed test id is missing, propose adding it in simulator.
3. Reuse helpers from `../ui-automation-testing/helpers/`:
   - Navigation: `gotoRoot`, `gotoRootSection` (`helpers/global.ts`), `getSideBarLeftLink` + `NamesLeftLink` (`helpers/sideBarLeft.ts`).
     Items under Observability (workers, cpu, ...) may be hidden: click `NamesLeftLink.OBSERVABILITY` first if not visible.
   - Tables: `helpers/tableHkGrid.ts`, `helpers/tableAntd.ts`.
   - Disposable resources: API helpers in `../ui-automation-testing/api/` with `try/finally` cleanup and `generateTestName`.
4. Create `tests/<area>/<testName>/` (camelCase) containing both `<testName>.spec.ts` and `<testName>.md` (overview, flow, assertions).
5. Use a static, unique test title.

## Gotchas

- SVG text (`<text>`, `<tspan>`): use `textContent()`, not `innerText()`.
- Nivo charts: tooltips render with `role="tooltip"` and text `id: value`.
- If Playwright keeps running stale code after an edit, clear `/tmp/playwright-transform-cache-*`.

## Validate

From `../ui-automation-testing`:

```bash
npm run check:test-structure
npx playwright test tests/<area>/<testName> --project=chrome --workers=1
```

Iterate until the test passes.

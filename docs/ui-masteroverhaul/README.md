# UI Master Overhaul (`ui-masteroverhaul`)

Working folder for the "Quiet Clinical Authority" redesign. Any AI agent or developer picking this up should read these files in order:

| File | What it is |
| :--- | :--- |
| [`PLAN.md`](./PLAN.md) | The master plan: strategy, root-cause audit, phases. |
| [`../../DESIGN.md`](../../DESIGN.md) | The visual contract: tokens, radii, surfaces, components, do's and don'ts. Normative. |
| [`01-HCI-RESEARCH-AND-PRINCIPLES.md`](./01-HCI-RESEARCH-AND-PRINCIPLES.md) | Why each rule exists, with sources. |
| [`02-AUDIT-KEEP-REMOVE-LEDGER.md`](./02-AUDIT-KEEP-REMOVE-LEDGER.md) | Per-surface list of what must be kept and what is removed or simplified. |
| [`03-PHASE-TRACKER.md`](./03-PHASE-TRACKER.md) | Live status of every phase, the decisions taken, gate results and open items. Update it after every phase. |
| [`04-CUSTOM-ARTWORK-PROMPTS.md`](./04-CUSTOM-ARTWORK-PROMPTS.md) | Prompts for the four optional illustrations that match the existing set. |

## Ground rules (from `AGENTS.md`, `UI_UX_AGENT.md`, `UI_HANDOFF.md`)

- UI/UX only. No business logic, API, store, schema or backend changes.
- Keep every `data-slot`, `data-testid`, `id` and form registration. Baseline: 631 `data-slot="..."` attributes in `src/`.
- Log every change in [`CHANGELOG_UI_V5.md`](../../CHANGELOG_UI_V5.md) using the schema in `UI_UX_AGENT.md` §6.
- Run the gates after every phase:

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
node scripts/generate-cds-call-manifest.mjs --check
```

## Decisions taken for this overhaul (2026-11-28)

1. **Branch:** `ui-masteroverhaul`.
2. **Button corners:** 8px on app controls (10px on 44px+ patient controls). Pill shape is kept only for Landing marketing CTAs, and for chips, badges, avatars and switches.
3. **Sign-Up Step 3:** option B, keep the step and redesign it. The wheel-scroll date picker is replaced by a 3-box Day / Month / Year field. The fact that `useSignUpStore.submitSignUp()` discards the profile fields is a store/flow issue and is listed as an open item, not changed here.
4. **Waiting room visual:** keep `WaitingJeepney`. The flat waiting-room illustration prompt stays in `04-CUSTOM-ARTWORK-PROMPTS.md` for later.

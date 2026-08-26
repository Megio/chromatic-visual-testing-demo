# Chromatic Visual Testing Demo

Small demo project showing how [Chromatic](https://www.chromatic.com/) plugs
into a design system's CI/CD pipeline to block merges when a PR introduces
an unintentional visual change to a shared component.

## The idea

- `src/design-system/Button/` is a "design system" component.
- `src/design-system/Header/` and `src/design-system/Page/` **reuse** it —
  a real app page would import it the same way
  (`import { Button } from '../design-system/Button'`).
- Chromatic takes a screenshot of every Storybook story on each push.
- If a PR changes how `Button` renders (e.g. a different `font-size` that
  widens the computed padding), Chromatic detects the diff **across every
  impacted story** (Button itself, Header, Page) and its **`UI Tests`**
  GitHub check goes to "changes found": the PR stays blocked until someone
  **accepts** (new baseline) or **denies** (code needs fixing) the change
  from the Chromatic UI — `UI Tests` updates live the moment you do, no CI
  re-run needed.
- `UI Tests` is a check posted directly by Chromatic's GitHub app
  integration, separate from the `chromatic` Actions job — that's what
  branch protection should require (see below). `autoAcceptChanges: main`
  (in `.github/workflows/chromatic.yml`) keeps direct pushes to `main`
  (e.g. merge commits) from also requiring a second manual review, since
  the PR was already reviewed before merging.

## Local setup

```bash
npm ci
npm run storybook        # Storybook dev server at http://localhost:6006
npm run build-storybook  # static build in storybook-static/
```

## Connecting Chromatic (one-time setup)

1. Create a GitHub repo and push this project.
2. Go to [chromatic.com](https://www.chromatic.com/), sign in with GitHub
   and link the repo. The free plan includes 5,000 snapshots/month, more
   than enough for this demo.
3. Copy the `project token` Chromatic shows you.
4. In the GitHub repo: **Settings → Secrets and variables → Actions** →
   create the secret `CHROMATIC_PROJECT_TOKEN` with that value.
5. Push to `main`: the first run establishes the **baseline** (every
   current story becomes the "correct" reference).
6. Open a PR at least once so Chromatic has reported status checks on this
   repo (see below) — GitHub only lets you pick a check as "required" once
   it has shown up at least once.
7. On GitHub: **Settings → Branches** → add a branch protection rule on
   `main` that requires the **`UI Tests`** check. This is the check
   Chromatic's GitHub app posts directly on the PR — unlike the raw
   `chromatic` Actions job (whose pass/fail is fixed once the run
   finishes), `UI Tests` updates live the moment you Accept/Deny in the
   Chromatic UI, with no need to re-run the workflow. Optionally also
   require the `chromatic` job check to catch real build/publish failures.

## Reproducing the demo (a PR that breaks the UI)

1. Create a branch: `git checkout -b demo/cascading-font-size-regression`.
2. In `src/design-system/Button/Button.css`, bump the `font-size` in **all
   three** size
   modifiers (`--small`, `--medium`, `--large`) by a couple of pixels — a
   plausible "let's improve readability" tweak that quietly widens every
   button's computed size, regardless of which size variant is used.
3. Commit, push, open a PR against `main`.
4. The `UI Tests` check goes to "changes found": it finds visual diffs on
   all 4 `Button` stories *and*, in cascade, on both `Header` stories and
   both `Page` stories (they always render `Button` with `size="small"`, so
   the `--small` change reaches them too) — 8/8 snapshots changed, showing
   the full blast radius of touching a shared component.
5. Open the Chromatic build link from the PR: you'll see a before/after
   split view for every changed snapshot, with **Accept** / **Deny**
   buttons.
   - **Deny** → `UI Tests` stays red, the PR stays blocked, fix the CSS.
   - **Accept** → the new snapshots become the baseline and `UI Tests`
     turns green immediately — no re-run needed, the PR is mergeable.

## Project structure

- `src/design-system/` — the component library, one folder per component
  (`Component.tsx`, `Component.css`, `Component.stories.ts`, `index.ts`).
  This is what a real app page would import from.
  - `Button/` — the shared "design system" component
  - `Header/` — usage of `Button` in a real context
  - `Page/` — composition of multiple components
- `.storybook/` — Storybook configuration, with the
  `@chromatic-com/storybook` addon already enabled
- `.github/workflows/chromatic.yml` — CI pipeline that publishes snapshots
  on every push/PR

# Chromatic Visual Testing Demo

Small demo project showing how [Chromatic](https://www.chromatic.com/) plugs
into a design system's CI/CD pipeline to block merges when a PR introduces
an unintentional visual change to a shared component.

## The idea

- `src/stories/Button.tsx` is a "design system" component.
- `src/stories/Header.tsx` and `src/stories/Page.tsx` **reuse** it.
- Chromatic takes a screenshot of every Storybook story on each push.
- If a PR changes how `Button` renders (e.g. a different `font-size` that
  widens the computed padding), Chromatic detects the diff **across every
  impacted story** (Button itself, Header, Page) and sets the PR status
  check to "changes found": the PR stays blocked until someone **accepts**
  (new baseline) or **denies** (code needs fixing) the change from the
  Chromatic UI.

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
6. In Chromatic, under **Manage → Tests**, make sure UI review is required
   before merging (by default Chromatic already blocks the GitHub status
   check until changes are accepted or denied).
7. On GitHub: **Settings → Branches** → add a branch protection rule on
   `main` that requires the `Chromatic - Visual Tests / chromatic` check
   before merging.

## Reproducing the demo (a PR that breaks the UI)

1. Create a branch: `git checkout -b demo/font-size-regression`.
2. In `src/stories/button.css`, inside the `.storybook-button--medium`
   class, change `font-size: 14px;` to `font-size: 18px;` — an "innocent"
   tweak that quietly widens the button's computed padding.
3. Commit, push, open a PR against `main`.
4. The "Chromatic - Visual Tests" check runs and finds visual diffs on
   every `Button` story and, in cascade, on `Header` (which uses `Button`
   in `small` size) — showing the blast radius on a shared component.
5. Open the Chromatic build link from the PR: you'll see a before/after
   split view for every changed snapshot, with **Accept** / **Deny**
   buttons.
   - **Deny** → the PR stays blocked, fix the CSS.
   - **Accept** → the new snapshots become the baseline, the check passes
     and the PR is mergeable.

## Project structure

- `src/stories/Button.tsx` — "design system" component
- `src/stories/Header.tsx` — usage of the component in a real context
- `src/stories/Page.tsx` — composition of multiple components
- `.storybook/` — Storybook configuration, with the
  `@chromatic-com/storybook` addon already enabled
- `.github/workflows/chromatic.yml` — CI pipeline that publishes snapshots
  on every push/PR

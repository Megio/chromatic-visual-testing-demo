# Chromatic Visual Testing Demo

Piccolo progetto dimostrativo per mostrare come [Chromatic](https://www.chromatic.com/)
si integra nella CI/CD di un design system per bloccare i merge quando una PR
introduce una modifica visiva involontaria a un componente condiviso.

## Il concetto

- `src/stories/Button.tsx` è un componente di "design system".
- `src/stories/Header.tsx` e `src/stories/Page.tsx` lo **riusano**.
- Chromatic fa uno screenshot di ogni story di Storybook a ogni push.
- Se una PR cambia l'aspetto renderizzato di `Button` (es. un `font-size`
  diverso che allarga il padding calcolato), Chromatic rileva il diff **su
  tutte le story impattate** (Button stesso, Header, Page) e mette lo status
  check della PR in stato "changes found": la PR resta bloccata finché
  qualcuno non **approva** (nuova baseline) o **rifiuta** (va corretto il
  codice) la modifica dalla UI di Chromatic.

## Setup locale

```bash
npm ci
npm run storybook        # Storybook in dev su http://localhost:6006
npm run build-storybook  # build statica in storybook-static/
```

## Collegare Chromatic (una tantum)

1. Crea un repo su GitHub e pusha questo progetto.
2. Vai su [chromatic.com](https://www.chromatic.com/), fai login con GitHub
   e collega il repo. Il piano free include 5.000 snapshot/mese, sufficienti
   per questa demo.
3. Copia il `project token` che Chromatic ti mostra.
4. Nel repo GitHub: **Settings → Secrets and variables → Actions** → crea il
   secret `CHROMATIC_PROJECT_TOKEN` con quel valore.
5. Push su `main`: la prima run stabilisce la **baseline** (tutte le story
   correnti diventano il riferimento "corretto").
6. In Chromatic, sotto **Manage → Tests**, attiva l'opzione che richiede
   revisione UI prima del merge (di default Chromatic già blocca lo status
   check GitHub finché le modifiche non sono accettate o rifiutate).
7. Su GitHub: **Settings → Branches** → aggiungi una regola di protezione su
   `main` che richiede il check `Chromatic - Visual Tests / chromatic` come
   obbligatorio prima del merge.

## Riprodurre la demo (PR che rompe la UI)

1. Crea un branch: `git checkout -b demo/font-size-regression`.
2. In `src/stories/button.css`, nella classe `.storybook-button--medium`,
   cambia `font-size: 14px;` in `font-size: 18px;` — una modifica
   "innocente" che però allarga il padding calcolato del bottone.
3. Commit, push, apri una PR verso `main`.
4. Il check "Chromatic - Visual Tests" parte e trova diff visivi su tutte
   le story di `Button` e, a cascata, su `Header` (che usa `Button` in modo
   `small`) — mostrando l'impatto su un componente condiviso.
5. Apri il link al build Chromatic dalla PR: vedrai lo split-view
   before/after per ogni snapshot cambiato, con i pulsanti **Accept** /
   **Deny**.
   - **Deny** → la PR resta bloccata, si corregge il CSS.
   - **Accept** → i nuovi snapshot diventano la baseline, il check passa e
     la PR è mergiabile.

## Struttura del progetto

- `src/stories/Button.tsx` — componente "design system"
- `src/stories/Header.tsx` — utilizzo del componente in un contesto reale
- `src/stories/Page.tsx` — composizione di più componenti
- `.storybook/` — configurazione Storybook, con l'addon
  `@chromatic-com/storybook` già abilitato
- `.github/workflows/chromatic.yml` — pipeline CI che pubblica gli snapshot
  a ogni push/PR

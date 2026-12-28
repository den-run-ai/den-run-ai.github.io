# Notes for work on this repository

## Dance Stage (`dance/index.html`)

- `dance/index.html` is the source. GitHub Pages serves `docs/`, so `docs/dance/index.html` must be a byte-identical copy after every change.
- Before committing a change to the page, run `node _tests/dance/check.js` and read `_tests/dance/README.md`. Fix failures. Accept intended changes with `--update` and name them in the commit.
- Read `_tests/dance/verdicts.json` before adding or reworking music or moves. It holds the owner's own words on what they like and what they rejected. Do not bring back anything rejected unless asked, and record every new verdict there word for word.
- `node _tests/dance/listen.js` (needs `OPENROUTER_API_KEY` in the environment) asks models for a second opinion on the music. It is advice only; the README says what it can and cannot tell. Never write a key into the repository.
- A passing check does not mean new music or a new move is good. The owner tests on a phone by ear and eye; tell them what is new and ask.
- New files for tests or tools go in a folder that starts with an underscore, so that Quarto does not publish them.

## Ski films (`ski/`)

- `ski/index.qmd` lists the three films; `ski/<film>/index.qmd` is each film's page. The videos are in `ski/video/` and reach `docs/ski/video/` as project resources (`_quarto.yml`).
- The films are built in the private `den-run-ai/ski` repository; this site hosts web copies. GitHub refuses files over 100 MB, so a copy must stay under it (the ski mountaineering film is its compact copy; Nordic and Alpine are re-encoded from the finished film).
- Render with `quarto render ski` and `quarto render projects.qmd`, not a full render: a full render rewrites every page's timestamps and copies `_tests/` into `docs/`.

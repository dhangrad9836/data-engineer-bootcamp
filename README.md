# PULSE — MRI-inspired data engineering bootcamp

A 12-week, project-first curriculum delivered as a static website. The setting is a
fictional radiology group, Northstar Imaging, with three MRI scanners and a great deal
of messy operational data. Learners build one platform across the course and finish
with a portfolio capstone.

**Stack taught:** VS Code, Git, Python, pandas, PostgreSQL, SQL, dbt, Airflow, Docker,
Power BI/DAX, GitHub Actions.

## What is in the app

- **Overview** — the premise, phases, 12-week grid, weekly rhythm and outcomes.
- **Curriculum** — every week with objectives, sessions, a numbered step-by-step
  walkthrough (commands, file contents and expected output), three guided labs, a
  deliverable, a gate and official documentation links.
- **Capstone** — the Northstar Imaging Operations Platform: six business questions,
  a seven-layer architecture, target marts, milestones, a seven-phase build
  walkthrough with done-when tests, a 100-point rubric, eight deliverables and
  portfolio framing.
- **Toolkit** — seven setup steps with copyable commands, repo structure, MRI and
  data-engineering glossaries, resources and an honest FAQ.
- **Progress** — lab and deliverable checkboxes saved in `localStorage`; no account,
  no backend.

## Run locally

No build step, no dependencies. From the project root:

```bash
python3 -m http.server 3000
```

Then open <http://localhost:3000>. Any static file server works.

## Generate the practice dataset

The labs use a synthetic MRI operations dataset. It is generated locally and
deliberately contains duplicates, missing reports and inconsistent casing:

```bash
python starter/generate_mri_data.py --out data
```

See [starter/README.md](starter/README.md) for the schema and the list of quirks.

## Deploy to GitHub Pages

The site is plain HTML, CSS and JavaScript, so it works directly on Pages. A workflow
is included at `.github/workflows/pages.yml`.

1. Create a GitHub repository and push this project to the `main` branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Push to `main` (or run the workflow manually). The site publishes at
   `https://<user>.github.io/<repo>/`.

The workflow uploads the repository root, which includes the app, the workflow and
the dataset generator. Generated `data/` is ignored by Git, so nothing large or
patient-like is published.

> If this project is not yet a repository, `git init`, commit, add a remote and push.
> The site needs no server-side runtime.

## Project structure

```
index.html                 app shell
assets/css/styles.css      design system
assets/js/curriculum.js    12 weeks, capstone and toolkit content
assets/js/walkthroughs.js  step-by-step walkthroughs for every week and the capstone
assets/js/app.js           hash router, views, progress, interactions
assets/img/kspace-hero.jpg  hero image
starter/                   synthetic dataset generator + schema notes
.github/workflows/         GitHub Pages deployment
```

## Notes

- Progress is stored per browser under `pulse-progress-v1` and can be reset from the
  Progress page.
- The course uses synthetic data only. Do not commit real DICOM files or PHI.
- Power BI Desktop is Windows-only; the Toolkit explains the macOS workaround.

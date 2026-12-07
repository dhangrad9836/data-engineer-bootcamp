/* ==========================================================================
   PULSE walkthroughs
   Ordered, do-this-now instructions for every week and the capstone.
   Loaded before app.js; consumed by the week and capstone views.
   ========================================================================== */

const WALKTHROUGHS = {
  intro:
    "Every step below is the actual work, in order: the command to run, the file to write, and what a correct result looks like. Do them one at a time and tick the matching lab when it is pushed.",

  weeks: {
    1: {
      summary:
        "Ten steps, about four hours. You end with a public repo that anyone can clone, a synthetic dataset, and a real data profile you can talk about.",
      steps: [
        {
          group: "Set up the machine",
          title: "Install the four core tools",
          body:
            "VS Code, Git, Python 3.11+ and Docker Desktop. Install Python from python.org if your package manager hands you something older; the course examples assume 3.12 behaves like 3.11.",
          code: `# macOS (Homebrew)
brew install --cask visual-studio-code docker
brew install git python@3.12 uv

# Windows (PowerShell)
winget install Microsoft.VisualStudioCode
winget install Git.Git
winget install astral-sh.uv
# Then install Python 3.12 and Docker Desktop from their installers.`,
          expect:
            "Docker Desktop is running (the whale icon is steady, not animating) before you continue to the next step."
        },
        {
          title: "Verify every install from the terminal",
          body:
            "Screenshot this output into your notes. Half of week 1 troubleshooting is finding out a tool silently installed an old version.",
          code: `python3 --version
git --version
docker --version
docker info --format '{{.ServerVersion}}'
uv --version`,
          expect:
            "Python 3.11 or newer, a Docker server version, and uv 0.4+. If docker info errors, start Docker Desktop and rerun it."
        },
        {
          title: "Install the editor extensions",
          body:
            "Do it from the command line so the setup is repeatable and you never wonder which extensions you had.",
          code: `code --install-extension ms-python.python
code --install-extension charliermarsh.ruff
code --install-extension mtxr.sqltools
code --install-extension innoverio.vscode-dbt-power-user`,
          expect: "Four extensions appear under VS Code → Extensions → Installed."
        },
        {
          group: "Create the repo",
          title: "Create the project and an isolated Python environment",
          body:
            "One repository for all twelve weeks. Everything you build gets committed here, which is why the capstone is assembly rather than a fresh start.",
          code: `mkdir mri-de-lab && cd mri-de-lab
git init -b main
uv venv
source .venv/bin/activate      # Windows Git Bash: source .venv/Scripts/activate
uv pip install pandas pytest requests "psycopg[binary]" python-dotenv`,
          expect: "Your prompt is prefixed with (.venv) and uv pip list shows pandas and pytest.",
          note:
            "No uv? python3 -m venv .venv then pip install works identically for the rest of the course. uv is just faster."
        },
        {
          title: "Write .gitignore before your first commit",
          body:
            "Generated data and virtual environments must never reach Git. Do this now, while the repo is empty and it costs nothing.",
          code: `cat > .gitignore <<'EOF'
.venv/
.venv-dbt/
data/
build/
.env
__pycache__/
*.pyc
.pytest_cache/
target/
logs/
*.pbix
EOF
git status`,
          expect: "git status lists only .gitignore — no .venv and no data."
        },
        {
          title: "Add the generator and create the dataset",
          body:
            "Copy starter/generate_mri_data.py from this course into starter/ in your repo. It is deterministic: the same seed always produces the same rows, which is what makes the labs checkable.",
          code: `mkdir -p starter data
# place generate_mri_data.py in starter/, then:
python starter/generate_mri_data.py --out data
ls data`,
          expect:
            "appointments.csv, exams.csv, patients.csv, reports.csv, scanner_logs.csv, scanners.csv, dicom_metadata.jsonl and ris_api/ with 13 pages."
        },
        {
          group: "First project",
          title: "Profile the scanner log in a script",
          body:
            "Notebooks are fine for exploring, but this file goes in your repo, so write something that runs the same way twice. Notice that the profile shows nulls in fault_code — that is data, not a bug.",
          code: `# profile_logs.py
from pathlib import Path
import pandas as pd

df = pd.read_csv(Path("data/scanner_logs.csv"), parse_dates=["log_date"])

profile = pd.DataFrame({
    "dtype": df.dtypes.astype(str),
    "nulls": df.isna().sum(),
    "distinct": df.nunique(),
})

print(f"rows={len(df)} cols={df.shape[1]}")
print(f"date range: {df.log_date.min().date()} to {df.log_date.max().date()}")
print(profile.to_string())
print()
print(df.groupby("scanner_id")[["uptime_minutes", "downtime_minutes"]].sum())
print()
print(df.fault_code.value_counts(dropna=False).head(10))`,
          expect:
            "rows=1154 cols=7, a date range of roughly 18 months, and a downtime total per scanner. Your exact numbers change if you pass --days or --seed."
        },
        {
          title: "Write findings.md with three answerable questions",
          body:
            "Not questions you find interesting — questions this dataset can actually answer with a column you have seen. Add what you would need to trust the answer.",
          code: `# Data profile — Northstar scanner logs

## What is in the file
- Grain: one row per scanner per weekday.
- 1,154 rows, 3 scanners, ~18 months.
- fault_code is null on most days — a null means "no fault", not "unknown".

## Three questions this data can answer
1. Which scanner loses the most uptime, and does it cluster on particular weekdays?
2. When a fault is logged, is downtime higher than on fault-free days?
3. Is helium level trending down on any scanner, and would a refill show up in advance?

## Questions it cannot answer yet
- Throughput per scanner-hour: needs exams.csv joined on scanner_id and exam_start.
- Whether downtime caused the backlog: needs appointment data and a definition of backlog.`,
          expect:
            "Each question names the columns it needs. If a question requires data you have not opened, move it to the second section."
        },
        {
          group: "Commit and push",
          title: "Write the README, commit and push",
          body:
            "The README is graded by the gate, not by you. It needs the problem, the setup commands and the run command — nothing about your feelings.",
          code: `cat > README.md <<'EOF'
# mri-de-lab

Data engineering lab for the Northstar Radiology scenario.
Synthetic MRI operations data — no patient data.

## Setup
    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt

## Data
    python starter/generate_mri_data.py --out data

## Profile
    python profile_logs.py
EOF

git add .
git commit -m "Week 1: lab setup and scanner log profile"
gh repo create mri-de-lab --public --source=. --push
# no gh CLI: git remote add origin <url> && git push -u origin main`,
          expect:
            "The repository opens on GitHub with README.md, findings.md, profile_logs.py and starter/, and no data/ folder."
        },
        {
          group: "Pass the gate",
          title: "Run the fresh-clone test",
          body:
            "Clone your own repo somewhere else and follow the README like a stranger would. Every question you have to answer yourself is a missing line in the README.",
          code: `cd /tmp
git clone https://github.com/<you>/mri-de-lab.git clone-test
cd clone-test
cat README.md
# follow it exactly, including data generation, then:
python profile_logs.py`,
          expect:
            "The profile runs in the clone with no unstated steps. Fix README.md and push until that is true — that fix is the deliverable."
        }
      ]
    },

    2: {
      summary:
        "Nine steps. You turn a nested JSONL export into a tested command-line tool. This module is reused in week 8 as the ingest task, so keep it small and boring.",
      steps: [
        {
          group: "Structure",
          title: "Lay out the package before writing code",
          body:
            "A package with a CLI entry point is what makes the work testable and callable from Airflow later. Create the files empty first; filling them is easier than deciding where things go mid-function.",
          code: `mkdir -p ingestion tests/fixtures
touch ingestion/__init__.py tests/__init__.py

# target layout
# ingestion/dicom.py   parsing + validation
# ingestion/cli.py     argparse + logging + IO
# tests/test_dicom.py  the phantom
# tests/fixtures/one_study.jsonl`,
          expect: "python -c 'import ingestion' runs without error from the repo root."
        },
        {
          group: "Parse",
          title: "Flatten one row per series",
          body:
            "The export is one JSON object per study, with a series array inside. Your target grain is one row per series, because series is what carries acquisition detail. Study-level fields repeat down — that is expected.",
          code: `# ingestion/dicom.py
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import pandas as pd

REQUIRED = ["study_uid", "series_uid", "modality", "images"]


def read_studies(path: Path) -> list[dict[str, Any]]:
    studies = []
    with path.open(encoding="utf-8") as handle:
        for line_no, line in enumerate(handle, start=1):
            if not line.strip():
                continue
            try:
                studies.append(json.loads(line))
            except json.JSONDecodeError as err:
                raise ValueError(f"{path}:{line_no}: invalid JSON ({err.msg})") from err
    return studies


def flatten_studies(studies: list[dict[str, Any]]) -> pd.DataFrame:
    rows = []
    for study in studies:
        meta = study["study"]
        patient = study.get("patient", {})
        for series in study.get("series", []):
            rows.append({
                "study_uid": meta["study_uid"],
                "accession": meta.get("accession"),
                "study_date": meta.get("study_date"),
                "patient_key": patient.get("patient_key"),
                "age_band": patient.get("age_band"),
                "sex": patient.get("sex"),
                "series_uid": series["series_uid"],
                "series_number": series.get("series_number"),
                "modality": series.get("modality"),
                "description": series.get("description"),
                "images": series.get("images"),
                "slice_thickness_mm": series.get("slice_thickness_mm"),
                "tr_ms": series.get("tr_ms"),
                "te_ms": series.get("te_ms"),
            })
    return pd.DataFrame(rows)`,
          expect:
            "In a REPL, len(flatten_studies(read_studies(Path('data/dicom_metadata.jsonl')))) is about 21,000 rows across 5,473 studies — more rows than studies, because each study has several series."
        },
        {
          title: "Validate loudly, with a message a human can act on",
          body:
            "Validation is not a try/except around everything. Check the specific things that would silently corrupt a table, and raise ValueError with the count and the fix.",
          code: `def validate(df: pd.DataFrame) -> pd.DataFrame:
    missing = [c for c in REQUIRED if c not in df.columns]
    if missing:
        raise ValueError(f"missing required columns: {missing}")
    if df.empty:
        raise ValueError("no series rows parsed — is the input file empty?")
    blank = df["series_uid"].isna() | (df["series_uid"] == "")
    if blank.any():
        raise ValueError(f"{int(blank.sum())} rows have no series_uid — check the export")
    dupes = int(df.duplicated(subset=["series_uid"]).sum())
    if dupes:
        raise ValueError(f"{dupes} duplicate series_uid values — one series appears twice")
    return df`,
          expect:
            "Feeding a file with a repeated series_uid raises '1 duplicate series_uid values' instead of writing a bad Parquet file."
        },
        {
          group: "Ship the tool",
          title: "Write the CLI with argparse and logging",
          body:
            "Three responsibilities only: read arguments, call the pipeline, write output. Logging goes to stderr so the command stays usable inside a scheduler.",
          code: `# ingestion/cli.py
import argparse
import logging
import sys
from pathlib import Path

import pandas as pd

from .dicom import flatten_studies, read_studies, validate


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Flatten DICOM metadata JSONL to Parquet")
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args(argv)

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    log = logging.getLogger("mri_ingest")

    try:
        df = validate(flatten_studies(read_studies(args.input)))
        df["study_date"] = pd.to_datetime(df["study_date"], errors="raise")
    except (ValueError, KeyError) as err:
        log.error("ingest failed: %s", err)
        return 1

    args.output.parent.mkdir(parents=True, exist_ok=True)
    df.to_parquet(args.output, index=False)
    log.info("wrote %s rows=%d studies=%d", args.output, len(df), df["study_uid"].nunique())
    return 0


if __name__ == "__main__":
    sys.exit(main())`,
          expect:
            "python -m ingestion.cli --help prints both flags. A non-zero exit code on bad input is what lets Airflow retry and alert."
        },
        {
          title: "Run it on the real export",
          body:
            "Parquet needs pyarrow. Run the tool twice and confirm the second run overwrites cleanly — idempotency starts here, not in week 7.",
          code: `uv pip install pyarrow
python -m ingestion.cli --input data/dicom_metadata.jsonl --output build/series.parquet
python -m ingestion.cli --input data/dicom_metadata.jsonl --output build/series.parquet
python - <<'PY'
import pandas as pd
df = pd.read_parquet("build/series.parquet")
print(df.shape)
print(df[["study_uid", "series_uid", "description", "images"]].head())
PY`,
          expect:
            "A log line 'wrote build/series.parquet rows=21xxx studies=5473', printed twice, and the same row count both times."
        },
        {
          group: "Test the edges",
          title: "Write eight tests, one per failure mode",
          body:
            "Tests are the pipeline's calibration phantom. Cover the happy path once, then spend the rest of the file on the ways data actually breaks.",
          code: `# tests/test_dicom.py
import json

import pandas as pd
import pytest

from ingestion.dicom import flatten_studies, read_studies, validate


def make_study(**overrides):
    study = {
        "study": {"study_uid": "1.2.3", "accession": "APT-1", "study_date": "2026-01-05"},
        "patient": {"patient_key": "P0001", "age_band": "40-49", "sex": "F"},
        "series": [{
            "series_uid": "1.2.3.1", "series_number": 1, "modality": "MR",
            "description": "T1 axial", "images": 30, "slice_thickness_mm": 4.0,
            "tr_ms": 500, "te_ms": 12,
        }],
    }
    study.update(overrides)
    return study


def test_one_row_per_series():
    df = flatten_studies([make_study()])
    assert len(df) == 1
    assert df.loc[0, "study_uid"] == "1.2.3"


def test_two_series_become_two_rows():
    study = make_study()
    study["series"].append({**study["series"][0], "series_uid": "1.2.3.2"})
    assert len(flatten_studies([study])) == 2


def test_missing_accession_is_null_not_a_crash():
    study = make_study()
    del study["study"]["accession"]
    assert pd.isna(flatten_studies([study]).loc[0, "accession"])


def test_missing_patient_block_is_tolerated():
    study = make_study()
    del study["patient"]
    assert pd.isna(flatten_studies([study]).loc[0, "patient_key"])


def test_study_with_no_series_yields_no_rows():
    assert flatten_studies([make_study(series=[])]).empty


def test_empty_frame_is_rejected():
    with pytest.raises(ValueError, match="empty"):
        validate(pd.DataFrame(columns=["study_uid", "series_uid", "modality", "images"]))


def test_duplicate_series_is_rejected():
    df = flatten_studies([make_study(), make_study()])
    with pytest.raises(ValueError, match="duplicate"):
        validate(df)


def test_invalid_json_names_the_line(tmp_path):
    bad = tmp_path / "bad.jsonl"
    bad.write_text('{"study": {"study_uid": "1"}}\\nnot json\\n', encoding="utf-8")
    with pytest.raises(ValueError, match=r"bad.jsonl:2"):
        read_studies(bad)`,
          expect: "All eight tests express a rule you would defend in review — not just coverage."
        },
        {
          title: "Run the suite and the broken-file check",
          body:
            "Green tests plus a clean failure message is the gate. A traceback is not an error message; it is a note to your future self that you did not finish.",
          code: `python -m pytest -q

printf '{"study": {"study_uid": "1.2.9"}, "series": []}\\n' > /tmp/empty.jsonl
python -m ingestion.cli --input /tmp/empty.jsonl --output /tmp/out.parquet

echo "garbage" > /tmp/broken.jsonl
python -m ingestion.cli --input /tmp/broken.jsonl --output /tmp/out.parquet
echo "exit code: $?"`,
          expect:
            "8 passed. The empty file logs 'no series rows parsed' and exits 1; the broken file logs 'invalid JSON' with the line number and exits 1."
        },
        {
          group: "Push",
          title: "Document the validation rules and commit",
          body:
            "Add a short section to the README listing what you reject and why. That paragraph is exactly what an interviewer asks you to expand on.",
          code: `git add ingestion tests pyproject.toml README.md
git commit -m "Week 2: tested DICOM ingest CLI"
git push`,
          expect: "The diff contains no data files and no .venv, and CI-less or not, pytest is green on a fresh clone."
        }
      ]
    },

    3: {
      summary:
        "Nine steps. Postgres in Docker, a raw schema that accepts anything, a staging schema that accepts only clean rows, and fifteen questions that run from a clean database.",
      steps: [
        {
          group: "Warehouse up",
          title: "Start Postgres with Compose",
          body:
            "A named volume means your data survives a restart. Compose also documents the exact Postgres version the project uses, which is half of reproducibility.",
          code: `# docker-compose.yml
services:
  postgres:
    image: postgres:16
    container_name: mri-pg
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: mri
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:`,
          expect:
            "docker compose up -d then docker compose ps shows mri-pg as running (healthy).",
          note:
            "Already have a container named mri-pg from the Toolkit? Add -p mri to every compose command instead of creating a second database."
        },
        {
          title: "Create a raw schema that accepts anything",
          body:
            "Raw is sacred: all text columns, no primary keys, no checks. If the source sends a bad date, you want to land it and complain later — not reject the whole batch at the door.",
          code: `# sql/00_raw.sql
CREATE SCHEMA IF NOT EXISTS raw;

DROP TABLE IF EXISTS raw.exams;
CREATE TABLE raw.exams (
  exam_id text, appointment_id text, patient_key text, scanner_id text, site text,
  protocol text, body_part text, study_uid text, series_count text, exam_start text,
  exam_end text, status text, technologist_id text
);`,
          expect: "\\d raw.exams shows thirteen text columns and no constraints."
        },
        {
          title: "Load every CSV with \\copy",
          body:
            "Put the loads in one script so the whole warehouse rebuilds with a single command. \\copy reads on the client side, which is why the relative path works.",
          code: `# load.sh
#!/usr/bin/env bash
set -euo pipefail
DB="postgresql://postgres:postgres@localhost:5432/mri"

psql "$DB" -v ON_ERROR_STOP=1 -f sql/00_raw.sql

for table in scanners patients appointments exams reports scanner_logs; do
  psql "$DB" -v ON_ERROR_STOP=1 -c "\\copy raw.$table FROM 'data/$table.csv' WITH (FORMAT csv, HEADER true)"
done`,
          expect:
            "chmod +x load.sh && ./load.sh finishes with COPY 6432, COPY 5513, COPY 5317, COPY 1154 — no errors."
        },
        {
          title: "Count the rows and meet your first problem",
          body:
            "Exams has more rows than distinct exam IDs. That is the duplicate-exam quirk, and you must see it before you build anything on top of it.",
          code: `psql "postgresql://postgres:postgres@localhost:5432/mri" <<'SQL'
SELECT 'exams' AS t, count(*) AS rows, count(DISTINCT exam_id) AS distinct_keys FROM raw.exams
UNION ALL SELECT 'appointments', count(*), count(DISTINCT appointment_id) FROM raw.appointments
UNION ALL SELECT 'reports', count(*), count(DISTINCT exam_id) FROM raw.reports
UNION ALL SELECT 'scanner_logs', count(*), count(DISTINCT (log_date || scanner_id)) FROM raw.scanner_logs;
SQL`,
          expect:
            "exams: 5513 rows vs 5473 distinct — 40 duplicated exam rows. reports: 5317 rows but fewer distinct exam_ids, because some exams have two report rows."
        },
        {
          group: "Clean layer",
          title: "Deduplicate into staging with a stated rule",
          body:
            "SELECT DISTINCT will not help: the duplicate rows differ by technologist_id, so distinct keeps both. Write the rule down in a comment, because the rule is the design decision.",
          code: `-- sql/10_staging.sql
CREATE SCHEMA IF NOT EXISTS staging;

DROP TABLE IF EXISTS staging.exams;
CREATE TABLE staging.exams AS
SELECT DISTINCT ON (exam_id)
       exam_id, appointment_id, patient_key, scanner_id, site, protocol, body_part,
       study_uid, series_count::int, exam_start::timestamp, exam_end::timestamp,
       status, technologist_id
FROM raw.exams
-- Rule: keep the earliest recorded start; break ties on technologist_id so the
-- result is deterministic across reruns.
ORDER BY exam_id, exam_start ASC NULLS LAST, technologist_id;

ALTER TABLE staging.exams ADD PRIMARY KEY (exam_id);`,
          expect:
            "SELECT count(*) FROM staging.exams returns 5473. Rerunning the script returns 5473 again, not 10946."
        },
        {
          title: "Type and constrain the rest of staging",
          body:
            "Casting text to timestamps and integers is where bad rows surface. If a cast fails here, that is a finding for your data dictionary — not something to skip.",
          code: `DROP TABLE IF EXISTS staging.appointments;
CREATE TABLE staging.appointments AS
SELECT appointment_id, patient_key, scanner_id, site,
       scheduled_start::timestamp AS scheduled_start,
       scheduled_minutes::int AS scheduled_minutes,
       protocol, body_part, status,
       lower(trim(referral_source)) AS referral_source
FROM raw.appointments;

ALTER TABLE staging.appointments ADD PRIMARY KEY (appointment_id);

DROP TABLE IF EXISTS staging.reports;
CREATE TABLE staging.reports AS
SELECT exam_id, radiologist_id, read_start::timestamp AS read_start,
       NULLIF(signed_at, '')::timestamp AS signed_at,
       read_minutes::int AS read_minutes
FROM raw.reports;`,
          expect:
            "staging.reports keeps rows with a null signed_at — those are unread exams, and dropping them would hide the backlog."
        },
        {
          group: "The query pack",
          title: "Write the fifteen questions as numbered files",
          body:
            "One file per question, numbered so the order tells a story. Every file must start from staging and run against a clean database with no manual edits.",
          code: `-- sql/questions/01_utilisation_by_scanner_week.sql
SELECT scanner_id,
       date_trunc('week', exam_start)::date AS week,
       count(*) AS exams,
       round(sum(extract(epoch FROM (exam_end - exam_start)) / 60)) AS exam_minutes
FROM staging.exams
WHERE status = 'completed' AND exam_end IS NOT NULL
GROUP BY 1, 2
ORDER BY 2, 1;

-- sql/questions/05_no_show_by_referral.sql
SELECT referral_source,
       count(*) AS appointments,
       count(*) FILTER (WHERE status = 'no_show') AS no_shows,
       round(100.0 * count(*) FILTER (WHERE status = 'no_show') / count(*), 1) AS no_show_pct
FROM staging.appointments
GROUP BY 1
ORDER BY no_show_pct DESC;

-- sql/questions/11_throughput_7day_window.sql
WITH daily AS (
  SELECT scanner_id, exam_start::date AS day, count(*) AS exams
  FROM staging.exams
  WHERE status = 'completed'
  GROUP BY 1, 2
)
SELECT scanner_id, day, exams,
       sum(exams) OVER (PARTITION BY scanner_id ORDER BY day
                        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS exams_7d,
       lag(exams) OVER (PARTITION BY scanner_id ORDER BY day) AS previous_day
FROM daily
ORDER BY 1, 2;`,
          expect:
            "Fifteen files, each with a comment naming the business question at the top, and no query that reads from raw."
        },
        {
          group: "Document",
          title: "Draw the ERD and write the data dictionary",
          body:
            "Paste the DBML below into dbdiagram.io and export a PNG into docs/. The dictionary is a table, one row per column, with the quirks you actually found.",
          code: `// dbdiagram.io — DBML
Table scanners {
  scanner_id varchar [pk]
  site varchar
  software_version varchar
}
Table patients {
  patient_key varchar [pk]
  age_band varchar
  referral_source varchar
}
Table appointments {
  appointment_id varchar [pk]
  patient_key varchar [ref: > patients.patient_key]
  scanner_id varchar [ref: > scanners.scanner_id]
  scheduled_start timestamp
  status varchar
}
Table exams {
  exam_id varchar [pk]
  appointment_id varchar [ref: > appointments.appointment_id]
  scanner_id varchar [ref: > scanners.scanner_id]
  exam_start timestamp
  exam_end timestamp
}
Table reports {
  exam_id varchar [ref: > exams.exam_id]
  signed_at timestamp
}`,
          expect:
            "docs/erd.png exists and docs/data-dictionary.md has a row for every column you query, including the four accepted values of status."
        },
        {
          group: "Pass the gate",
          title: "Add checks.sql and prove a clean rebuild",
          body:
            "One command from empty to verified. That command is what you will reuse in the capstone, so make it a script rather than five remembered psql invocations.",
          code: `# sql/90_checks.sql — every check returns 0 when healthy
SELECT 'exams_without_appointment' AS check_name, count(*) AS failures
FROM staging.exams e
LEFT JOIN staging.appointments a USING (appointment_id)
WHERE a.appointment_id IS NULL
UNION ALL
SELECT 'reports_with_exam_id_missing', count(*)
FROM staging.reports r
LEFT JOIN staging.exams e USING (exam_id)
WHERE e.exam_id IS NULL
UNION ALL
SELECT 'completed_exams_without_end', count(*)
FROM staging.exams
WHERE status = 'completed' AND exam_end IS NULL;

# rebuild from empty
docker compose down -v && docker compose up -d
./load.sh
psql "$DB" -f sql/10_staging.sql -f sql/90_checks.sql`,
          expect:
            "Every check row reads 0 except the ones you can explain (exam rows with no appointment are the missing-exam quirk). Row counts match the source files."
        }
      ]
    },

    4: {
      summary:
        "Eight steps. You design a star schema with a declared grain, then load it idempotently and reconcile it against the source. The paper design comes first on purpose.",
      steps: [
        {
          group: "Design",
          title: "Write the grain statements before any DDL",
          body:
            "One sentence per table, in docs/model.md: 'one row per X'. If you cannot finish the sentence, you do not yet have a table — you have a query looking for a home.",
          code: `# Star schema — declared grains

- fct_exams: one row per completed exam (exam_id is unique).
- fct_appointments: one row per scheduled slot (appointment_id).
- fct_scanner_uptime: one row per scanner per day.
- dim_scanner: one row per scanner version, with valid_from / valid_to.
- dim_protocol: one row per protocol (body part + sequence).
- dim_patient: one row per de-identified patient_key.
- dim_date: one row per calendar day.

## Decisions
- Surrogate integer keys on dimensions; natural keys kept for joins back to source.
- Measures live in facts only. No derived totals stored in dimensions.
- Unread exams stay in fct_exams with a null turnaround, rather than being dropped.`,
          expect: "docs/model.md exists and every fact has a grain sentence with no 'and' in it."
        },
        {
          title: "Build dim_date from a series, not a spreadsheet",
          body:
            "A date dimension generated in SQL can always be regenerated and never drifts. Include an is_weekend flag now, because report filters ask for it in week 10.",
          code: `# sql/20_dim_date.sql
CREATE SCHEMA IF NOT EXISTS marts;

DROP TABLE IF EXISTS marts.dim_date;
CREATE TABLE marts.dim_date AS
SELECT d::date AS date_key,
       extract(year FROM d)::int    AS year,
       extract(quarter FROM d)::int AS quarter,
       extract(month FROM d)::int   AS month,
       trim(to_char(d, 'Month'))    AS month_name,
       extract(isodow FROM d)::int  AS iso_dow,
       trim(to_char(d, 'Day'))      AS day_name,
       extract(isodow FROM d) >= 6  AS is_weekend
FROM generate_series('2025-06-01'::date, '2026-12-31'::date, interval '1 day') AS d;

ALTER TABLE marts.dim_date ADD PRIMARY KEY (date_key);`,
          expect: "SELECT count(*) FROM marts.dim_date returns 579 for that range; weekends are about 2/7 of the rows."
        },
        {
          title: "Add a current-version scanner dimension",
          body:
            "Two software versions of the same scanner are two rows. This is the SCD2 shape you will snapshot properly in week 7 — here you build the structure so the fact table can point at a version.",
          code: `DROP TABLE IF EXISTS marts.dim_scanner;
CREATE TABLE marts.dim_scanner (
  scanner_sk       serial PRIMARY KEY,
  scanner_id       text NOT NULL,
  site             text,
  manufacturer     text,
  model            text,
  software_version text,
  field_strength_t numeric(3,1),
  valid_from       date NOT NULL DEFAULT '2025-06-01',
  valid_to         date,
  is_current       boolean NOT NULL DEFAULT true,
  UNIQUE (scanner_id, valid_from)
);

INSERT INTO marts.dim_scanner
  (scanner_id, site, manufacturer, model, software_version, field_strength_t)
SELECT scanner_id, site, manufacturer, model, software_version, field_strength_t
FROM staging.scanners;`,
          expect: "Three rows, one per scanner, all is_current = true — and the surrogate keys are 1, 2, 3."
        },
        {
          group: "Load",
          title: "Load the fact table with both measures",
          body:
            "Duration lives on the exam; wait time needs the appointment. Joining them here is correct because the grain of the fact is still one row per exam.",
          code: `DROP TABLE IF EXISTS marts.fct_exams;
CREATE TABLE marts.fct_exams (
  exam_sk      bigserial PRIMARY KEY,
  exam_id      text UNIQUE NOT NULL,
  scanner_sk   int REFERENCES marts.dim_scanner(scanner_sk),
  date_key     date REFERENCES marts.dim_date(date_key),
  site         text,
  protocol     text,
  body_part    text,
  exam_start   timestamp NOT NULL,
  exam_minutes numeric(6,1),
  wait_minutes numeric(6,1),
  is_completed boolean NOT NULL
);

INSERT INTO marts.fct_exams
  (exam_id, scanner_sk, date_key, site, protocol, body_part,
   exam_start, exam_minutes, wait_minutes, is_completed)
SELECT e.exam_id,
       s.scanner_sk,
       e.exam_start::date,
       e.site, e.protocol, e.body_part,
       e.exam_start,
       round(extract(epoch FROM (e.exam_end - e.exam_start)) / 60.0, 1),
       round(extract(epoch FROM (e.exam_start - a.scheduled_start)) / 60.0, 1),
       e.status = 'completed'
FROM staging.exams e
JOIN staging.appointments a USING (appointment_id)
JOIN marts.dim_scanner s ON s.scanner_id = e.scanner_id AND s.is_current;`,
          expect:
            "The insert affects fewer rows than staging.exams. Find out why before moving on — the missing-appointment quirk is the likely cause."
        },
        {
          title: "Make the load idempotent in one transaction",
          body:
            "Truncate and reload inside BEGIN/COMMIT is honest for a small warehouse and safe to rerun. Upserts are the alternative; the point is that the second run cannot duplicate anything.",
          code: `# sql/30_load_marts.sql
BEGIN;

TRUNCATE marts.fct_exams, marts.fct_scanner RESTART IDENTITY CASCADE;
-- dim_date is deterministic, so rebuilding it is also safe.
TRUNCATE marts.dim_date CASCADE;

-- ...the dim_date, dim_scanner and fct_exams statements from above...

COMMIT;

-- run it twice, then compare:
SELECT count(*) AS exams, sum(exam_minutes) AS minutes FROM marts.fct_exams;`,
          expect: "The two counts are identical on the second run. A rerun that changes numbers is a bug, not a refresh."
        },
        {
          group: "Prove it",
          title: "Reconcile against the source with five queries",
          body:
            "Reconciliation is not optional decoration. Pick counts and sums that would catch a fan-out: a bad join doubles rows and inflates totals immediately.",
          code: `-- counts must match staging exactly
SELECT (SELECT count(*) FROM staging.exams WHERE status = 'completed') AS staging_completed,
       (SELECT count(*) FROM marts.fct_exams WHERE is_completed)       AS mart_completed;

-- no duplicate exams in the fact
SELECT exam_id, count(*) FROM marts.fct_exams GROUP BY 1 HAVING count(*) > 1;

-- dimensions must not fan out the fact
SELECT count(*) FROM marts.fct_exams f
JOIN marts.dim_scanner s ON s.scanner_sk = f.scanner_sk;
-- must equal count(*) from marts.fct_exams

-- totals must survive the join
SELECT sum(exam_minutes) FROM marts.fct_exams;`,
          expect:
            "Counts match, the duplicate query returns zero rows, and the join does not increase the row count."
        },
        {
          group: "Review",
          title: "Write the one-page rationale",
          body:
            "Name the grain, the keys and why each dimension earns its place. Then name one thing you deliberately did not model — that answer is what separates a design review from a description.",
          code: `# Design rationale

## Grain
fct_exams is one row per completed exam. Duplicate source rows were collapsed by
kept-earliest-start, tie-broken on technologist_id.

## Keys
- Surrogate integer keys on dimensions so history can add rows without breaking joins.
- Natural keys retained (scanner_id, exam_id) for reconciliation and debugging.

## Why these dimensions
- dim_scanner: utilisation and downtime questions are per machine and per version.
- dim_protocol: slot length and overrun questions need planned minutes.
- dim_date: every report filters by week, weekday and month; a generated calendar
  prevents five different week-start conventions.

## Deliberately not modelled (yet)
- Radiologist dimension. It would earn its place when the report asks about reading
  capacity, which is not one of the six questions.
- A junk dimension for status flags. Four values in one column is cheaper to read.`,
          expect: "The rationale is under a page and contains no screenshots."
        },
        {
          group: "Pass the gate",
          title: "Rehearse the five-minute design review",
          body:
            "Say it out loud, no notes, to a person or a recording. If you reach for the diagram to explain the grain, the model is not clear enough yet.",
          code: `# timer on, then answer these in order:
# 1. What is the grain of each fact?
# 2. Why surrogate keys on dimensions?
# 3. Which dimension would you add first and why?
# 4. Where would this model fan out, and what stops it?
# 5. What did you choose not to model?`,
          expect: "Five answers in five minutes with the schema open but untouched."
        }
      ]
    },

    5: {
      summary:
        "Seven steps. You build the reusable metric layer, deduplicate with provenance, and prove a performance change with EXPLAIN ANALYZE instead of a feeling.",
      steps: [
        {
          group: "Metrics",
          title: "Build the turnaround metric with percentiles",
          body:
            "Averages hide the tail that operations actually feels. median and p90 per body part and site is the first metric any radiology lead will ask for.",
          code: `# sql/40_metrics.sql
CREATE OR REPLACE VIEW marts.metric_turnaround AS
SELECT e.body_part,
       e.site,
       count(*) AS exams,
       round((percentile_cont(0.5) WITHIN GROUP (
         ORDER BY extract(epoch FROM (r.signed_at - e.exam_end)) / 60))::numeric, 1) AS median_minutes,
       round((percentile_cont(0.9) WITHIN GROUP (
         ORDER BY extract(epoch FROM (r.signed_at - e.exam_end)) / 60))::numeric, 1) AS p90_minutes
FROM staging.exams e
JOIN staging.reports r USING (exam_id)
WHERE r.signed_at IS NOT NULL
  AND e.exam_end IS NOT NULL
GROUP BY 1, 2;`,
          expect:
            "One row per body part and site. Median is lower than p90 in every row; if it is not, check for negative intervals from bad timestamps."
        },
        {
          title: "Add a rolling seven-day utilisation view",
          body:
            "The window frame is the whole trick: ROWS BETWEEN 6 PRECEDING AND CURRENT ROW gives a seven-day total without a self-join per day.",
          code: `CREATE OR REPLACE VIEW marts.metric_weekly_load AS
WITH daily AS (
  SELECT scanner_id, exam_start::date AS day, count(*) AS exams
  FROM staging.exams
  WHERE status = 'completed'
  GROUP BY 1, 2
)
SELECT scanner_id, day, exams,
       sum(exams) OVER (PARTITION BY scanner_id ORDER BY day
                        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS exams_7d,
       round(avg(exams) OVER (PARTITION BY scanner_id ORDER BY day
                        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS avg_7d,
       exams - lag(exams) OVER (PARTITION BY scanner_id ORDER BY day) AS day_change
FROM daily;`,
          expect:
            "The first six rows of each scanner have a partial window. That is correct and worth a comment — do not 'fix' it with a filter."
        },
        {
          group: "Correctness",
          title: "Deduplicate with a rule you can defend",
          body:
            "Keep the latest read, keep the row count it collapsed, and never lose the fact that a duplicate existed. Provenance is how you answer 'why did yesterday's number change?'",
          code: `CREATE OR REPLACE VIEW staging.reports_deduped AS
WITH ranked AS (
  SELECT r.*,
         row_number() OVER (
           PARTITION BY exam_id
           ORDER BY read_start DESC NULLS LAST, radiologist_id
         ) AS rn,
         count(*) OVER (PARTITION BY exam_id) AS source_rows
  FROM staging.reports r
)
SELECT exam_id, radiologist_id, read_start, signed_at, read_minutes,
       source_rows,
       source_rows > 1 AS was_duplicated
FROM ranked
WHERE rn = 1;`,
          expect:
            "count(*) from the view equals the number of distinct exam_ids in staging.reports, and was_duplicated is true for a handful of rows."
        },
        {
          title: "Turn quality rules into SQL that can fail",
          body:
            "A check must return the offending rows, not a boolean, so a failure tells you what to fix. In week 6 these become dbt tests; today they are a script.",
          code: `# sql/50_quality_checks.sql
-- 1. Uniqueness
SELECT 'duplicate_exam_id' AS check, exam_id, count(*) AS n
FROM staging.exams GROUP BY 1, 2 HAVING count(*) > 1;

-- 2. Referential integrity
SELECT 'exam_without_appointment' AS check, e.exam_id
FROM staging.exams e
LEFT JOIN staging.appointments a USING (appointment_id)
WHERE a.appointment_id IS NULL;

-- 3. Accepted values
SELECT 'unexpected_status' AS check, status, count(*)
FROM staging.appointments
WHERE status NOT IN ('completed', 'no_show', 'cancelled', 'arrived_not_completed')
GROUP BY 2;

-- 4. Freshness
SELECT 'stale_exams' AS check, max(exam_start) AS latest
FROM staging.exams
HAVING max(exam_start) < now() - interval '30 days';`,
          expect:
            "Checks 1–3 return zero rows. Check 4 returns nothing while you are working with synthetic history, and would fire on a real feed that stopped."
        },
        {
          group: "Performance",
          title: "Capture a slow plan before you touch anything",
          body:
            "Timing must come from EXPLAIN ANALYZE, not from a stopwatch on a warm cache. Save the plan text to docs/ so the before/after claim is reproducible.",
          code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT scanner_id, date_trunc('month', exam_start) AS month, count(*)
FROM staging.exams
WHERE body_part = 'Brain'
GROUP BY 1, 2
ORDER BY 2;

-- save the output, then add the index the predicate wants:
CREATE INDEX IF NOT EXISTS idx_exams_body_part_start
  ON staging.exams (body_part, exam_start);

ANALYZE staging.exams;
-- rerun the same EXPLAIN and save it as the "after" plan`,
          expect:
            "The before plan is a Seq Scan with actual time; the after plan uses the index. On 5,473 rows Postgres may still prefer a Seq Scan — that is a correct choice at this size."
        },
        {
          title: "Write the performance note honestly",
          body:
            "If the index is not used, say so and explain why the planner is right at this scale. That paragraph is more valuable in an interview than a fabricated 40x speedup.",
          code: `# Performance note

Query: monthly exam count for body_part = 'Brain'.

Before: Seq Scan on staging.exams, 5,473 rows, ~4.1 ms, 92 buffers.
After adding idx_exams_body_part_start: Index Scan, ~1.3 ms at this size.

The planner still chooses a Seq Scan when the filtered set is a large share of the
table, which is correct. The index matters at 50M+ rows or when the predicate is
selective; the plan shows the access path changes when the row count grows.

What I would do next: partition fct_exams by month before adding more indexes.`,
          expect: "docs/performance.md contains both plan snippets, the timings you measured, and one next step."
        },
        {
          group: "Pass the gate",
          title: "Verify the metric layer against a hand calculation",
          body:
            "Pick any body part and compute median turnaround by hand or with pandas. If the numbers differ, one of you is wrong — and it is worth finding out which before week 10.",
          code: `python - <<'PY'
import pandas as pd
e = pd.read_csv("data/exams.csv", parse_dates=["exam_start", "exam_end"])
r = pd.read_csv("data/reports.csv", parse_dates=["signed_at"])
m = e.merge(r, on="exam_id")
m = m[(m.status == "completed") & m.signed_at.notna() & m.exam_end.notna()]
m["turnaround"] = (m.signed_at - m.exam_end).dt.total_seconds() / 60
print(m.groupby("body_part")["turnaround"].median().round(1).sort_values())
PY`,
          expect:
            "The pandas medians are within a rounding error of marts.metric_turnaround. Duplicates are the usual reason they differ."
        }
      ]
    },

    6: {
      summary:
        "Nine steps. You rebuild the SQL you wrote by hand as a layered dbt project, with sources, tests, docs and lineage. Keep the old SQL folder: it is your reference implementation.",
      steps: [
        {
          group: "Scaffold",
          title: "Install dbt in its own environment",
          body:
            "Separate environment, separate lockfile. dbt and Airflow move at different speeds, and sharing one venv is how a Friday disappears.",
          code: `uv venv .venv-dbt
source .venv-dbt/bin/activate
uv pip install dbt-postgres
dbt --version`,
          expect: "dbt Core with the postgres adapter is installed; the version is printed for both."
        },
        {
          title: "Create the project and the profile",
          body:
            "The profile holds credentials and stays out of Git; the project holds models and is committed. dbt init can create both, but writing profiles.yml yourself is clearer.",
          code: `dbt init mri_dbt   # choose postgres, schema analytics

# ~/.dbt/profiles.yml
mri_dbt:
  target: dev
  outputs:
    dev:
      type: postgres
      host: localhost
      port: 5432
      user: postgres
      password: postgres
      dbname: mri
      schema: analytics
      threads: 4

dbt debug --project-dir mri_dbt`,
          expect: "dbt debug reports 'All checks passed!' and names the mri database."
        },
        {
          title: "Declare sources once, with freshness",
          body:
            "Models must never hard-code schema.table. Declaring sources gives you lineage, freshness and a single place to change when the raw schema moves.",
          code: `# mri_dbt/models/staging/_sources.yml
version: 2

sources:
  - name: raw
    schema: staging
    tables:
      - name: exams
        loaded_at_field: exam_start
        freshness:
          warn_after: {count: 2, period: day}
          error_after: {count: 7, period: day}
      - name: appointments
      - name: reports
      - name: scanner_logs
      - name: scanners
      - name: patients`,
          expect:
            "dbt source freshness --project-dir mri_dbt runs and reports PASS or WARN with a timestamp. It will warn on synthetic history, which is expected."
        },
        {
          group: "Layer the models",
          title: "Staging: one model per source, renamed and typed",
          body:
            "Staging does three things only: rename, cast, and pick columns. No joins, no business logic. Every later bug is easier to find when staging is boring.",
          code: `-- mri_dbt/models/staging/stg_exams.sql
with source as (
    select * from {{ source('raw', 'exams') }}
),

renamed as (
    select
        exam_id,
        appointment_id,
        patient_key,
        scanner_id,
        site,
        protocol,
        body_part,
        study_uid,
        series_count::int            as series_count,
        exam_start::timestamp        as exam_start,
        exam_end::timestamp          as exam_end,
        status,
        technologist_id
    from source
)

select * from renamed`,
          expect: "dbt run --select stg_exams creates analytics.stg_exams as a view with 5,473 rows."
        },
        {
          title: "Intermediate: join once, in one place",
          body:
            "Wait minutes need appointments; turnaround needs reports. Do those joins in intermediate so two marts cannot disagree about the same definition.",
          code: `-- mri_dbt/models/intermediate/int_exam_operations.sql
with exams as (
    select * from {{ ref('stg_exams') }}
),
appointments as (
    select * from {{ ref('stg_appointments') }}
),
reports as (
    select exam_id, signed_at
    from {{ ref('stg_reports') }}
    where signed_at is not null
)

select
    e.exam_id,
    e.scanner_id,
    e.site,
    e.protocol,
    e.body_part,
    e.exam_start,
    e.exam_end,
    round(extract(epoch from (e.exam_end - e.exam_start)) / 60.0, 1) as exam_minutes,
    round(extract(epoch from (e.exam_start - a.scheduled_start)) / 60.0, 1) as wait_minutes,
    round(extract(epoch from (r.signed_at - e.exam_end)) / 60.0, 1)      as turnaround_minutes
from exams e
left join appointments a using (appointment_id)
left join reports r using (exam_id)`,
          expect:
            "A left join keeps exams with no report. Dropping those rows would silently delete the backlog you are trying to measure."
        },
        {
          title: "Marts: dimensions and facts with surrogate keys",
          body:
            "Generate surrogate keys in the model with row_number over a stable ordering, so a rebuild produces the same keys. Random keys make diffs unreadable.",
          code: `-- mri_dbt/models/marts/dim_scanner.sql
select
    row_number() over (order by scanner_id) as scanner_sk,
    scanner_id,
    site,
    manufacturer,
    model,
    software_version,
    field_strength_t
from {{ ref('stg_scanners') }}

-- mri_dbt/models/marts/fct_exams.sql
select
    e.exam_id,
    s.scanner_sk,
    e.exam_start::date as date_key,
    e.site, e.protocol, e.body_part,
    e.exam_start,
    e.exam_minutes,
    e.wait_minutes,
    e.turnaround_minutes,
    e.turnaround_minutes is not null as is_reported
from {{ ref('int_exam_operations') }} e
left join {{ ref('dim_scanner') }} s using (scanner_id)`,
          expect: "dbt run builds eleven or more models in dependency order, with no circular refs."
        },
        {
          group: "Test and document",
          title: "Write tests that encode your assumptions",
          body:
            "Every unique key, every foreign key, every column with a known value set. Twelve tests is a floor, not a target — test the things that would embarrass you in a demo.",
          code: `# mri_dbt/models/marts/_marts.yml
version: 2

models:
  - name: fct_exams
    description: One row per exam, with duration, wait and turnaround in minutes.
    columns:
      - name: exam_id
        description: Natural key from the RIS export.
        data_tests: [unique, not_null]
      - name: scanner_sk
        data_tests:
          - relationships:
              to: ref('dim_scanner')
              field: scanner_sk
      - name: exam_minutes
        data_tests:
          - dbt_utils.accepted_range:
              min_value: 0
              max_value: 240
  - name: dim_scanner
    columns:
      - name: scanner_sk
        data_tests: [unique, not_null]`,
          expect:
            "dbt build runs models and tests together and every test passes. On dbt 1.7 or older, use tests: instead of data_tests:."
        },
        {
          title: "Build from scratch and open the docs",
          body:
            "A green build on a database that already has tables proves nothing. Drop the analytics schema first, then build — that is the state a reviewer will be in.",
          code: `psql "postgresql://postgres:postgres@localhost:5432/mri" -c "DROP SCHEMA IF EXISTS analytics CASCADE;"

cd mri_dbt
dbt build
dbt docs generate
dbt docs serve --port 8081`,
          expect:
            "All models and tests pass from empty. The docs site shows lineage from source to fct_exams — screenshot that DAG for your README."
        },
        {
          group: "Pass the gate",
          title: "Break a test, explain the failure, then fix it",
          body:
            "Comment out a where clause in a staging model or duplicate a row, run dbt build, and read the failure the way you would read a scanner fault code. Then revert.",
          code: `# in stg_appointments.sql, temporarily remove a filter or cast:
dbt build --select stg_appointments+
# read which test failed and how many rows it found
git checkout -- models/staging/stg_appointments.sql
dbt build --select stg_appointments+`,
          expect:
            "You can name the failing test, the row count it reported, and the model that caused it — in one breath, no clicking around."
        }
      ]
    },

    7: {
      summary:
        "Seven steps. Incremental models, a snapshot with real history, and CI that refuses a broken pull request. This is the week the project starts behaving like production.",
      steps: [
        {
          group: "Incremental",
          title: "Convert fct_exams to an incremental model",
          body:
            "delete+insert with a unique key is the safest default on Postgres: reruns replace rows instead of appending them. The three-day lookback is what catches late-arriving exams.",
          code: `-- mri_dbt/models/marts/fct_exams.sql
{{
    config(
        materialized='incremental',
        unique_key='exam_id',
        incremental_strategy='delete+insert',
        on_schema_change='append_new_columns'
    )
}}

select
    e.exam_id,
    s.scanner_sk,
    e.exam_start::date as date_key,
    e.site, e.protocol, e.body_part,
    e.exam_start,
    e.exam_minutes,
    e.wait_minutes,
    e.turnaround_minutes,
    e.turnaround_minutes is not null as is_reported
from {{ ref('int_exam_operations') }} e
left join {{ ref('dim_scanner') }} s using (scanner_id)

{% if is_incremental() %}
where e.exam_start >= (
    select coalesce(max(exam_start), '1900-01-01'::timestamp) - interval '3 days'
    from {{ this }}
)
{% endif %}`,
          expect:
            "The first dbt run does a full build and creates the table. Later runs log an incremental insert with far fewer rows."
        },
        {
          title: "Prove idempotency with counts, not confidence",
          body:
            "Run the model three times and compare. Any change in row count or sum means your filter or key is wrong — fix it now, before Airflow hides the problem inside a schedule.",
          code: `cd mri_dbt
for i in 1 2 3; do
  dbt run --select fct_exams
done

psql "postgresql://postgres:postgres@localhost:5432/mri" -c \
  "select count(*) as rows, round(sum(exam_minutes),1) as minutes from analytics.fct_exams;"`,
          expect:
            "The same count and the same minute total after every run. If the count grows, your unique_key is not unique in the model."
        },
        {
          group: "History",
          title: "Snapshot the scanner inventory",
          body:
            "A snapshot records what a table looked like each time dbt ran. Use strategy check so you only get a new version when software_version or site actually changes.",
          code: `-- mri_dbt/snapshots/scanner_versions.sql
{% snapshot scanner_versions %}

{{
    config(
        target_schema='snapshots',
        unique_key='scanner_id',
        strategy='check',
        check_cols=['software_version', 'site']
    )
}}

select * from {{ source('raw', 'scanners') }}

{% endsnapshot %}`,
          expect:
            "dbt snapshot creates snapshots.scanner_versions with three rows, dbt_valid_from set and dbt_valid_to null."
        },
        {
          title: "Create a fake change and query history as of a date",
          body:
            "Without a change there is no history to prove. Update one scanner, snapshot again, then ask the table what was true on a past date.",
          code: `psql "postgresql://postgres:postgres@localhost:5432/mri" -c \
  "update staging.scanners set software_version = 'syngo XA31' where scanner_id = 'MR-01';"

cd mri_dbt && dbt snapshot

psql "postgresql://postgres:postgres@localhost:5432/mri" <<'SQL'
select scanner_id, software_version, dbt_valid_from, dbt_valid_to
from snapshots.scanner_versions
order by scanner_id, dbt_valid_from;

-- as-of query: what version was MR-01 running on 2026-01-15?
select software_version
from snapshots.scanner_versions
where scanner_id = 'MR-01'
  and '2026-01-15'::date between dbt_valid_from::date
      and coalesce(dbt_valid_to::date, '9999-12-31');
SQL`,
          expect:
            "Two rows for MR-01: the old version with a dbt_valid_to, the new one still current. The as-of query returns exactly one row."
        },
        {
          group: "Contracts and CI",
          title: "Declare the exposure your report depends on",
          body:
            "An exposure tells dbt that a Power BI report depends on fct_exams. It appears in lineage and in CI selection — the difference between a model and a product.",
          code: `# mri_dbt/models/marts/_exposures.yml
version: 2

exposures:
  - name: northstar_ops_report
    label: Northstar operations report
    type: dashboard
    maturity: high
    url: https://app.powerbi.com/
    description: Scanner utilisation, turnaround and backlog for the ops lead.
    depends_on:
      - ref('fct_exams')
      - ref('dim_scanner')
      - ref('fct_scanner_uptime')
    owner:
      email: you@example.com`,
          expect:
            "dbt ls --select exposures:* lists the exposure, and the docs lineage now ends at a dashboard instead of a table."
        },
        {
          title: "Write the slim CI workflow",
          body:
            "Build only what changed and its children, deferred against the production manifest. That keeps a pull request to seconds instead of rebuilding the whole warehouse.",
          code: `# .github/workflows/dbt-ci.yml
name: dbt CI

on:
  pull_request:
    paths: ['mri_dbt/**', 'sql/**']

jobs:
  build:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: mri
        ports: ['5432:5432']
        options: >-
          --health-cmd pg_isready --health-interval 10s
          --health-timeout 5s --health-retries 5
    env:
      PGHOST: localhost
      PGUSER: postgres
      PGPASSWORD: postgres
      PGDATABASE: mri
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.12' }
      - run: pip install dbt-postgres
      - run: python starter/generate_mri_data.py --out data
      - run: ./load.sh
      - run: psql "postgresql://postgres:postgres@localhost:5432/mri" -f sql/10_staging.sql
      - run: |
          cd mri_dbt
          dbt deps
          dbt build --select state:modified+ --defer --state ../prod-manifest`,
          expect:
            "Commit a profiles.yml that reads PGHOST/PGUSER/PGPASSWORD, and upload a production manifest artifact first (dbt parse --target-path ../prod-manifest on main)."
        },
        {
          group: "Pass the gate",
          title: "Break a test on a branch and watch CI go red",
          body:
            "A green check nobody has seen fail is decoration. Break uniqueness, open a pull request, read the failing test name, then fix it in a second commit.",
          code: `git checkout -b test/duplicate-exams
# append to stg_exams.sql:  union all select * from {{ source('raw','exams') }} limit 5
cd mri_dbt && dbt build --select stg_exams+
# expect: FAIL unique_stg_exams_exam_id
git checkout -- models/staging/stg_exams.sql
git commit -am "Week 7: incremental fact, snapshot and slim CI"
git push -u origin test/duplicate-exams
gh pr create --fill && gh pr merge --squash`,
          expect:
            "The first CI run fails on a named test with a row count; the second is green. Screenshot both states for your README."
        }
      ]
    },

    8: {
      summary:
        "Seven steps. One DAG runs the whole platform on a schedule, retries when a task fails, and backfills seven days without duplicating a row.",
      steps: [
        {
          group: "Airflow up",
          title: "Start Airflow with the official Compose file",
          body:
            "Keep Airflow in its own folder so its compose file never collides with the warehouse. The init step creates the metadata database and the admin user.",
          code: `mkdir -p ~/airflow-local && cd ~/airflow-local
curl -LfO 'https://airflow.apache.org/docs/apache-airflow/2.10.5/docker-compose.yaml'
mkdir -p ./dags ./logs ./plugins ./config
echo -e "AIRFLOW_UID=$(id -u)" > .env
docker compose up airflow-init
docker compose up -d
docker compose ps`,
          expect:
            "http://localhost:8080 loads and the airflow / airflow account signs in. All containers are Up, and airflow-scheduler is not restarting."
        },
        {
          title: "Mount the project and let Airflow reach Postgres",
          body:
            "Airflow runs in containers, so it needs your code mounted and a route to the database. On Docker Desktop, host.docker.internal already points at your machine; on Linux add the gateway mapping.",
          code: `# edit ~/airflow-local/docker-compose.yaml, in x-airflow-common:
#   volumes: add
#     - /absolute/path/to/mri-de-lab:/opt/airflow/mri-de-lab
#     - /absolute/path/to/mri-de-lab/airflow/dags:/opt/airflow/dags/northstar
#   environment: add
#     - PGHOST=host.docker.internal
#     - PGUSER=postgres
#     - PGPASSWORD=postgres
#     - PGDATABASE=mri
#   extra_hosts: add (Linux only)
#     - "host.docker.internal:host-gateway"

docker compose up -d
docker compose exec airflow-scheduler python -c \
  "import psycopg; print('db reachable')"`,
          expect:
            "The scheduler container prints db reachable. If it cannot import psycopg, install it in the Airflow image or use a BashOperator running dbt from the mounted venv."
        },
        {
          group: "The DAG",
          title: "Write a DAG that reads like a runbook",
          body:
            "Task boundaries are the design: ingest, transform, test. One giant task that shells out to a script hides where a failure happened and cannot be retried partially.",
          code: `# airflow/dags/northstar_daily.py
from __future__ import annotations

import pendulum
from airflow.decorators import dag, task
from airflow.operators.bash import BashOperator

PROJECT = "/opt/airflow/mri-de-lab"
DBT = f"{PROJECT}/mri_dbt"


def alert(context):
    ti = context["task_instance"]
    print(f"ALERT {ti.dag_id}.{ti.task_id} failed on try {ti.try_number}")


@dag(
    dag_id="northstar_daily",
    start_date=pendulum.datetime(2026, 1, 1, tz="UTC"),
    schedule="0 5 * * *",
    catchup=False,
    default_args={
        "retries": 2,
        "retry_delay": pendulum.duration(minutes=5),
        "on_failure_callback": alert,
    },
    tags=["northstar", "mri"],
)
def northstar_daily():
    @task
    def ingest_ris() -> int:
        import subprocess
        subprocess.run(
            ["python", f"{PROJECT}/ingestion/ris_api.py",
             "--out", f"{PROJECT}/data/ris_api"],
            check=True,
        )
        return 13

    dbt_run = BashOperator(
        task_id="dbt_run",
        bash_command=f"cd {DBT} && dbt run --profiles-dir .",
    )
    dbt_test = BashOperator(
        task_id="dbt_test",
        bash_command=f"cd {DBT} && dbt test --profiles-dir .",
    )

    ingest_ris() >> dbt_run >> dbt_test


northstar_daily()`,
          expect:
            "The DAG appears within 30 seconds, unpaused, with three tasks and a straight-line graph. Read the doc_md out loud — if it is empty, add one."
        },
        {
          title: "Make failure loud but not fatal",
          body:
            "Retries with backoff handle a flaky API; an alert callback handles the third failure. Test the callback with a deliberately broken command, not by trusting the argument name.",
          code: `# add a temporary task that always fails:
@task
def broken():
    raise RuntimeError("simulated scanner outage")

ingest_ris() >> dbt_run >> dbt_test
dbt_test >> broken()`,
          expect:
            "After two retries the task is red, the scheduler log shows 'ALERT' with the task id and try number, and the rest of the DAG is unaffected. Remove the task afterwards."
        },
        {
          group: "Run and backfill",
          title: "Trigger one run and read the logs",
          body:
            "Triggers and reads, rather than clicking until it looks right. The log is where you confirm which rows each task actually touched.",
          code: `docker compose exec airflow-scheduler airflow dags list-runs -d northstar_daily
docker compose exec airflow-scheduler airflow dags trigger northstar_daily

# after it finishes
docker compose exec airflow-scheduler airflow tasks states-for-dag-run \
  northstar_daily <run_id>`,
          expect:
            "All three tasks succeed. The dbt_run log shows the models selected, and dbt_test shows a PASS count with zero failures."
        },
        {
          title: "Backfill seven days and prove idempotency",
          body:
            "Backfill is the operation that exposes non-idempotent models. Take a count before, backfill, and take it again — the number must not move.",
          code: `DB="postgresql://postgres:postgres@localhost:5432/mri"

psql "$DB" -c "select count(*) from analytics.fct_exams;"

docker compose exec airflow-scheduler airflow dags backfill northstar_daily \
  --start-date 2026-03-01 --end-date 2026-03-07

psql "$DB" -c "select count(*) from analytics.fct_exams;"
psql "$DB" -c "select exam_id, count(*) from analytics.fct_exams group by 1 having count(*) > 1;"`,
          expect:
            "Identical counts before and after, and zero duplicate exam_ids. If the count moved, the incremental filter is being bypassed."
        },
        {
          group: "Pass the gate",
          title: "Write the runbook the gate asks for",
          body:
            "Six sections, one page. The runbook is written for the version of you at 7am who did not sleep — short sentences, exact commands, no theory.",
          code: `# Runbook — northstar_daily

## What it does
Ingest RIS pages → dbt run → dbt test, daily at 05:00 UTC.

## Check health
    airflow dags list-runs -d northstar_daily
    airflow tasks states-for-dag-run northstar_daily <run_id>

## Common failures
1. RIS page missing / unreadable → rerun the task; the extractor is idempotent.
2. dbt test failed on unique_fct_exams_exam_id → check duplicate exams in raw.
3. Postgres unreachable → docker compose ps, then restart mri-pg.

## Backfill
    airflow dags backfill northstar_daily --start-date YYYY-MM-DD --end-date YYYY-MM-DD
    # then verify: select count(*) from analytics.fct_exams;

## Escalate
Owner, channel, and what to include in the message: run id, failing task, first error line.`,
          expect:
            "Someone who has never seen the DAG can use this page to diagnose a red task without asking you a question."
        }
      ]
    },

    9: {
      summary:
        "Seven steps. A watermarked, retrying extractor, a contract that quarantines bad rows, and a simulated outage you recover from on purpose.",
      steps: [
        {
          group: "Understand the feed",
          title: "Inspect the paginated RIS payload",
          body:
            "Before writing a loop, know the envelope: page, page_size, total_pages, next, generated_at and a data array. The next field is a filename here — in production it would be a URL.",
          code: `python - <<'PY'
import json
from pathlib import Path

page = json.loads(Path("data/ris_api/appointments_page_01.json").read_text())
print(list(page.keys()))
print("rows:", len(page["data"]), "pages:", page["total_pages"], "next:", page["next"])
print(page["data"][0])
PY`,
          expect:
            "Printed keys and one record with appointment_id, patient_key, scanner_id, scheduled_start, scheduled_minutes, protocol, body_part, status, referral_source."
        },
        {
          group: "Extract",
          title: "Write the watermarked extractor",
          body:
            "The watermark is the latest scheduled_start already landed. Retries live around the fetch, not around the whole run, so a transient failure does not re-read 12 pages.",
          code: `# ingestion/ris_api.py
import argparse
import json
import time
from datetime import datetime, timezone
from pathlib import Path

STATE = Path("state/ris_watermark.json")
MANIFEST = Path("data/_manifests/ris_runs.jsonl")


def fetch(page_file: Path, attempts: int = 3) -> dict:
    for attempt in range(1, attempts + 1):
        try:
            return json.loads(page_file.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as err:
            if attempt == attempts:
                raise RuntimeError(f"cannot read {page_file}: {err}") from err
            time.sleep(2 ** attempt)  # 2s, 4s backoff


def main(argv=None) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args(argv)

    watermark = None
    if STATE.exists():
        watermark = json.loads(STATE.read_text())["max_scheduled_start"]

    rows, page_file, pages = [], Path(args.out) / "appointments_page_01.json", 0
    while page_file:
        payload = fetch(page_file)
        pages += 1
        rows.extend(payload["data"])
        page_file = (Path(args.out) / payload["next"]) if payload.get("next") else None

    new_rows = [r for r in rows if watermark is None or r["scheduled_start"] > watermark]

    out = Path(args.out) / "landed_appointments.jsonl"
    with out.open("w", encoding="utf-8") as handle:
        for row in new_rows:
            handle.write(json.dumps(row) + "\\n")

    latest = max((r["scheduled_start"] for r in rows), default=watermark)
    STATE.parent.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps({"max_scheduled_start": latest}))

    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    with MANIFEST.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps({
            "run_at": datetime.now(timezone.utc).isoformat(),
            "pages_read": pages,
            "rows_seen": len(rows),
            "rows_written": len(new_rows),
            "watermark_before": watermark,
            "watermark_after": latest,
        }) + "\\n")

    print(f"pages={pages} seen={len(rows)} written={len(new_rows)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())`,
          expect:
            "First run prints pages=13 seen=6432 written=6432. A second run prints written=0, because the watermark is now at the newest appointment."
        },
        {
          title: "Inspect the manifest and the landed file",
          body:
            "The manifest is the audit trail: which run, how many pages, how many rows, and where the watermark moved. Landed files are written once and never edited.",
          code: `cat data/_manifests/ris_runs.jsonl
wc -l data/ris_api/landed_appointments.jsonl
head -1 data/ris_api/landed_appointments.jsonl
cat state/ris_watermark.json`,
          expect:
            "Two manifest lines with different row counts, one JSON object per landed appointment, and a watermark equal to the newest scheduled_start in the feed."
        },
        {
          group: "Contract",
          title: "Validate the contract and quarantine offenders",
          body:
            "A contract is code, not a wiki page. Bad rows go to quarantine with a reason so a human can fix them; silently dropping rows is how dashboards start lying.",
          code: `-- sql/60_quarantine.sql
CREATE SCHEMA IF NOT EXISTS ops;

CREATE TABLE IF NOT EXISTS ops.quarantine (
  quarantine_id bigserial PRIMARY KEY,
  source        text NOT NULL,
  reason        text NOT NULL,
  payload       jsonb NOT NULL,
  quarantined_at timestamptz NOT NULL DEFAULT now()
);`,
          code2: `# ingestion/contract.py
import json
from datetime import datetime

REQUIRED = ["appointment_id", "patient_key", "scanner_id", "scheduled_start", "status"]
STATUSES = {"completed", "no_show", "cancelled", "arrived_not_completed"}


def validate_row(row: dict) -> str | None:
    missing = [k for k in REQUIRED if not row.get(k)]
    if missing:
        return f"missing:{','.join(missing)}"
    try:
        datetime.fromisoformat(row["scheduled_start"])
    except ValueError:
        return "bad_timestamp"
    if row["status"] not in STATUSES:
        return f"bad_status:{row['status']}"
    if int(row.get("scheduled_minutes", 0)) <= 0:
        return "bad_duration"
    return None


def split(rows: list[dict]) -> tuple[list[dict], list[dict]]:
    good, bad = [], []
    for row in rows:
        reason = validate_row(row)
        if reason:
            bad.append({"source": "ris_api", "reason": reason, "payload": row})
        else:
            good.append(row)
    return good, bad`,
          expect:
            "Feeding a row with status='NO_SHOW' or a missing appointment_id returns a reason string, not an exception."
        },
        {
          title: "Wire validation into the load and check the counts",
          body:
            "Every landed row must end up either in the warehouse or in quarantine. If those two numbers do not add up to rows_seen, you have a silent drop.",
          code: `from ingestion.contract import split

good, bad = split(new_rows)
print(f"good={len(good)} quarantined={len(bad)}")
# insert good into raw.ris_appointments, bad into ops.quarantine
# then reconcile:
psql "$DB" -c "select count(*) from raw.ris_appointments;"
psql "$DB" -c "select reason, count(*) from ops.quarantine group by 1;"`,
          expect:
            "good + quarantined equals rows_written in the manifest. Quarantine rows all have a reason you can explain in one sentence."
        },
        {
          group: "Reliability drill",
          title: "Kill the feed mid-load and recover",
          body:
            "Simulate the outage the way it happens: one page becomes unreadable halfway through. Then prove the rerun lands cleanly with no duplicates.",
          code: `mv data/ris_api/appointments_page_07.json /tmp/page_07.bak
python -m ingestion.ris_api --out data/ris_api
echo "exit: $?"

mv /tmp/page_07.bak data/ris_api/appointments_page_07.json
python -m ingestion.ris_api --out data/ris_api

psql "$DB" -c "select count(*), count(distinct appointment_id) from raw.ris_appointments;"`,
          expect:
            "The first run exits non-zero with a clear 'cannot read ...page_07' message after retries. The rerun succeeds, and raw row count equals distinct appointment ids."
        },
        {
          group: "Pass the gate",
          title: "Write the incident note and runbook entry",
          body:
            "Blameless, specific, short: what happened, what you saw, what you did, what would prevent it. Then add the detection step to the runbook.",
          code: `# Incident — 2026-04-11, RIS page 7 unreadable

## Detected by
DAG task ingest_ris failed after 3 attempts; alert printed the task id.

## Impact
No data lost. The load is watermark-based, so the partial run wrote nothing new.

## Timeline
05:00 run started · 05:02 page 7 read failed · 05:04 retries exhausted ·
05:09 page restored · 05:11 rerun succeeded, 0 duplicates.

## Prevention
1. Alert on manifest written == 0 for two consecutive scheduled runs.
2. Fail the DAG when pages_read != total_pages (add that assertion).
3. Page-level checksum recorded in the manifest.`,
          expect:
            "The note fits on one screen and names a detection gap you can fix this week."
        }
      ]
    },
    10: {
      summary:
        "Eight steps. A semantic model you can defend, measures that match your SQL, three report pages that answer the six questions, and row-level security that actually blocks a site.",
      steps: [
        {
          group: "Model",
          title: "Connect Power BI to the marts, not the raw tables",
          body:
            "Import only marts and dimensions. If a visual needs a join, the model is wrong — fix it in dbt, not with a Power Query merge that nobody else can see.",
          code: `# Power BI Desktop → Get data → PostgreSQL database
Server:     localhost:5432
Database:   mri
Connectivity: Import

# Tables to load
analytics.fct_exams
analytics.fct_appointments
analytics.fct_scanner_uptime
analytics.dim_scanner
analytics.dim_protocol
analytics.dim_date

# Power BI prompts for Npgsql if it is missing — install it, then reconnect.`,
          expect:
            "Six tables load and the row counts match psql exactly. A mismatch means you imported a view with filters or an old schema."
        },
        {
          title: "Build a star-schema model and mark the date table",
          body:
            "One-to-many, single direction, from dimension to fact. Hide every surrogate and natural key from the report view so nobody drags exam_id onto an axis.",
          code: `Relationships
  dim_date[date_key]            1 → * fct_exams[date_key]
  dim_scanner[scanner_sk]       1 → * fct_exams[scanner_sk]
  dim_scanner[scanner_sk]       1 → * fct_scanner_uptime[scanner_sk]
  dim_protocol[protocol]        1 → * fct_exams[protocol]

Date table
  Modeling → Mark as date table → dim_date[date_key]
  Sort month_name by month, day_name by iso_dow

Hide from report view: all *_sk, all *_key, is_current, valid_from, valid_to`,
          expect:
            "The model view shows three dimensions pointing at the facts, no bidirectional arrows, and the date table carries a calendar icon."
        },
        {
          group: "Measures",
          title: "Write the four measures the questions need",
          body:
            "Every DAX measure must agree with the SQL definition. Check one by putting the SQL result and the card side by side before you build a single visual.",
          code: `Exams = COUNTROWS ( fct_exams )

Median Turnaround (min) =
MEDIANX (
    FILTER ( fct_exams, NOT ISBLANK ( fct_exams[turnaround_minutes] ) ),
    fct_exams[turnaround_minutes]
)

No-show % =
DIVIDE (
    CALCULATE ( COUNTROWS ( fct_appointments ), fct_appointments[status] = "no_show" ),
    COUNTROWS ( fct_appointments )
)

Scanner Utilisation % =
DIVIDE (
    SUM ( fct_exams[exam_minutes] ),
    SUM ( fct_scanner_uptime[uptime_minutes] )
)

Unsigned Exams =
CALCULATE ( COUNTROWS ( fct_exams ), fct_exams[is_reported] = FALSE )

Turnaround vs Target =
VAR target = 60
RETURN DIVIDE ( [Median Turnaround (min)] - target, target )`,
          expect:
            "Median Turnaround matches marts.metric_turnaround for at least two body parts, and No-show % matches your week 3 SQL to one decimal."
        },
        {
          title: "Build three pages, each answering two questions",
          body:
            "Page = decision, not chart collection. Top row is the answer as KPI cards, middle is the trend, bottom is the table someone would export. One slicer panel, consistently placed.",
          code: `Page 1 — Capacity          (Q1, Q3)
  Cards: Exams, Scanner Utilisation %, Unsigned Exams
  Line:  exams by week, by scanner
  Matrix: scanner × weekday, exam_minutes
  Slicers: site, scanner, month

Page 2 — Turnaround        (Q2, Q6)
  Cards: Median Turnaround, Turnaround vs Target
  Bar:   median minutes by body part
  Line:  7-day rolling median with a target line
  Table: slowest protocols with slot overrun

Page 3 — Demand & downtime (Q4, Q5)
  Cards: No-show %, no-show appointments, downtime minutes
  Bar:   no-show % by referral source
  Area:  downtime minutes by week, faults annotated
  Table: days with the largest lost capacity`,
          expect:
            "Each page answers its questions with the top row alone. If a card needs a paragraph to interpret, rename it or replace it."
        },
        {
          group: "Security and shipping",
          title: "Add a site role and test it with View as role",
          body:
            "Row-level security that has never been tested is a claim, not a control. Create the role, then look at the report through it and confirm the numbers halve.",
          code: `# Modeling → Manage roles → Create
Role: Site - Central
Table: dim_scanner
DAX filter:  [site] = "Central"

# then: Modeling → View as → tick "Site - Central"
# Production note: map USERPRINCIPALNAME() to a site in a small security table
# rather than hard-coding one role per site.`,
          expect:
            "Under the role, every visual shows Central only and the scanner slicer lists one scanner. Exit View as and confirm the totals return."
        },
        {
          title: "Publish, export and capture evidence",
          body:
            "A .pbix alone is not portfolio evidence — most reviewers cannot open it. Ship the PDF export, three screenshots and the RLS test result.",
          code: `# Power BI Desktop
File → Export → Export to PDF            → powerbi/northstar-report.pdf
Screenshot each page                      → powerbi/page-1.png ... page-3.png
Publish → workspace                       → copy the report URL into the README

# measure dictionary lives with the code, not in a chat message
docs/measures.md`,
          expect:
            "A reviewer with no Power BI licence can see the report: PDF, screenshots and a written answer to each of the six questions."
        },
        {
          title: "Write the measure dictionary",
          body:
            "One row per measure: name, plain-English definition, the DAX, the SQL it must agree with, and the owner. This is the artefact that proves you understand the semantic layer.",
          code: `| Measure | Definition | Matches |
| --- | --- | --- |
| Exams | Count of exam rows in fct_exams | count(*) from staging.exams |
| Median Turnaround (min) | Median minutes from exam_end to signed_at, excluding unread | metric_turnaround.median_minutes |
| No-show % | No-show appointments ÷ all appointments | questions/05 |
| Scanner Utilisation % | Exam minutes ÷ scanner uptime minutes | questions/01 + logs |
| Unsigned Exams | Exams with no signed report | staging.reports where signed_at is null |
| Turnaround vs Target | (median − 60) ÷ 60 | n/a — report-only measure |`,
          expect:
            "Every measure has a SQL counterpart or is explicitly report-only. No measure is defined as 'whatever the card showed last week'."
        },
        {
          group: "Pass the gate",
          title: "Run the thirty-second stakeholder test",
          body:
            "Hand the report to someone who has not seen your work and ask which scanner is the bottleneck this month. Time them. Then remove whatever made them hesitate.",
          code: `# ask, in this order:
# 1. Which scanner is the bottleneck this month?          (30 seconds)
# 2. Where is turnaround worst, by body part?             (30 seconds)
# 3. Which referral source drives no-shows?               (30 seconds)
# write down every click they had to guess at`,
          expect:
            "All three answered without help. The fixes are usually: default slicer state, a clearer title, or a card that should have been a table."
        }
      ]
    },

    11: {
      summary:
        "Eight steps. Stop building parts and make one system start, run and verify with three commands. Scope honestly: the capstone is the smallest platform that answers all six questions.",
      steps: [
        {
          group: "Scope",
          title: "Turn six questions into acceptance criteria",
          body:
            "Each question becomes a testable statement with a number and a source. Anything you cannot write as a criterion is a wish, and wishes are what blow up week 12.",
          code: `# Capstone scope

| # | Question | Acceptance criterion | Source |
| --- | --- | --- | --- |
| Q1 | Underused scanner-hours | Report shows utilisation % per scanner per week | fct_exams + fct_scanner_uptime |
| Q2 | Median turnaround by body part | Card and table reconcile with SQL within 0.1 min | fct_exams |
| Q3 | Protocols running long | Table of median overrun minutes, top 10 protocols | fct_exams + dim_protocol |
| Q4 | No-shows by referral source | Bar chart, all four statuses represented | fct_appointments |
| Q5 | Capacity lost to downtime | Area chart by week, faults annotated | fct_scanner_uptime + scanner_logs |
| Q6 | Next four weeks of demand | 4-week forecast line with confidence note | fct_appointments |

## Explicitly out of scope
- Real-time ingestion, authentication for the report, cloud deployment.
- Radiologist-level productivity.`,
          expect:
            "Six rows, each with a criterion someone else could check. The out-of-scope list has at least two entries."
        },
        {
          title: "Write the cut list before you need it",
          body:
            "Decide now what goes if you run out of time. A smaller platform that works beats a bigger one that half-runs, and the decision is easier before you are tired.",
          code: `## If time runs short, cut in this order
1. Q6 forecast → replace with a simple 4-week moving average, labelled as such.
2. RLS → keep the role definition, demo it in View as, skip the published workspace.
3. Lineage UI → keep dbt docs generated locally, skip hosting it.
4. Never cut: tests, the runbook, the README quickstart.`,
          expect: "The cut list is committed before week 12 starts, so scope decisions are not made in a panic."
        },
        {
          group: "Stack",
          title: "One compose file, one .env.example",
          body:
            "Postgres is the warehouse; Airflow orchestrates. Keep every credential in .env, commit only the example, and use a healthcheck so 'up' means ready.",
          code: `# docker-compose.yml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: \${POSTGRES_USER}
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}
      POSTGRES_DB: \${POSTGRES_DB}
    ports: ["5432:5432"]
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${POSTGRES_USER} -d \${POSTGRES_DB}"]
      interval: 5s
      retries: 10

  airflow:
    image: apache/airflow:2.10.5
    command: standalone
    env_file: [.env]
    ports: ["8080:8080"]
    volumes:
      - ./airflow/dags:/opt/airflow/dags
      - .:/opt/airflow/project
    depends_on:
      postgres:
        condition: service_healthy

volumes:
  pgdata:

# .env.example
POSTGRES_USER=postgres
POSTGRES_PASSWORD=change-me
POSTGRES_DB=mri
PGHOST=postgres
AIRFLOW__CORE__LOAD_EXAMPLES=False`,
          expect:
            "docker compose config prints no warnings, and .env is in .gitignore while .env.example is committed."
        },
        {
          title: "Add a Makefile with three real commands",
          body:
            "The quickstart in your README is only true if one command does it. RECIPEPREFIX avoids the tab problem when people copy the file.",
          code: `# Makefile
.RECIPEPREFIX := >
.PHONY: up down pipeline verify reset

up:
> docker compose up -d --wait
> docker compose exec airflow airflow db migrate 2>/dev/null || true

pipeline:
> docker compose exec airflow airflow dags trigger northstar_daily

verify:
> docker compose exec postgres psql -U $$POSTGRES_USER -d $$POSTGRES_DB -f /sql/90_checks.sql

reset:
> docker compose down -v

down:
> docker compose down`,
          expect:
            "make up, make pipeline, make verify each return 0 on a clean machine. No step needs a second terminal or a remembered command."
        },
        {
          group: "Integrate",
          title: "Run the full path once, in order, by hand",
          body:
            "Before trusting the DAG, run each stage yourself and watch the row counts move. This is how you find the step that silently depends on a file you made in week 3.",
          code: `docker compose down -v && docker compose up -d --wait

python starter/generate_mri_data.py --out data
./load.sh                                  # raw
psql "$DB" -f sql/10_staging.sql           # staging
cd mri_dbt && dbt build && cd ..           # marts + tests
python -m ingestion.ris_api --out data/ris_api
psql "$DB" -f sql/90_checks.sql            # zero failures

# then, and only then:
make pipeline`,
          expect:
            "Every stage succeeds standalone, and the DAG run afterwards produces the same counts. A stage that only works inside Airflow is hiding an assumption."
        },
        {
          title: "Write the end-to-end test as a script",
          body:
            "The e2e test is a shell script with an exit code, not a checklist. It must start from nothing, because that is what a reviewer does.",
          code: `# scripts/e2e.sh
#!/usr/bin/env bash
set -euo pipefail

echo "1/5 reset";   docker compose down -v && docker compose up -d --wait
echo "2/5 data";    python starter/generate_mri_data.py --out data
echo "3/5 load";    ./load.sh && psql "$DB" -f sql/10_staging.sql
echo "4/5 build";   (cd mri_dbt && dbt build)
echo "5/5 verify";  psql "$DB" -f sql/90_checks.sql

echo "E2E OK"`,
          expect:
            "scripts/e2e.sh prints E2E OK on a clean machine. Run it twice in a row — the second run must also pass."
        },
        {
          group: "Record decisions",
          title: "Write three ADRs, including the one you rejected",
          body:
            "An ADR is one page: context, decision, consequences. The rejected option is the part interviewers remember, because it shows you weighed something.",
          code: `# ADR 001 — Postgres instead of a cloud warehouse

## Context
The dataset is 18 months and under 10k exams. The course must run offline and free.

## Decision
Run Postgres 16 in Docker as the warehouse.

## Consequences
+ Zero cost, reproducible, dbt-postgres is well documented.
− No separation of storage and compute; a real 500M-row table would need
  partitioning or a move to BigQuery/Snowflake.

## Rejected
DuckDB: excellent locally, but Airflow + dbt + BI tooling examples assume a server.

# ADR 002 — dbt for transformation, not Python
# ADR 003 — Power BI import mode, not DirectQuery`,
          expect:
            "Three ADRs in docs/adr/, each with a rejected alternative and a real consequence."
        },
        {
          group: "Pass the gate",
          title: "Run the one-command test and log the defects",
          body:
            "Fresh clone, three commands, dashboard refreshes. Every manual step you had to add is a defect — log it, then fix the important ones before week 12.",
          code: `cd /tmp && git clone <your repo> capstone-test && cd capstone-test
make up
make pipeline
make verify

# then, in Power BI: Home → Refresh
# log every manual step you needed:
#   DEF-01  README assumes uv is installed
#   DEF-02  dbt profile path hard-coded to /Users/me
#   DEF-03  Power BI refresh needs the Postgres service started manually`,
          expect:
            "A stranger's clone reaches a refreshed dashboard with three commands. The defect log is committed and the top three are fixed."
        }
      ]
    },

    12: {
      summary:
        "Eight steps. Harden it, tag it, write the case study, record five minutes, and rehearse the interview. This week is packaging, not building.",
      steps: [
        {
          group: "Harden",
          title: "Remove secrets and scan the history",
          body:
            "Deleting a key in the latest commit does not remove it from history. Scan with a real tool, and rotate anything it finds rather than pretending it was never there.",
          code: `grep -rn "password\\|secret\\|token" --include="*.py" --include="*.yml" . | grep -v ".env.example"

docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:latest detect \\
  --source /repo --no-banner

# if a secret is found in history:
#  1. rotate the credential
#  2. rewrite history (git filter-repo) or start a fresh repo
#  3. add the file to .gitignore and commit .env.example`,
          expect:
            "No live credential anywhere in history, .env ignored, and .env.example listing every variable with a safe placeholder."
        },
        {
          title: "Add the full build to CI and tag the release",
          body:
            "PR checks prove the change; a tag proves the state. Tag only when the e2e script passes on a clean clone.",
          code: `# .github/workflows/ci.yml — job steps, abbreviated
#   - generate data, load raw, staging, dbt build, run checks
#   - fail the job if any check returns a row

git tag -a v1.0.0 -m "Northstar platform v1.0: ingest, dbt marts, Airflow DAG, Power BI report"
git push origin v1.0.0

gh release create v1.0.0 --generate-notes \\
  --notes "Synthetic-data platform answering six operational questions. See README for quickstart."`,
          expect:
            "The Release page shows v1.0.0 with notes, and the CI badge on main is green."
        },
        {
          group: "Tell the story",
          title: "Write the case study",
          body:
            "Six sections, under 1,200 words, numbers in the first paragraph. The limitations section is not optional — it is what makes the rest believable.",
          code: `# Northstar Imaging Operations Platform

## Context
Three MRI scanners, two sites, four sources with different keys. Operations could
not answer six basic questions about capacity and turnaround.

## Approach
Immutable landing → Postgres raw → staging → dbt staging/intermediate/marts →
Airflow daily DAG → Power BI semantic model.

## Results
- Median turnaround by body part, replacing a monthly spreadsheet.
- Utilisation by scanner-week, which surfaced the underused Tuesday afternoon block.
- 95 unsigned reports made visible instead of silently excluded.
- Daily run completes in under X minutes; 7-day backfill is idempotent.

## Trade-offs
Postgres over a cloud warehouse (cost, reproducibility). Import mode over
DirectQuery (report speed, at the cost of refresh latency).

## Limitations
Synthetic data; no real-time feed; forecast is a moving average, not a model;
RLS demonstrated locally but not published to a workspace.

## What I would do next
Partition fct_exams by month, add a radiologist dimension, replace the moving
average with a proper seasonal baseline.`,
          expect:
            "Every claim in Results can be traced to a query or a screenshot in the repo."
        },
        {
          title: "Record the five-minute demo",
          body:
            "Script it to the second, record in one take, and do not narrate your terminal. Show the dashboard answering a question, then show the test that keeps it honest.",
          code: `0:00–0:45  Problem: three scanners, six unanswerable questions
0:45–1:45  Architecture: one diagram, four sources, seven layers
1:45–3:15  Live: make pipeline → green DAG → dbt tests pass
3:15–4:00  Dashboard: "which scanner is the bottleneck this month?"
4:00–4:30  One number explained + the model behind it
4:30–5:00  Limitations and what I would do next

# record with OBS or QuickTime; 1080p; no background music; caption it.`,
          expect:
            "Under five minutes, audible, and a viewer can repeat the quickstart from what they saw."
        },
        {
          group: "Interview",
          title: "Rehearse the five questions you will actually get",
          body:
            "Answer out loud, in under two minutes each, with the repo open but unused. Record yourself once — the gaps are obvious in playback.",
          code: `1. "Walk me through the architecture."        → sources → landing → dbt → Airflow → BI
2. "Why dbt instead of Python transforms?"   → tests, lineage, incremental, docs
3. "How do you know the numbers are right?"  → grain, tests, reconciliation, quarantine
4. "What breaks at 100× the data?"           → incremental, partitioning, index evidence
5. "What would you do differently?"          → name one real trade-off, not a humblebrag`,
          expect:
            "Each answer names a file or a command in your repo. No answer starts with 'we used best practices'."
        },
        {
          title: "Do the whiteboard and debugging drills",
          body:
            "Two drills, timed: draw the star schema from memory, then debug a broken DAG you did not write. Ask a friend to break something for you.",
          code: `# Drill A — 10 minutes
Draw dim_scanner, dim_protocol, dim_date, fct_exams from memory.
Label grain, keys, and one measure. Then compare with docs/model.md.

# Drill B — 15 minutes
Have someone rename a dbt model, break a source, and pause the DAG.
Diagnose from logs alone: dbt logs, Airflow task log, psql counts.`,
          expect:
            "You find the fault from logs without opening the code first, and your diagram matches the model within one correction."
        },
        {
          group: "Publish",
          title: "Put the evidence above the fold",
          body:
            "Ninety seconds is the whole review. A reviewer should see the problem, the diagram, one screenshot and the quickstart before any scrolling.",
          code: `# README — first screen
# Northstar Imaging Operations Platform
Synthetic MRI operations data → Postgres → dbt → Airflow → Power BI.

![architecture](docs/architecture.png)
![dashboard](powerbi/page-1.png)

**Answers:** scanner utilisation, turnaround percentiles, protocol overrun,
no-shows by referral, downtime capacity loss, four-week demand.

    git clone <repo> && cd <repo>
    cp .env.example .env && make up && make pipeline && make verify

[Case study](docs/case-study.md) · [Demo video](https://...) · [dbt docs](docs/dbt-dag.png)`,
          expect:
            "Everything a reviewer needs is in the first screen, and every link resolves from a logged-out browser."
        },
        {
          group: "Pass the gate",
          title: "Run the stranger test one last time",
          body:
            "Send the repo to someone who has not seen it and ask them to run it without asking you anything. Their first question is your last bug.",
          code: `# fresh machine or container, logged out of your accounts
git clone <repo> && cd <repo>
cat README.md
# follow it exactly; note every point of confusion with a timestamp

# then check the release and the story:
gh release view v1.0.0
open docs/case-study.md`,
          expect:
            "They reach a working pipeline and a refreshed dashboard, and they can describe the project back to you in one sentence."
        }
      ]
    }
  },

  capstone: {
    summary:
      "The capstone is a seven-phase build that starts in week 6. Each phase has a done-when test — do not start the next one until it passes. Phases 1–4 are the weeks you already did; this is the order to integrate them.",
    steps: [
      {
        group: "Phase 0 — Scope",
        title: "Write the acceptance criteria and the cut list",
        body:
          "Six questions become six testable statements. Then decide what you will drop if time runs short, before you are emotionally attached to it.",
        code: `# docs/scope.md
| Question | AC | Mart | Report visual |
| --- | --- | --- | --- |
| Underused scanner-hours | utilisation % per scanner-week | fct_exams + fct_scanner_uptime | line + matrix |
| Median turnaround | within 0.1 min of SQL | fct_exams | card + bar |
| Protocols running long | median overrun, top 10 | fct_exams + dim_protocol | table |
| No-shows | % by referral source | fct_appointments | bar |
| Downtime capacity loss | lost minutes per week | fct_scanner_uptime | area |
| Next 4 weeks demand | 4-week projection | fct_appointments | line |

## Cut order
forecast → RLS publishing → hosted lineage. Never cut: tests, runbook, README.`,
        expect: "Six ACs, each checkable by someone else, and a written cut order."
      },
      {
        group: "Phase 1 — Skeleton",
        title: "Create the repo skeleton and one-command stack",
        body:
          "Folders now, content later. The README quickstart is written on day one and kept true every day after.",
        code: `mri-de-lab/
  ingestion/   sql/   mri_dbt/   airflow/dags/   powerbi/
  docs/  tests/  scripts/  docker-compose.yml  Makefile  .env.example

# definition of done
docker compose down -v && make up   # postgres healthy, airflow up
make verify                          # checks script runs (zero rows yet)`,
        expect: "make up works from a clean clone with only Docker installed."
      },
      {
        group: "Phase 2 — Land and model",
        title: "Land raw immutably, then build staging",
        body:
          "Every file lands once with a manifest row; staging is the only place that types and deduplicates. Raw is never edited — if a file is wrong, land a new one.",
        code: `-- ops.run_manifest
CREATE TABLE IF NOT EXISTS ops.run_manifest (
  run_id     text PRIMARY KEY,
  source     text NOT NULL,
  rows       int  NOT NULL,
  checksum   text,
  started_at timestamptz NOT NULL,
  finished_at timestamptz
);

-- quarantine keeps the evidence
CREATE TABLE IF NOT EXISTS ops.quarantine (
  quarantine_id bigserial PRIMARY KEY,
  source text, reason text, payload jsonb,
  quarantined_at timestamptz DEFAULT now()
);

-- staging dedupe rule, written as a comment next to the code
-- keep earliest exam_start; tie-break on technologist_id`,
        expect:
          "Rows in raw + rows in quarantine = rows in the manifest for every source. No raw table has a primary key."
      },
      {
        title: "Build the marts against declared grains",
        body:
          "Facts first, dimensions to serve them. Every mart has a grain sentence in its description, and at least two tests on its key.",
        code: `-- done-when, in psql
select count(*) from analytics.fct_exams;                       -- > 0
select exam_id, count(*) from analytics.fct_exams
  group by 1 having count(*) > 1;                               -- 0 rows
select count(*) from analytics.fct_exams f
  left join analytics.dim_scanner s using (scanner_sk)
  where s.scanner_sk is null;                                   -- 0 rows
select count(*) from analytics.dim_date;                        -- 579`,
        expect:
          "No fan-out, no orphan keys, and every mart documented in dbt docs with lineage from source."
      },
      {
        group: "Phase 3 — Orchestrate",
        title: "Schedule the pipeline and prove the backfill",
        body:
          "The DAG calls the same commands you ran by hand. If it needs a different code path, you have two pipelines to maintain.",
        code: `airflow dags trigger northstar_daily
airflow dags list-runs -d northstar_daily
airflow dags backfill northstar_daily --start-date 2026-03-01 --end-date 2026-03-07

# idempotency proof
select count(*) from analytics.fct_exams;   -- before
select count(*) from analytics.fct_exams;   -- after: identical`,
        expect:
          "Green run, retries demonstrated on a forced failure, and identical counts after a seven-day backfill."
      },
      {
        group: "Phase 4 — Serve",
        title: "Answer all six questions in the report",
        body:
          "Build the model before the visuals, then check every card against SQL. The report is done when someone else can answer a question in thirty seconds.",
        code: `Page 1 Capacity:          Q1, Q3
Page 2 Turnaround:        Q2, Q6
Page 3 Demand & downtime: Q4, Q5

# evidence to keep
powerbi/northstar-report.pdf
powerbi/page-1.png ... page-3.png
docs/measures.md        (definition + matching SQL for each measure)`,
        expect:
          "Six questions answered, every measure reconciled to SQL, RLS demonstrated in View as role."
      },
      {
        group: "Phase 5 — Harden",
        title: "Run the end-to-end script from nothing",
        body:
          "This is the only test that proves the platform exists. It starts from a destroyed volume and ends with verified checks.",
        code: `#!/usr/bin/env bash
set -euo pipefail
docker compose down -v && docker compose up -d --wait
python starter/generate_mri_data.py --out data
./load.sh
psql "$DB" -f sql/10_staging.sql
(cd mri_dbt && dbt build)
psql "$DB" -f sql/90_checks.sql
python -m ingestion.ris_api --out data/ris_api
echo "E2E OK"`,
        expect:
          "E2E OK twice in a row, on a clean clone, with no manual steps and no secrets in the repo."
      },
      {
        group: "Phase 6 — Ship",
        title: "Tag, publish and present",
        body:
          "Release notes, case study, demo video, portfolio page. The portfolio piece is the evidence bundle, not the repository alone.",
        code: `git tag -a v1.0.0 -m "Northstar platform v1.0"
git push origin v1.0.0
gh release create v1.0.0 --generate-notes

# evidence bundle
docs/case-study.md        context, approach, results, trade-offs, limits
docs/demo.mp4             under five minutes
docs/architecture.png     one diagram, seven layers
README.md                 problem, diagram, screenshot, quickstart`,
        expect:
          "A logged-out reviewer can read the case study, watch the demo, and run the quickstart without asking you anything."
      }
    ]
  }
};

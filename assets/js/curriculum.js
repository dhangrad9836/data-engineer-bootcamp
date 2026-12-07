/* ==========================================================================
   PULSE curriculum data
   All content is static so the site works on GitHub Pages with no build step.
   ========================================================================== */

const PROGRAM = {
  name: "PULSE",
  tagline: "A 12-week, MRI-inspired data engineering bootcamp",
  scenario:
    "Northstar Radiology runs three MRI scanners across two sites. Exam metadata lives in DICOM exports, scheduling in the RIS, scanner uptime in logs, and report times in spreadsheets. Leadership wants to know where the backlog comes from. Nobody can answer. You are the first data engineer.",
  phases: [
    {
      id: "foundations",
      num: "01",
      name: "Foundations",
      weeks: [1, 2, 3],
      summary: "Get the lab running, then learn to speak Python and SQL fluently."
    },
    {
      id: "engineering",
      num: "02",
      name: "Core engineering",
      weeks: [4, 5, 6, 7],
      summary: "Model the data, then make transformations tested, documented and incremental with dbt."
    },
    {
      id: "delivery",
      num: "03",
      name: "Platform & delivery",
      weeks: [8, 9, 10],
      summary: "Orchestrate, harden and serve the pipeline to the people who make decisions."
    },
    {
      id: "capstone",
      num: "04",
      name: "Capstone",
      weeks: [11, 12],
      summary: "Assemble, harden and ship the Northstar platform as your portfolio centrepiece."
    }
  ],
  weeks: [
    {
      n: 1,
      phase: "foundations",
      title: "Calibrate the lab",
      tagline: "Set up a workshop that behaves the same way every single day.",
      hours: 10,
      tools: ["VS Code", "Git", "Python", "uv"],
      why:
        "Every scan begins with calibration: the same phantom, the same checks, the same baseline. Your development environment is that phantom. Before you can trust a pipeline, you need a workshop you can rebuild from scratch — versioned code, an isolated Python environment, and data you can actually open.",
      objectives: [
        "Install VS Code, Git, Python 3.11+ and Docker, and verify each one from the terminal.",
        "Create an isolated Python environment with uv and pin your dependencies.",
        "Use Git branches, commits and a GitHub remote; write a README a stranger can follow.",
        "Profile a raw scanner log: row counts, missing values, date ranges and three questions the data can answer."
      ],
      sessions: [
        {
          title: "The imaging console",
          detail: "VS Code panes, the integrated terminal, and the extensions worth installing: Python, Ruff, SQLTools and dbt Power User."
        },
        {
          title: "Git as scan history",
          detail: "Commits as slices: small, labelled and reversible. Branches, .gitignore, pull requests, and why main stays clean."
        },
        {
          title: "Environments that do not drift",
          detail: "Virtual environments, lockfiles, and the difference between 'works on my machine' and reproducible."
        },
        {
          title: "Reading an operations feed",
          detail: "What a scanner log actually contains: scanner_id, exam_start, exam_end, protocol, body_part, status."
        }
      ],
      labs: [
        {
          title: "Build your lab",
          minutes: 90,
          detail: "Install the stack and capture proof: python --version, git --version and docker --version in your README."
        },
        {
          title: "First repository",
          minutes: 60,
          detail: "Init a repo, add a .gitignore, write run steps, commit, and push to GitHub."
        },
        {
          title: "Profile the feed",
          minutes: 90,
          detail: "Load data/scanner_logs.csv with pandas. Produce a profile table (dtype, nulls, distinct, min/max) and write down three findings."
        }
      ],
      deliverable: {
        name: "mri-de-lab repo + data profile",
        detail:
          "A public repo with setup instructions and a profile script or notebook, plus findings.md with three questions the data can answer."
      },
      gate:
        "Fresh-clone test: someone else can clone the repo, follow the README, and run the profile without asking you a single question.",
      resources: [
        { label: "VS Code — Python tutorial", url: "https://code.visualstudio.com/docs/python/python-tutorial" },
        { label: "Pro Git — free book", url: "https://git-scm.com/book/en/v2" },
        { label: "uv — Python package manager", url: "https://docs.astral.sh/uv/" },
        { label: "pandas — getting started", url: "https://pandas.pydata.org/docs/getting_started/index.html" }
      ]
    },
    {
      n: 2,
      phase: "foundations",
      title: "Turn signal into structure",
      tagline: "Python for pipelines: small functions, real validation, tests that protect you.",
      hours: 10,
      tools: ["Python", "pandas", "pytest", "Parquet"],
      why:
        "Notebooks are for exploring; pipelines need functions you can test, log and re-run. This week you turn a messy export of DICOM metadata into clean, typed rows — and prove it with a test suite instead of hope.",
      objectives: [
        "Write small functions with type hints and dataclasses instead of one long script.",
        "Read nested JSON and CSV safely with pathlib, json and pandas.",
        "Validate schemas and fail loudly with useful error messages and logging.",
        "Ship a command-line tool with argparse and a pytest suite."
      ],
      sessions: [
        {
          title: "From notebook to module",
          detail: "Extracting functions, the __main__ guard, and a project layout that will still make sense in week 12."
        },
        {
          title: "Nested metadata",
          detail: "DICOM tags as JSON, missing sequences, and the patient → study → series hierarchy."
        },
        {
          title: "Dataframes without guesswork",
          detail: "dtypes, dates, merge validation, and why SettingWithCopyWarning is telling you something."
        },
        {
          title: "Logs and tests are your QA phantom",
          detail: "Assert known-good output on a fixture, then keep the fixture forever."
        }
      ],
      labs: [
        {
          title: "Parse the metadata",
          minutes: 90,
          detail: "Flatten data/dicom_metadata.jsonl into one row per series. Keep study and series UIDs; derive series count."
        },
        {
          title: "Build the CLI",
          minutes: 120,
          detail: "mri_ingest.py --input ... --output ... writes Parquet, validates required columns and logs a run summary."
        },
        {
          title: "Test the edges",
          minutes: 90,
          detail: "Eight pytest tests covering missing fields, bad dates, duplicate series and an empty file."
        }
      ],
      deliverable: {
        name: "CLI tool + test suite",
        detail:
          "A documented command-line ingest tool with sample output, a green pytest run, and a short note on the validation rules you chose."
      },
      gate:
        "pytest is green, and feeding the tool a deliberately broken file produces a clear, actionable error — not a traceback.",
      resources: [
        { label: "Python — pathlib", url: "https://docs.python.org/3/library/pathlib.html" },
        { label: "pandas — user guide", url: "https://pandas.pydata.org/docs/user_guide/index.html" },
        { label: "pytest — get started", url: "https://docs.pytest.org/en/stable/getting-started.html" },
        { label: "pydicom — DICOM in Python", url: "https://pydicom.github.io/pydicom/stable/" }
      ]
    },
    {
      n: 3,
      phase: "foundations",
      title: "First slices",
      tagline: "SQL foundations: ask the department questions without exporting a spreadsheet.",
      hours: 10,
      tools: ["PostgreSQL", "Docker", "psql", "dbdiagram"],
      why:
        "SQL is how you ask the department questions. You will load the operational tables into Postgres and answer questions about utilisation, no-shows and turnaround — repeatably, from a clean database.",
      objectives: [
        "Explain tables, keys, relationships and why constraints protect you.",
        "Write joins, aggregates and HAVING clauses that return the rows you meant.",
        "Break complex questions into CTEs and read them out loud.",
        "Use window functions for rankings and running totals."
      ],
      sessions: [
        {
          title: "A database in a box",
          detail: "Docker Compose, Postgres and psql: schemas, users, ports and where the data actually lives."
        },
        {
          title: "Questions as queries",
          detail: "Joining exams, scanners and appointments; row-level filters versus aggregate filters."
        },
        {
          title: "CTEs: thinking in steps",
          detail: "Name each step, keep it readable, and debug one block at a time."
        },
        {
          title: "Windows: ranking the scanners",
          detail: "ROW_NUMBER, RANK, SUM OVER and LAG for week-over-week change."
        }
      ],
      labs: [
        {
          title: "Load the schema",
          minutes: 60,
          detail: "Start Postgres with Docker, apply sql/schema.sql, load the CSVs with \\copy, and verify row counts."
        },
        {
          title: "Fifteen questions",
          minutes: 150,
          detail: "Utilisation by scanner and day, no-show rate by referral source, median turnaround by body part, top protocols, weekly throughput."
        },
        {
          title: "Document the model",
          minutes: 60,
          detail: "An ERD in dbdiagram plus a data dictionary with types, meanings and known quirks."
        }
      ],
      deliverable: {
        name: "Query pack + ERD + data dictionary",
        detail:
          "A numbered sql/ folder where every query runs from a clean database, supported by an ERD and a dictionary that explains each column."
      },
      gate:
        "Every query runs from a clean database with one command, and a checks file confirms the expected row counts.",
      resources: [
        { label: "PostgreSQL tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html" },
        { label: "PG Exercises", url: "https://pgexercises.com/" },
        { label: "dbdiagram.io", url: "https://dbdiagram.io/home" },
        { label: "PostgreSQL — window functions", url: "https://www.postgresql.org/docs/current/tutorial-window.html" }
      ]
    },
    {
      n: 4,
      phase: "engineering",
      title: "Build the body",
      tagline: "Dimensional modeling: facts are events, dimensions are context.",
      hours: 10,
      tools: ["PostgreSQL", "dbdiagram", "SQL"],
      why:
        "A star schema is anatomy: facts are what happened, dimensions are the context that makes it meaningful. Get the grain wrong and every dashboard downstream inherits the error — quietly, and for months.",
      objectives: [
        "Declare the grain of a fact table before choosing a single column.",
        "Separate facts from dimensions and choose surrogate keys.",
        "Apply SCD Type 1 and Type 2 thinking to scanner and protocol changes.",
        "Write DDL with primary, foreign and check constraints, and load it idempotently."
      ],
      sessions: [
        {
          title: "Grain first",
          detail: "One row per exam, per scanner-day, per appointment — and why you must choose one out loud."
        },
        {
          title: "Facts and dimensions",
          detail: "fct_exams, dim_scanner, dim_body_part, dim_protocol, dim_date and a de-identified dim_patient."
        },
        {
          title: "History matters",
          detail: "SCD1 versus SCD2 for scanner software versions and room moves."
        },
        {
          title: "Design review",
          detail: "Critique a schema for fan-out, null keys, mixed grains and dimensions nobody uses."
        }
      ],
      labs: [
        {
          title: "Model on paper",
          minutes: 60,
          detail: "A dbdiagram star schema with keys, cardinalities and a stated grain for every fact."
        },
        {
          title: "DDL and load",
          minutes: 90,
          detail: "Constraints, transactions, upserts, and a loader you can run twice without duplicating rows."
        },
        {
          title: "Reconcile",
          minutes: 60,
          detail: "Five queries proving counts and totals match the source tables."
        }
      ],
      deliverable: {
        name: "Star schema + loader + design rationale",
        detail:
          "DDL, an idempotent loader, and a one-page rationale that names the grain, the keys and the purpose of every dimension."
      },
      gate:
        "Five-minute design review, no notes: grain, keys, and why each dimension earns its place.",
      resources: [
        { label: "Kimball — dimensional modeling techniques", url: "https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/" },
        { label: "PostgreSQL — CREATE TABLE", url: "https://www.postgresql.org/docs/current/sql-createtable.html" },
        { label: "dbdiagram.io", url: "https://dbdiagram.io/home" }
      ]
    },
    {
      n: 5,
      phase: "engineering",
      title: "Sharpen the image",
      tagline: "Advanced SQL and performance: correct under duplicates, late data and scale.",
      hours: 10,
      tools: ["PostgreSQL", "EXPLAIN", "SQL"],
      why:
        "Slow queries and duplicate rows destroy trust faster than missing data. You will learn the patterns that keep results correct when feeds arrive late, twice, or out of order — and how to prove a query got faster.",
      objectives: [
        "Use window functions with frames for rolling metrics and percentiles.",
        "Deduplicate with an explicit, explainable rule that preserves provenance.",
        "Read EXPLAIN ANALYZE and know which index would help.",
        "Encode data-quality checks as SQL that can fail a pipeline."
      ],
      sessions: [
        {
          title: "Windows in anger",
          detail: "Rolling seven-day turnover, median turnaround, and rank per scanner-hour."
        },
        {
          title: "Late, duplicate, or wrong",
          detail: "Watermarks, natural keys, dedupe rules and what to do when the same exam arrives twice."
        },
        {
          title: "Reading the plan",
          detail: "Sequential versus index scans, join strategies, estimated cost versus actual time."
        },
        {
          title: "Quality as code",
          detail: "Uniqueness, referential integrity, freshness and accepted values — as queries, not vibes."
        }
      ],
      labs: [
        {
          title: "Six ops metrics",
          minutes: 120,
          detail: "Turnaround percentiles, utilisation, backlog and week-over-week change, all as reusable SQL."
        },
        {
          title: "Dedupe with provenance",
          minutes: 90,
          detail: "Collapse repeat exam events, keep first or last correctly, and record the rule in a comment."
        },
        {
          title: "Tune a query",
          minutes: 90,
          detail: "Capture before/after EXPLAIN ANALYZE output and add the index that earns its keep."
        }
      ],
      deliverable: {
        name: "metrics.sql + quality_checks.sql + performance note",
        detail:
          "A reusable metric layer in SQL, a suite of checks that return zero rows when healthy, and a short note with before/after plans."
      },
      gate:
        "A slow query is at least 5× faster with evidence — or you can explain precisely why it is not, with the plan to prove it.",
      resources: [
        { label: "PostgreSQL — EXPLAIN", url: "https://www.postgresql.org/docs/current/sql-explain.html" },
        { label: "Use The Index, Luke", url: "https://use-the-index-luke.com/" },
        { label: "PostgreSQL — window function calls", url: "https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-WINDOW-FUNCTIONS" }
      ]
    },
    {
      n: 6,
      phase: "engineering",
      title: "The dbt phantom",
      tagline: "dbt foundations: a tested, documented, dependency-aware transformation layer.",
      hours: 10,
      tools: ["dbt", "PostgreSQL", "SQL", "Git"],
      why:
        "dbt turns a folder of SQL into a project with tests, docs and lineage. This is the calibration phantom for your transformations: if it passes here, downstream can trust it.",
      objectives: [
        "Explain dbt project anatomy and the staging → intermediate → marts layering.",
        "Declare sources and freshness, and use ref and source instead of hard-coded names.",
        "Add schema tests and generate documentation with lineage.",
        "Run dbt build from scratch and debug failures methodically."
      ],
      sessions: [
        {
          title: "Anatomy of a project",
          detail: "dbt_project.yml, profiles, models, macros, targets and the files you should never edit by hand."
        },
        {
          title: "Layering",
          detail: "Staging cleans, intermediate joins, marts answer questions. One job per layer."
        },
        {
          title: "Tests are calibration",
          detail: "unique, not_null, relationships, accepted_values, and when to write a custom test."
        },
        {
          title: "Docs and lineage",
          detail: "Descriptions, exposures, and the DAG your interviewer will ask you to explain."
        }
      ],
      labs: [
        {
          title: "Scaffold",
          minutes: 60,
          detail: "dbt-postgres against your warehouse, with sources.yml and freshness configured."
        },
        {
          title: "Build the marts",
          minutes: 150,
          detail: "Ten or more models from staging through fct_exams, fct_appointments and the core dimensions."
        },
        {
          title: "Test and document",
          minutes: 90,
          detail: "Twelve tests, descriptions on every mart, a green dbt build, and a screenshot of the DAG."
        }
      ],
      deliverable: {
        name: "Tested dbt project + generated docs",
        detail:
          "A dbt project that builds from scratch, with layered models, at least twelve tests, and documentation you would show a colleague."
      },
      gate:
        "dbt build passes from scratch, every mart is documented and tested, and you can explain the DAG in one breath.",
      resources: [
        { label: "dbt — projects", url: "https://docs.getdbt.com/docs/build/projects" },
        { label: "dbt — data tests", url: "https://docs.getdbt.com/docs/build/data-tests" },
        { label: "dbt — sources", url: "https://docs.getdbt.com/docs/build/sources" },
        { label: "dbt Learn", url: "https://learn.getdbt.com/" }
      ]
    },
    {
      n: 7,
      phase: "engineering",
      title: "Production-grade sequences",
      tagline: "Incremental models, snapshots and CI: the difference between a demo and a platform.",
      hours: 10,
      tools: ["dbt", "GitHub Actions", "PostgreSQL"],
      why:
        "Tutorial dbt rebuilds everything every night. Production dbt processes only what changed, tracks history, and refuses to merge a broken model. That is the difference you will be paid for.",
      objectives: [
        "Choose an incremental strategy and implement a safe lookback window.",
        "Snapshot scanner and protocol changes as SCD Type 2.",
        "Add exposures and contracts without over-engineering.",
        "Run slim CI on pull requests with state:modified."
      ],
      sessions: [
        {
          title: "Incremental by design",
          detail: "unique_key, is_incremental, late-arriving records and when a full refresh is the honest answer."
        },
        {
          title: "Snapshots",
          detail: "dbt snapshot strategies, valid_from and valid_to, and querying history as of a date."
        },
        {
          title: "Contracts and exposures",
          detail: "What breaks downstream, who to warn, and how to make the dependency explicit."
        },
        {
          title: "CI for data",
          detail: "state:modified+, deferral, and a pull request that fails loudly before merge."
        }
      ],
      labs: [
        {
          title: "Incremental fact",
          minutes: 120,
          detail: "Convert fct_exams to incremental with a three-day lookback, then prove idempotency."
        },
        {
          title: "Snapshot scanner status",
          minutes: 90,
          detail: "Build an SCD2 history of scanner software versions and write an as-of query."
        },
        {
          title: "Slim CI",
          minutes: 120,
          detail: "A GitHub Actions workflow that runs dbt build --select state:modified+ on pull requests."
        }
      ],
      deliverable: {
        name: "Incremental fact + snapshot + CI workflow",
        detail:
          "An incremental mart, a snapshot with an as-of query, and a CI job whose green check you can point to in a pull request."
      },
      gate:
        "Running the pipeline twice yields identical row counts, and CI fails on a deliberately broken test.",
      resources: [
        { label: "dbt — incremental models", url: "https://docs.getdbt.com/docs/build/incremental-models" },
        { label: "dbt — snapshots", url: "https://docs.getdbt.com/docs/build/snapshots" },
        { label: "dbt — CI jobs", url: "https://docs.getdbt.com/docs/deploy/ci-jobs" },
        { label: "dbt-utils package", url: "https://hub.getdbt.com/dbt-labs/dbt_utils/latest/" }
      ]
    },
    {
      n: 8,
      phase: "delivery",
      title: "Choreograph the scan",
      tagline: "Airflow: schedules, dependencies, retries and backfills you can trust.",
      hours: 10,
      tools: ["Airflow", "Docker", "Python", "dbt"],
      why:
        "A pipeline is a sequence: extract, load, transform, test, publish. Airflow makes that sequence visible, scheduled, retryable and backfillable — the conductor for everything you have built.",
      objectives: [
        "Describe the scheduler, webserver, metadata database and executor.",
        "Write DAGs with the TaskFlow API and clear task boundaries.",
        "Handle retries, alerts, SLAs and failure without panic.",
        "Backfill safely and prove idempotency."
      ],
      sessions: [
        {
          title: "Airflow anatomy",
          detail: "What runs where, why the metadata database matters, and what the scheduler is actually doing."
        },
        {
          title: "DAGs that read like runbooks",
          detail: "Task IDs, dependencies, params and docs that make the graph self-explanatory."
        },
        {
          title: "Idempotency and backfills",
          detail: "Partitions, logical dates and catchup: rerunning a day must not double it."
        },
        {
          title: "Failure is normal",
          detail: "Retries with backoff, alert callbacks, SLAs and a short incident note."
        }
      ],
      labs: [
        {
          title: "Local Airflow",
          minutes: 60,
          detail: "Bring up Airflow with Docker Compose (or the Astro CLI) and trigger a hello-world DAG."
        },
        {
          title: "Daily MRI pipeline",
          minutes: 180,
          detail: "Ingest CSV and JSON → dbt run → dbt test, with a task graph a colleague can read."
        },
        {
          title: "Harden it",
          minutes: 90,
          detail: "Retries, an alert callback and a seven-day backfill that leaves no duplicate rows."
        }
      ],
      deliverable: {
        name: "DAG + green run + runbook",
        detail:
          "An orchestrated daily pipeline, a screenshot of a successful run, and a runbook covering retries, backfills and common failures."
      },
      gate:
        "A forced failure retries and alerts, and a seven-day backfill leaves no duplicate rows.",
      resources: [
        { label: "Airflow — tutorial", url: "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/" },
        { label: "Airflow — best practices", url: "https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html" },
        { label: "Astronomer — learn", url: "https://docs.astronomer.io/learn" },
        { label: "Docker Compose", url: "https://docs.docker.com/compose/" }
      ]
    },
    {
      n: 9,
      phase: "delivery",
      title: "Reliable signal",
      tagline: "Ingestion and observability: assume the feed will fail halfway.",
      hours: 10,
      tools: ["Python", "REST APIs", "Great Expectations", "OpenLineage"],
      why:
        "Real feeds paginate, rate-limit, change schema and fail halfway. Reliability is not a feature you add at the end; it is a set of habits you build into every load.",
      objectives: [
        "Ingest a paginated API with auth, backoff and a watermark.",
        "Land raw data immutably with a manifest for every run.",
        "Define a data contract and quarantine rows that violate it.",
        "Write a runbook and practise an incident."
      ],
      sessions: [
        {
          title: "APIs without tears",
          detail: "Pagination, retries with backoff, timeouts, and secrets that never live in code."
        },
        {
          title: "The landing zone",
          detail: "Raw is sacred: manifests, run IDs, replay and why you never edit landed files."
        },
        {
          title: "Contracts and gates",
          detail: "Schema evolution, volume checks, and a quarantine table with reasons."
        },
        {
          title: "On-call for data",
          detail: "Symptoms, triage, communication and blameless incident notes."
        }
      ],
      labs: [
        {
          title: "Paginated ingestion",
          minutes: 120,
          detail: "Pull the mock RIS API into raw JSON with a watermark and a run manifest."
        },
        {
          title: "Contract + quarantine",
          minutes: 120,
          detail: "Validate schema and value ranges; route bad rows to quarantine with a reason code."
        },
        {
          title: "Incident drill",
          minutes: 60,
          detail: "Kill the API mid-load, recover safely, then write the incident note and runbook entry."
        }
      ],
      deliverable: {
        name: "Ingestion framework + quality gate + runbook",
        detail:
          "A repeatable API extractor, a contract that quarantines bad rows, and a runbook tested by one simulated incident."
      },
      gate:
        "Killing the API mid-load is safe: the rerun produces no duplicates, and quarantined rows are explainable.",
      resources: [
        { label: "Requests — user guide", url: "https://requests.readthedocs.io/en/latest/user/quickstart/" },
        { label: "Great Expectations docs", url: "https://docs.greatexpectations.io/docs/" },
        { label: "OpenLineage docs", url: "https://openlineage.io/docs/" },
        { label: "Airflow — best practices", url: "https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html" }
      ]
    },
    {
      n: 10,
      phase: "delivery",
      title: "The radiologist's view",
      tagline: "Power BI and the semantic layer: a report that answers a decision in 30 seconds.",
      hours: 10,
      tools: ["Power BI", "DAX", "PostgreSQL", "Power Query"],
      why:
        "A pipeline nobody can read is a scan nobody can diagnose. You will turn the marts into a report an operations lead can use in under thirty seconds — on a model that does not lie.",
      objectives: [
        "Connect Power BI to Postgres marts and build a star-schema model.",
        "Write DAX measures for utilisation, turnaround and backlog.",
        "Design a report around decisions, not decoration.",
        "Apply row-level security and a refresh strategy."
      ],
      sessions: [
        {
          title: "Model before visuals",
          detail: "Relationships, single-direction filters, a marked date table, and hidden keys."
        },
        {
          title: "DAX for operations",
          detail: "CALCULATE, DIVIDE, time intelligence and medians that match your SQL."
        },
        {
          title: "Design a report people trust",
          detail: "Hierarchy, consistent scales, annotations and no chartjunk."
        },
        {
          title: "Publish, refresh, secure",
          detail: "Gateway versus cloud refresh, RLS roles, and a measure dictionary."
        }
      ],
      labs: [
        {
          title: "Connect and model",
          minutes: 60,
          detail: "Postgres to Power BI: relationships, formats, a marked date table, and a reconciled row count."
        },
        {
          title: "Three pages",
          minutes: 180,
          detail: "Scanner utilisation, turnaround, and demand versus backlog — all with slicers that behave."
        },
        {
          title: "DAX dictionary + RLS",
          minutes: 90,
          detail: "Document ten measures and test a site-level role with a second account."
        }
      ],
      deliverable: {
        name: "Power BI report + measure dictionary",
        detail:
          "A .pbix and PDF export, screenshots for your portfolio, a measure dictionary, and evidence the RLS role works."
      },
      gate:
        "A stakeholder answers 'which scanner is the bottleneck this month?' in under 30 seconds using your report.",
      resources: [
        { label: "Power BI — documentation", url: "https://learn.microsoft.com/en-us/power-bi/" },
        { label: "DAX Guide", url: "https://dax.guide/" },
        { label: "Power BI — star schema guidance", url: "https://learn.microsoft.com/en-us/power-bi/guidance/star-schema" },
        { label: "Power BI — row-level security", url: "https://learn.microsoft.com/en-us/power-bi/guidance/rls-guidance" }
      ]
    },
    {
      n: 11,
      phase: "capstone",
      title: "Capstone build",
      tagline: "Assemble every organ into one system that starts with a single command.",
      hours: 12,
      tools: ["Docker Compose", "Python", "dbt", "Airflow", "Power BI"],
      why:
        "You have built every part separately. Now assemble the system, make it start with one command, and document the decisions you will defend in an interview.",
      objectives: [
        "Turn ambiguous goals into scoped requirements and acceptance criteria.",
        "Integrate ingestion, warehouse, dbt, Airflow and Power BI end to end.",
        "Test the pipeline as a system, not just its parts.",
        "Record architecture decisions and manage scope."
      ],
      sessions: [
        {
          title: "Scope the slice",
          detail: "MVP versus stretch: what to cut without weakening the story."
        },
        {
          title: "Architecture and ADRs",
          detail: "Context, containers, data flow and the trade-offs you rejected."
        },
        {
          title: "Integration testing",
          detail: "One command up, one command run, one command verify."
        },
        {
          title: "Demo storytelling",
          detail: "Problem → architecture → evidence → impact, in five minutes."
        }
      ],
      labs: [
        {
          title: "Requirements + architecture",
          minutes: 90,
          detail: "A one-page brief with acceptance criteria, a C4-style diagram and three ADRs."
        },
        {
          title: "Integrated v1",
          minutes: 240,
          detail: "Docker Compose stack, full pipeline and a dashboard that refreshes from the marts."
        },
        {
          title: "End-to-end test",
          minutes: 120,
          detail: "Fresh clone, run, verify counts and freshness; log defects and fix the important ones."
        }
      ],
      deliverable: {
        name: "Capstone v1 platform + README + diagram",
        detail:
          "A working end-to-end stack with a quickstart, an architecture diagram, ADRs and a short defect log."
      },
      gate:
        "One command starts the stack, one command runs the pipeline, and the dashboard refreshes from marts without manual steps.",
      resources: [
        { label: "Docker Compose", url: "https://docs.docker.com/compose/" },
        { label: "C4 model", url: "https://c4model.com/" },
        { label: "Architecture decision records", url: "https://github.com/joelparkerhenderson/architecture-decision-record" }
      ]
    },
    {
      n: 12,
      phase: "capstone",
      title: "Diagnose and ship",
      tagline: "Harden, document and launch the portfolio piece you will be asked about.",
      hours: 10,
      tools: ["GitHub Actions", "Power BI", "Git", "Docker"],
      why:
        "The last mile is what makes it a portfolio piece: a stranger can run it, an interviewer can probe it, and you can explain every trade-off in ten minutes.",
      objectives: [
        "Harden secrets, access and de-identification before publishing.",
        "Add CI, a release tag and a reproducible setup.",
        "Write a case study and record a five-minute demo.",
        "Defend design choices in a mock interview."
      ],
      sessions: [
        {
          title: "Hardening checklist",
          detail: "Secrets, least privilege, synthetic data, backups and the tests that must pass."
        },
        {
          title: "Docs that get you hired",
          detail: "README, architecture, data dictionary, runbook and an honest limitations section."
        },
        {
          title: "The five-minute demo",
          detail: "Problem, live run, dashboard insight, and what you would do next."
        },
        {
          title: "Interview drills",
          detail: "SQL, modeling, debugging, and the inevitable 'why dbt?'."
        }
      ],
      labs: [
        {
          title: "Harden and de-identify",
          minutes: 90,
          detail: "Move to env vars, add .env.example, remove identifiers, and scan history for leaked secrets."
        },
        {
          title: "Case study + demo",
          minutes: 120,
          detail: "Publish a written case study and record a five-minute walkthrough of the platform."
        },
        {
          title: "Mock interview",
          minutes: 90,
          detail: "Whiteboard the model, debug a broken DAG, and write down the gaps to close next."
        }
      ],
      deliverable: {
        name: "v1.0 release + case study + demo",
        detail:
          "A tagged release, a written case study with results and limitations, a five-minute video, and a portfolio page that links it all."
      },
      gate:
        "A stranger runs it from the README, and you can defend every design choice for ten minutes without notes.",
      resources: [
        { label: "HHS — de-identification guidance", url: "https://www.hhs.gov/hipaa/for-professionals/privacy/special-topics/de-identification/index.html" },
        { label: "GitHub — releases", url: "https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases" },
        { label: "Power BI — deployment", url: "https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-upload-desktop-files" },
        { label: "GitHub Pages", url: "https://docs.github.com/en/pages" }
      ]
    }
  ]
};

const CAPSTONE = {
  title: "Northstar Imaging Operations Platform",
  kicker: "Portfolio capstone · Weeks 11–12 (with milestones from Week 6)",
  summary:
    "Build the platform a radiology group would actually use: land messy scanner and scheduling data, model it, test it, orchestrate it daily, and serve a report that answers six operational questions.",
  brief: [
    "Northstar Radiology operates three MRI scanners across two sites. Exams are exported as DICOM metadata, appointments live behind a paginated RIS API, scanner uptime sits in daily logs, and report sign-off times arrive as CSV. Every source uses different keys, timestamps and definitions.",
    "Leadership has six questions and no way to answer them. Your job is to build the smallest platform that answers all six, with tests that keep the answers honest and documentation that lets someone else run it.",
    "The data is synthetic. Do not use real patient data, and never commit anything that could identify a person. Treat de-identification as an engineering requirement, not paperwork."
  ],
  questions: [
    "Which scanner-hours are underused, and where is demand outpacing capacity?",
    "What is median turnaround from exam end to report signed, by body part and site?",
    "Which protocols run long, and what does that cost in lost slot capacity?",
    "How many appointments no-show, and which referral sources drive it?",
    "When a scanner goes down, how much capacity is lost and which days absorb it?",
    "What does the next four weeks of demand look like, and where should slots be added?"
  ],
  architecture: [
    { layer: "Sources", items: ["Scanner logs CSV", "DICOM metadata JSONL", "RIS appointments (paginated mock API)", "Radiologist read times CSV"] },
    { layer: "Landing", items: ["Immutable raw files", "Run manifest", "Quarantine table"] },
    { layer: "Warehouse", items: ["PostgreSQL", "Raw schema", "Constraints + keys"] },
    { layer: "Transform", items: ["dbt staging", "dbt intermediate", "dbt marts", "Tests + docs"] },
    { layer: "Orchestrate", items: ["Airflow DAG", "Retries + alerts", "Backfills"] },
    { layer: "Serve", items: ["Power BI semantic model", "Three-page report", "RLS by site"] },
    { layer: "Operate", items: ["CI on pull requests", "Runbook", "Lineage + freshness"] }
  ],
  model: [
    { mart: "fct_exams", grain: "one row per completed exam", purpose: "Duration, wait, turnaround, scanner, protocol, body part." },
    { mart: "fct_appointments", grain: "one row per scheduled slot", purpose: "Booked, completed, no-show, lead time, referral source." },
    { mart: "fct_scanner_uptime", grain: "one row per scanner per day", purpose: "Uptime minutes, downtime, faults, helium level." },
    { mart: "dim_scanner", grain: "one row per scanner version", purpose: "Site, model, software version, valid-from and valid-to." },
    { mart: "dim_protocol", grain: "one row per protocol", purpose: "Body part, sequence, expected minutes, slot length." },
    { mart: "dim_patient", grain: "one row per de-identified patient", purpose: "Age band, sex, referral source. No identifiers." },
    { mart: "dim_date", grain: "one row per day", purpose: "Fiscal calendar, weekday, holiday flag." }
  ],
  milestones: [
    { week: "Week 6", title: "Marts exist in dbt", detail: "Staging and core marts build green with at least twelve tests." },
    { week: "Week 7", title: "History and CI", detail: "Incremental fact, scanner snapshot and a pull request that runs slim CI." },
    { week: "Week 8", title: "Daily orchestration", detail: "One DAG runs ingest → dbt run → dbt test on a schedule, with retries." },
    { week: "Week 9", title: "Reliable ingestion", detail: "Watermarked API load, quarantine for bad rows, and a tested runbook." },
    { week: "Week 10", title: "The report", detail: "Power BI model and three pages answering all six questions." },
    { week: "Week 11", title: "Integrated v1", detail: "One command starts the stack; one command runs the pipeline end to end." },
    { week: "Week 12", title: "Shipped v1.0", detail: "Tagged release, case study, demo video and portfolio page." }
  ],
  rubric: [
    {
      criterion: "Ingestion & reliability",
      weight: 20,
      good: "Immutable landing, watermarks, retries, quarantine with reasons, safe reruns. A killed load leaves no mess."
    },
    {
      criterion: "Dimensional model",
      weight: 20,
      good: "Declared grain, conformed dimensions, surrogate keys, history where it matters, no fan-out."
    },
    {
      criterion: "dbt transformations & tests",
      weight: 20,
      good: "Clear staging/intermediate/marts layers, meaningful tests, docs and lineage, incremental where justified."
    },
    {
      criterion: "Orchestration",
      weight: 15,
      good: "Readable DAG, retries and alerts, backfills proven idempotent, no giant single task."
    },
    {
      criterion: "Analytics & BI",
      weight: 15,
      good: "Star-schema model in Power BI, correct DAX, decisions answered in under 30 seconds, RLS demonstrated."
    },
    {
      criterion: "Documentation & demo",
      weight: 10,
      good: "README a stranger can follow, architecture diagram, ADRs, honest limitations, clear five-minute story."
    }
  ],
  deliverables: [
    { name: "Public repository", detail: "Clear name, licence, .gitignore, .env.example and no secrets in history." },
    { name: "README + architecture diagram", detail: "Problem, architecture, quickstart, data dictionary link and limitations." },
    { name: "Synthetic dataset + generator", detail: "The starter generator plus any extensions, with intentional quirks documented." },
    { name: "dbt project", detail: "Layered models, tests, docs, incremental fact and scanner snapshot." },
    { name: "Airflow DAG + runbook", detail: "Scheduled end-to-end run, retries, alerts and a backfill procedure." },
    { name: "Power BI report", detail: ".pbix or PDF export, screenshots, measure dictionary and RLS evidence." },
    { name: "Five-minute demo video", detail: "Problem, architecture, live evidence, one insight and next steps." },
    { name: "Written case study", detail: "Context, approach, results, trade-offs and what you would do with more time." }
  ],
  portfolio: [
    "Lead with the decision, not the stack: what can Northstar do now that it could not before?",
    "Put the architecture diagram and a dashboard screenshot above the fold in your README.",
    "Show one number you improved or explained, and how you verified it.",
    "List the trade-offs you rejected — that is what separates engineers from tutorial followers.",
    "Include a limitations section. Naming what is missing builds more trust than claiming perfection.",
    "Keep the demo under five minutes: problem (45s), architecture (60s), live run (90s), insight (45s), next (30s)."
  ],
  rules: [
    "Synthetic data only. Never use real patient data, and never commit PHI.",
    "Secrets live in environment variables. Commit .env.example, never .env.",
    "Every number on the dashboard must trace back to a tested model.",
    "If you cannot explain it, simplify it until you can."
  ]
};

const TOOLKIT = {
  setup: [
    {
      title: "Install the core tools",
      detail:
        "VS Code, Git, Python 3.11+ and Docker Desktop. Power BI Desktop is Windows-only — on macOS use a Windows VM or the Power BI Service. Everything else runs natively.",
      code: "# Verify from a terminal\npython --version\ngit --version\ndocker --version"
    },
    {
      title: "Add the VS Code extensions",
      detail: "Python, Ruff, SQLTools and dbt Power User. Install from the command line so the setup is repeatable.",
      code: "code --install-extension ms-python.python\ncode --install-extension charliermarsh.ruff\ncode --install-extension mtxr.sqltools\ncode --install-extension innoverio.vscode-dbt-power-user"
    },
    {
      title: "Create the lab repo and Python environment",
      detail:
        "One project for the whole bootcamp. Use uv for speed, but a plain venv works too. Install only what you need this week.",
      code: "mkdir mri-de-lab && cd mri-de-lab\ngit init\nuv venv\nsource .venv/bin/activate   # Windows: .venv\\Scripts\\activate\nuv pip install pandas pytest requests sqlalchemy \"psycopg[binary]\" python-dotenv"
    },
    {
      title: "Generate the synthetic dataset",
      detail:
        "The course ships a deterministic generator: 18 months of exams, appointments, scanner logs, reports and a paginated mock RIS API. It also plants realistic data-quality problems on purpose.",
      code: "python starter/generate_mri_data.py --out data\nls data"
    },
    {
      title: "Start PostgreSQL",
      detail:
        "A disposable local warehouse in one container. Use a named volume once you care about keeping data between restarts.",
      code: "docker run --name mri-pg \\\n  -e POSTGRES_PASSWORD=postgres \\\n  -e POSTGRES_DB=mri \\\n  -p 5432:5432 -d postgres:16\n\npsql \"postgresql://postgres:postgres@localhost:5432/mri\" -c \"select version();\""
    },
    {
      title: "Install dbt in its own environment",
      detail:
        "Keep dbt separate from Airflow. Tool environments drift at different speeds, and one shared environment is how afternoons disappear.",
      code: "uv pip install dbt-postgres\ndbt init mri_dbt\ndbt debug --project-dir mri_dbt"
    },
    {
      title: "Run Airflow locally",
      detail:
        "Use the official Docker Compose quickstart. Give it its own folder so the compose file does not collide with your Postgres container.",
      code: "mkdir airflow-local && cd airflow-local\ncurl -LfO 'https://airflow.apache.org/docs/apache-airflow/2.10.5/docker-compose.yaml'\nmkdir -p ./dags ./logs ./plugins\necho -e \"AIRFLOW_UID=$(id -u)\" > .env\ndocker compose up airflow-init\ndocker compose up -d"
    }
  ],
  repoTree:
`mri-de-lab/
├── data/                  # synthetic CSV + JSONL (keep large files out of git)
├── ingestion/             # Python extractors + CLI
├── sql/                   # schema, metrics, quality checks
├── dbt/                   # staging → intermediate → marts
├── airflow/               # DAGs + runbook
├── powerbi/               # pbix, PDF export, measure dictionary
├── docs/                  # architecture, ADRs, case study
├── tests/                 # pytest
├── docker-compose.yml
├── .env.example
└── README.md`,
  glossary: {
    mri: [
      { term: "DICOM", def: "The standard for medical images and their metadata. An exam is a hierarchy: patient → study → series → instance." },
      { term: "Study / series / instance", def: "A study is one exam, a series is one acquisition sequence, an instance is one image. Your grain choices live here." },
      { term: "Modality", def: "The imaging type — MR, CT, US. Northstar's data is MR, which is why every row has a protocol." },
      { term: "Protocol", def: "The planned sequence of scans for a body part. Different protocols have very different slot lengths." },
      { term: "PACS / RIS", def: "PACS stores images; RIS runs scheduling and reporting. Most operational questions need both." },
      { term: "k-space", def: "The raw frequency-domain data an MRI captures before reconstruction. A useful metaphor: raw signal in, readable image out." },
      { term: "TR / TE", def: "Repetition time and echo time — scanner timing knobs that affect acquisition length and image contrast." },
      { term: "Turnaround time", def: "Exam end to signed report. The metric every radiology operations team is judged on." },
      { term: "Phantom", def: "A calibration object scanned to verify the machine. Your tests are the pipeline's phantom." },
      { term: "PHI", def: "Protected health information. Names, dates, record numbers — anything that can identify a patient. Never commit it." }
    ],
    de: [
      { term: "Grain", def: "What one row represents. Declare it before writing a model; every duplicate bug starts with an unstated grain." },
      { term: "Fact / dimension", def: "Facts are events with measures (an exam). Dimensions are context you filter by (scanner, date, body part)." },
      { term: "Slowly changing dimension", def: "A dimension that changes over time. Type 1 overwrites; Type 2 keeps history with valid-from and valid-to." },
      { term: "Surrogate key", def: "A generated integer key for a dimension row, independent of the source system's IDs." },
      { term: "Idempotent", def: "Running it twice gives the same result as running it once. Non-negotiable for pipelines and backfills." },
      { term: "DAG", def: "A directed acyclic graph: tasks with dependencies and no loops. Airflow's unit of orchestration." },
      { term: "Incremental model", def: "A dbt model that processes only new or changed rows instead of rebuilding the table." },
      { term: "Snapshot", def: "A dbt mechanism that records how a source table changes over time, usually as SCD Type 2." },
      { term: "Semantic layer", def: "The curated model and measure definitions BI tools query — where metric definitions stop being tribal knowledge." },
      { term: "Lineage", def: "The path from source table to final dashboard. If you cannot draw it, you cannot debug it." },
      { term: "Data contract", def: "An agreed schema, meaning and quality bar between a producer and a consumer, enforced in code." },
      { term: "Watermark", def: "The high-water mark of data already processed, used to fetch only what is new." },
      { term: "Quarantine", def: "A table for rows that fail validation, kept with a reason so they can be fixed rather than silently dropped." },
      { term: "RLS", def: "Row-level security: restrict what a report user can see, for example to their own site." }
    ]
  },
  resources: [
    {
      group: "Official documentation",
      links: [
        { label: "Python", url: "https://docs.python.org/3/" },
        { label: "PostgreSQL", url: "https://www.postgresql.org/docs/current/" },
        { label: "dbt", url: "https://docs.getdbt.com/" },
        { label: "Apache Airflow", url: "https://airflow.apache.org/docs/" },
        { label: "Power BI", url: "https://learn.microsoft.com/en-us/power-bi/" },
        { label: "Docker", url: "https://docs.docker.com/" }
      ]
    },
    {
      group: "Books worth the money",
      links: [
        { label: "Fundamentals of Data Engineering — Reis & Housley", url: "https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/" },
        { label: "The Data Warehouse Toolkit — Kimball & Ross", url: "https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/books/" },
        { label: "Designing Data-Intensive Applications — Kleppmann", url: "https://dataintensive.net/" },
        { label: "The Practitioner's Guide to Graph Data — not needed, but fun", url: "https://www.oreilly.com/library/view/the-practitioners-guide/9781492044062/" }
      ]
    },
    {
      group: "Practice",
      links: [
        { label: "PG Exercises", url: "https://pgexercises.com/" },
        { label: "dbt Learn", url: "https://learn.getdbt.com/" },
        { label: "Airflow — example DAGs", url: "https://github.com/apache/airflow/tree/main/airflow/example_dags" },
        { label: "DAX Guide", url: "https://dax.guide/" }
      ]
    },
    {
      group: "MRI & healthcare data",
      links: [
        { label: "DICOM standard", url: "https://www.dicomstandard.org/" },
        { label: "pydicom documentation", url: "https://pydicom.github.io/" },
        { label: "RSNA — radiology resources", url: "https://www.rsna.org/" },
        { label: "HHS — de-identification", url: "https://www.hhs.gov/hipaa/for-professionals/privacy/special-topics/de-identification/index.html" }
      ]
    },
    {
      group: "Communities",
      links: [
        { label: "dbt Community Slack", url: "https://www.getdbt.com/community/join-the-community" },
        { label: "r/dataengineering", url: "https://www.reddit.com/r/dataengineering/" },
        { label: "Apache Airflow Slack", url: "https://airflow.apache.org/community/" },
        { label: "Locally Optimistic", url: "https://locallyoptimistic.com/" }
      ]
    },
    {
      group: "Portfolio & career",
      links: [
        { label: "GitHub Pages", url: "https://docs.github.com/en/pages" },
        { label: "Architecture decision records", url: "https://github.com/joelparkerhenderson/architecture-decision-record" },
        { label: "C4 model", url: "https://c4model.com/" },
        { label: "Tech interview handbook", url: "https://www.techinterviewhandbook.org/" }
      ]
    }
  ],
  faq: [
    {
      q: "Do I need to pay for anything?",
      a: "No. Every tool in the core path is free or has a free tier: VS Code, Git, Python, Docker Desktop for personal use, PostgreSQL, dbt Core, Airflow and Power BI Desktop. A free GitHub account is enough for the repo and Pages."
    },
    {
      q: "Windows or macOS?",
      a: "Everything except Power BI Desktop runs on Windows, macOS and Linux. Power BI Desktop is Windows-only, so on a Mac use a Windows VM (Parallels, UTM, VMware Fusion) or publish to the Power BI Service. Week 10 is the only week affected."
    },
    {
      q: "How much time does this really take?",
      a: "Plan for about 10 hours a week for 12 weeks: roughly 2 hours of reading, 5–6 hours of labs, 2 hours on the deliverable and 1 hour on the checkpoint. Week 11 is heavier at around 12 hours."
    },
    {
      q: "Do I need cloud experience?",
      a: "No. Everything runs locally in Docker, which keeps costs at zero and makes the project reproducible. Cloud equivalents (Snowflake, BigQuery, S3, MWAA) are worth learning after the capstone, not before."
    },
    {
      q: "Will this get me a job?",
      a: "It gives you a defensible portfolio, the vocabulary of the field and repeated practice explaining trade-offs. It is not a guarantee. Pair it with applications, mock interviews and conversations with working data engineers."
    },
    {
      q: "Can I use real DICOM files from a hospital?",
      a: "Not in this course. Real DICOM can contain PHI and is usually governed by a data-use agreement. Use the synthetic generator. If you later work with real data, follow your organisation's policy and de-identification standard."
    }
  ]
};

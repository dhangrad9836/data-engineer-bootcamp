# Northstar MRI — synthetic dataset

`generate_mri_data.py` creates a deterministic, entirely fictional dataset for the
PULSE bootcamp. There are no real patients, no real scanner exports and no PHI.

```bash
python starter/generate_mri_data.py --out data
```

Defaults: 18 months of weekdays, three scanners, seed `42`. Re-running with the same
arguments produces the same data.

## Files

| File | Grain | Notes |
| --- | --- | --- |
| `scanners.csv` | one row per scanner | 3 scanners, 2 sites. |
| `patients.csv` | one row per de-identified patient | Age band, sex, referral source. No names or dates of birth. |
| `appointments.csv` | one row per scheduled slot | Status: completed, no_show, cancelled, arrived_not_completed. |
| `exams.csv` | one row per exam | Should be unique on `exam_id`; the generator adds duplicates on purpose. |
| `reports.csv` | one row per signed read | Some rows have an empty `signed_at`; some exams have no report at all. |
| `scanner_logs.csv` | one row per scanner per weekday | Uptime, downtime, fault code, helium level, gradient temperature. |
| `dicom_metadata.jsonl` | one JSON object per study | Nested study → series, with synthetic DICOM-style tags. |
| `ris_api/appointments_page_NN.json` | one page of appointments | Mock paginated API; `next` points at the following page. |

## Relationships

- `appointments.patient_key` → `patients.patient_key`
- `appointments.scanner_id` → `scanners.scanner_id`
- `exams.appointment_id` → `appointments.appointment_id`
- `exams.patient_key` → `patients.patient_key`
- `reports.exam_id` → `exams.exam_id`
- `dicom_metadata.study.study_uid` → `exams.study_uid`

## Deliberate quirks

These are here so the labs have real work to do. Do not "fix" the generator before
you have written a check for each one.

1. **Duplicate exams.** 40 exam rows are duplicated with a different technologist.
   `exam_id` is not unique in the raw file.
2. **Missing reports.** About 3% of exams have no report row; about 2% of report rows
   have an empty `signed_at`.
3. **Missing exams.** About 2% of completed appointments have no exam row.
4. **Referral casing.** A little over 1% of `referral_source` values are lowercase.
5. **No-shows and cancellations.** Status is not binary; the scheduling questions
   need all four values.
6. **Missing telemetry days.** About 1% of scanner-days have no log row.
7. **Unsigned reports.** `signed_at` can be empty — your models need an explicit
   policy for unread exams instead of silently dropping them.

## Ground rules

- Synthetic data only. Never add real DICOM or hospital exports to this repository.
- If you extend the generator, document the new quirks in your data dictionary.
- Keep generated files out of Git (see `.gitignore`); the generator is the source
  of truth.

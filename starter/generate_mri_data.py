#!/usr/bin/env python3
"""Generate a synthetic MRI operations dataset for the PULSE bootcamp.

Everything here is fake: no real patients, no real scanners, no PHI.
The output is deliberately messy in a few places so later weeks have
something honest to clean, test and quarantine.

Usage:
    python starter/generate_mri_data.py --out data
    python starter/generate_mri_data.py --out data --days 548 --seed 42
"""

from __future__ import annotations

import argparse
import csv
import json
import random
from datetime import date, datetime, time, timedelta
from pathlib import Path

SITES = ["Central", "Northgate"]

SCANNERS = [
    {
        "scanner_id": "MR-01",
        "site": "Central",
        "manufacturer": "Siemens",
        "model": "MAGNETOM Vida",
        "software_version": "syngo XA30",
        "install_date": "2019-04-12",
        "field_strength_t": "3.0",
    },
    {
        "scanner_id": "MR-02",
        "site": "Central",
        "manufacturer": "GE",
        "model": "SIGNA Premier",
        "software_version": "SIGNA MR30",
        "install_date": "2020-09-03",
        "field_strength_t": "3.0",
    },
    {
        "scanner_id": "MR-03",
        "site": "Northgate",
        "manufacturer": "Philips",
        "model": "Ingenia",
        "software_version": "R5.7",
        "install_date": "2021-06-21",
        "field_strength_t": "3.0",
    },
]

# body_part -> [(protocol, scheduled_minutes)]
PROTOCOLS = {
    "Brain": [
        ("Routine Brain", 30),
        ("Brain with Contrast", 45),
        ("Stroke Protocol", 20),
        ("Epilepsy Protocol", 50),
    ],
    "Spine": [
        ("Lumbar Spine", 30),
        ("Cervical Spine", 25),
        ("Whole Spine", 55),
    ],
    "Knee": [("Knee", 30), ("Knee with Contrast", 40)],
    "Abdomen": [("Liver", 45), ("MRCP", 60)],
    "Pelvis": [("Prostate", 45), ("Pelvis", 40)],
    "Cardiac": [("Cardiac Function", 50)],
    "Breast": [("Breast MRI", 45)],
}

REFERRAL_SOURCES = ["GP", "Neurology", "Orthopaedics", "Oncology", "Self-referral"]
AGE_BANDS = ["18-29", "30-39", "40-49", "50-59", "60-69", "70-79", "80+"]
FAULT_CODES = ["", "", "", "", "GRAD-OVR", "HELIUM-LOW", "COIL-ERR", "TABLE-JAM"]
SERIES_LABELS = ["T1 axial", "T2 axial", "T2 FLAIR", "DWI", "T1 post-contrast", "STIR sagittal"]


def iso(dt: datetime) -> str:
    return dt.strftime("%Y-%m-%dT%H:%M:%S")


def write_csv(path: Path, fieldnames: list[str], rows: list[dict]) -> None:
    with path.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def build_slots(day: date, rng: random.Random) -> list[tuple[datetime, str, str, int]]:
    """Build a plausible weekday schedule for one scanner."""
    slots: list[tuple[datetime, str, str, int]] = []
    cursor = datetime.combine(day, time(8, 0))
    close = datetime.combine(day, time(17, 0))
    for _ in range(rng.randint(4, 7)):
        body_part = rng.choice(list(PROTOCOLS.keys()))
        protocol, minutes = rng.choice(PROTOCOLS[body_part])
        if cursor + timedelta(minutes=minutes) > close:
            break
        slots.append((cursor, body_part, protocol, minutes))
        cursor += timedelta(minutes=minutes + rng.choice([5, 10, 10, 15]))
    return slots


def generate(out: Path, days: int, seed: int) -> None:
    rng = random.Random(seed)
    out.mkdir(parents=True, exist_ok=True)
    (out / "ris_api").mkdir(exist_ok=True)

    end = date(2026, 11, 30)
    start = end - timedelta(days=days - 1)
    weekdays = [start + timedelta(days=i) for i in range(days) if (start + timedelta(days=i)).weekday() < 5]

    write_csv(out / "scanners.csv", list(SCANNERS[0].keys()), SCANNERS)

    # --- patients (de-identified: no names, no dates of birth) -------------
    patients = []
    for i in range(1, 901):
        patients.append(
            {
                "patient_key": f"P{i:04d}",
                "age_band": rng.choice(AGE_BANDS),
                "sex": rng.choices(["F", "M", "O"], weights=[52, 46, 2])[0],
                "referral_source": rng.choice(REFERRAL_SOURCES),
                "home_site": rng.choices(SITES, weights=[65, 35])[0],
            }
        )
    write_csv(out / "patients.csv", list(patients[0].keys()), patients)

    # --- appointments ------------------------------------------------------
    appointments = []
    appointment_id = 0
    for day in weekdays:
        for scanner in SCANNERS:
            for slot_start, body_part, protocol, minutes in build_slots(day, rng):
                appointment_id += 1
                patient = rng.choice(patients)
                status = rng.choices(
                    ["completed", "no_show", "cancelled", "arrived_not_completed"],
                    weights=[86, 6, 5, 3],
                )[0]
                # A small amount of casing noise on purpose.
                referral = patient["referral_source"]
                if rng.random() < 0.012:
                    referral = referral.lower()

                appointments.append(
                    {
                        "appointment_id": f"APT-{appointment_id:06d}",
                        "patient_key": patient["patient_key"],
                        "scanner_id": scanner["scanner_id"],
                        "site": scanner["site"],
                        "scheduled_start": iso(slot_start),
                        "scheduled_minutes": minutes,
                        "protocol": protocol,
                        "body_part": body_part,
                        "status": status,
                        "referral_source": referral,
                    }
                )

    write_csv(
        out / "appointments.csv",
        [
            "appointment_id",
            "patient_key",
            "scanner_id",
            "site",
            "scheduled_start",
            "scheduled_minutes",
            "protocol",
            "body_part",
            "status",
            "referral_source",
        ],
        appointments,
    )

    # --- exams (one exam per completed appointment, with holes) -----------
    unique_exams = []
    reports = []
    exam_number = 0
    for appt in appointments:
        if appt["status"] != "completed":
            continue
        # 2% of completed appointments never produce an exam row.
        if rng.random() < 0.02:
            continue

        exam_number += 1
        start_dt = datetime.fromisoformat(appt["scheduled_start"]) + timedelta(minutes=rng.randint(-8, 14))
        duration = max(10, appt["scheduled_minutes"] + int(rng.gauss(3, 7)))
        end_dt = start_dt + timedelta(minutes=duration)
        exam = {
            "exam_id": f"EX-{exam_number:06d}",
            "appointment_id": appt["appointment_id"],
            "patient_key": appt["patient_key"],
            "scanner_id": appt["scanner_id"],
            "site": appt["site"],
            "protocol": appt["protocol"],
            "body_part": appt["body_part"],
            "study_uid": f"1.2.840.113619.{seed}.{exam_number}",
            "series_count": rng.randint(2, 4),
            "exam_start": iso(start_dt),
            "exam_end": iso(end_dt),
            "status": "completed",
            "technologist_id": f"T{rng.randint(1, 12):02d}",
        }
        unique_exams.append(exam)

        # 3% of exams have no report row at all; 2% have an unsigned report.
        if rng.random() < 0.03:
            continue
        read_delay = max(5, int(rng.gauss(100, 60)))
        read_start = end_dt + timedelta(minutes=read_delay)
        read_minutes = max(8, int(rng.gauss(35, 15)))
        signed_at = read_start + timedelta(minutes=read_minutes)
        if rng.random() < 0.02:
            signed_at = None
        reports.append(
            {
                "exam_id": exam["exam_id"],
                "radiologist_id": f"R{rng.randint(1, 15):02d}",
                "read_start": iso(read_start),
                "signed_at": iso(signed_at) if signed_at else "",
                "read_minutes": read_minutes,
            }
        )

    # Deliberate duplicates for the dedupe labs, after the unique set is fixed.
    all_exams = list(unique_exams)
    for exam in rng.sample(unique_exams, 40):
        duplicate = dict(exam)
        duplicate["technologist_id"] = f"T{rng.randint(1, 12):02d}"
        all_exams.append(duplicate)
    rng.shuffle(all_exams)

    write_csv(
        out / "exams.csv",
        [
            "exam_id",
            "appointment_id",
            "patient_key",
            "scanner_id",
            "site",
            "protocol",
            "body_part",
            "study_uid",
            "series_count",
            "exam_start",
            "exam_end",
            "status",
            "technologist_id",
        ],
        all_exams,
    )
    write_csv(
        out / "reports.csv",
        ["exam_id", "radiologist_id", "read_start", "signed_at", "read_minutes"],
        reports,
    )

    # --- scanner telemetry -------------------------------------------------
    logs = []
    helium = {s["scanner_id"]: rng.uniform(65, 78) for s in SCANNERS}
    for day in weekdays:
        for scanner in SCANNERS:
            sid = scanner["scanner_id"]
            if rng.random() < 0.01:
                continue  # a missing day, on purpose
            if helium[sid] < 35:
                helium[sid] = rng.uniform(78, 92)  # refill
            helium[sid] -= rng.uniform(0.01, 0.05)
            fault = rng.choice(FAULT_CODES) if rng.random() < 0.08 else ""
            downtime = 0
            if fault:
                downtime = rng.choice([15, 30, 45, 60, 90, 120])
            logs.append(
                {
                    "log_date": day.isoformat(),
                    "scanner_id": sid,
                    "uptime_minutes": 540 - downtime,
                    "downtime_minutes": downtime,
                    "fault_code": fault,
                    "helium_level_pct": round(helium[sid], 2),
                    "max_gradient_temp_c": round(rng.uniform(38.0, 52.0), 1),
                }
            )
    write_csv(
        out / "scanner_logs.csv",
        [
            "log_date",
            "scanner_id",
            "uptime_minutes",
            "downtime_minutes",
            "fault_code",
            "helium_level_pct",
            "max_gradient_temp_c",
        ],
        logs,
    )

    # --- DICOM-style metadata (one JSON object per study) ------------------
    patients_by_key = {p["patient_key"]: p for p in patients}
    with (out / "dicom_metadata.jsonl").open("w", encoding="utf-8") as fh:
        for exam in unique_exams:
            patient = patients_by_key[exam["patient_key"]]
            series = []
            for s in range(1, exam["series_count"] + 1):
                series.append(
                    {
                        "series_uid": f"{exam['study_uid']}.{s}",
                        "series_number": s,
                        "modality": "MR",
                        "description": rng.choice(SERIES_LABELS),
                        "images": rng.randint(18, 42),
                        "slice_thickness_mm": rng.choice([3.0, 4.0, 5.0]),
                        "tr_ms": rng.choice([500, 2000, 4000, 6000]),
                        "te_ms": rng.choice([12, 30, 90, 120]),
                    }
                )
            record = {
                "study": {
                    "study_uid": exam["study_uid"],
                    "accession": exam["appointment_id"],
                    "study_date": exam["exam_start"][:10],
                    "referring_site": exam["site"],
                },
                "patient": {
                    "patient_key": patient["patient_key"],
                    "age_band": patient["age_band"],
                    "sex": patient["sex"],
                },
                "series": series,
            }
            fh.write(json.dumps(record) + "\n")

    # --- paginated mock RIS API -------------------------------------------
    page_size = 500
    total_pages = (len(appointments) + page_size - 1) // page_size
    for page in range(1, total_pages + 1):
        chunk = appointments[(page - 1) * page_size : page * page_size]
        payload = {
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
            "next": f"appointments_page_{page + 1:02d}.json" if page < total_pages else None,
            "generated_at": iso(datetime(2026, 12, 1, 6, 0)),
            "data": chunk,
        }
        target = out / "ris_api" / f"appointments_page_{page:02d}.json"
        target.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")

    print("Generated synthetic MRI operations data")
    print(f"  window:       {weekdays[0]} -> {weekdays[-1]} ({len(weekdays)} weekdays)")
    print(f"  appointments: {len(appointments)}")
    print(f"  exams:        {len(all_exams)} ({len(unique_exams)} unique + 40 duplicate rows)")
    print(f"  reports:      {len(reports)}")
    print(f"  scanner logs: {len(logs)}")
    print(f"  RIS pages:    {total_pages} in {out / 'ris_api'}")
    print(f"  output:       {out.resolve()}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate synthetic MRI operations data.")
    parser.add_argument("--out", default="data", help="output directory (default: data)")
    parser.add_argument("--days", type=int, default=548, help="calendar days to cover (default: 548)")
    parser.add_argument("--seed", type=int, default=42, help="random seed (default: 42)")
    args = parser.parse_args()
    generate(Path(args.out), args.days, args.seed)


if __name__ == "__main__":
    main()

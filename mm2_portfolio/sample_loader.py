from __future__ import annotations

import csv
from pathlib import Path

REQUIRED_FILES = {
    "statement": (
        "month_close_sample.csv",
        {"period", "statement", "source_amount", "ledger_amount", "owner", "note"},
    ),
    "vessel_profit": (
        "vessel_profit_sample.csv",
        {"period", "vessel", "revenue", "voyage_cost", "fixed_cost", "fuel_cost"},
    ),
    "inventory": (
        "inventory_sample.csv",
        {"period", "item", "book_quantity", "physical_quantity", "unit_cost"},
    ),
}


def _load_csv(path: Path, required_columns: set[str]) -> list[dict[str, str]]:
    if not path.exists():
        raise FileNotFoundError(f"Missing sample file: {path.name}")

    with path.open(newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        fieldnames = set(reader.fieldnames or [])
        missing = sorted(required_columns - fieldnames)
        if missing:
            raise ValueError(f"{path.name} is missing columns: {', '.join(missing)}")
        return [dict(row) for row in reader]


def load_sample_inputs(sample_dir: Path) -> dict[str, list[dict[str, str]]]:
    samples: dict[str, list[dict[str, str]]] = {}
    for key, (filename, required_columns) in REQUIRED_FILES.items():
        samples[key] = _load_csv(sample_dir / filename, required_columns)
    return samples

from pathlib import Path

from mm2_portfolio.sample_loader import load_sample_inputs
from mm2_portfolio.validation import build_review


def test_sample_review_classifies_reconciliation_results():
    review = build_review(load_sample_inputs(Path("sample_data")))

    assert review["summary"] == {
        "ok": 4,
        "within_tolerance": 1,
        "review": 3,
        "blocked": 2,
    }

    accounts_payable = next(row for row in review["statements"] if row["statement"] == "Accounts payable")
    assert accounts_payable["difference"] == 450000.0
    assert accounts_payable["status"] == "blocked"


def test_sample_profit_rows_recompute_profit_from_components():
    review = build_review(load_sample_inputs(Path("sample_data")))

    vessel_c = next(row for row in review["vessel_profit"] if row["vessel"] == "Sample Vessel C")
    assert vessel_c["profit"] == -3100000.0
    assert vessel_c["status"] == "blocked"

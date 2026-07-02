from pathlib import Path

from openpyxl import load_workbook

from mm2_portfolio.reports import write_review_workbook
from mm2_portfolio.sample_loader import load_sample_inputs
from mm2_portfolio.validation import build_review


def test_report_workbook_contains_expected_public_sheets(tmp_path):
    review = build_review(load_sample_inputs(Path("sample_data")))
    output_path = tmp_path / "sample_report.xlsx"

    write_review_workbook(review, output_path)

    workbook = load_workbook(output_path, data_only=True)
    assert workbook.sheetnames == ["Summary", "Statement Check", "Vessel P&L", "Inventory"]
    assert workbook["Statement Check"]["A1"].value == "period"
    assert workbook["Statement Check"]["F4"].value == "blocked"

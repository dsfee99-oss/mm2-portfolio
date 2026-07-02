from __future__ import annotations

from pathlib import Path
from typing import Iterable

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

HEADER_FILL = PatternFill("solid", fgColor="1F4E78")
HEADER_FONT = Font(color="FFFFFF", bold=True)
STATUS_FILL = {
    "ok": PatternFill("solid", fgColor="E2F0D9"),
    "within_tolerance": PatternFill("solid", fgColor="FFF2CC"),
    "review": PatternFill("solid", fgColor="FCE4D6"),
    "blocked": PatternFill("solid", fgColor="F4CCCC"),
}
THIN_SIDE = Side(style="thin", color="D9E2F3")
THIN_BORDER = Border(left=THIN_SIDE, right=THIN_SIDE, top=THIN_SIDE, bottom=THIN_SIDE)


def _write_table(sheet, headers: list[str], rows: Iterable[dict[str, object]]) -> None:
    sheet.append(headers)
    for cell in sheet[1]:
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(horizontal="center")

    for row in rows:
        sheet.append([row.get(header, "") for header in headers])

    for row in sheet.iter_rows():
        for cell in row:
            cell.border = THIN_BORDER
            if isinstance(cell.value, float):
                cell.number_format = '#,##0.00'

    status_column = headers.index("status") + 1 if "status" in headers else None
    if status_column:
        for cell in sheet.iter_cols(min_col=status_column, max_col=status_column, min_row=2):
            for status_cell in cell:
                status_cell.fill = STATUS_FILL.get(str(status_cell.value), PatternFill())
                status_cell.alignment = Alignment(horizontal="center")

    for column_cells in sheet.columns:
        column_index = column_cells[0].column
        max_length = max(len(str(cell.value or "")) for cell in column_cells)
        sheet.column_dimensions[get_column_letter(column_index)].width = min(max(max_length + 2, 12), 32)

    sheet.freeze_panes = "A2"


def write_review_workbook(review: dict[str, object], output_path: Path) -> Path:
    workbook = Workbook()
    summary_sheet = workbook.active
    summary_sheet.title = "Summary"
    _write_table(
        summary_sheet,
        ["status", "count"],
        [{"status": key, "count": value} for key, value in dict(review["summary"]).items()],
    )

    statement_sheet = workbook.create_sheet("Statement Check")
    _write_table(
        statement_sheet,
        ["period", "statement", "source_amount", "ledger_amount", "difference", "status", "owner", "note"],
        review["statements"],
    )

    pnl_sheet = workbook.create_sheet("Vessel P&L")
    _write_table(
        pnl_sheet,
        ["period", "vessel", "revenue", "voyage_cost", "fixed_cost", "fuel_cost", "profit", "profit_margin", "status"],
        review["vessel_profit"],
    )

    inventory_sheet = workbook.create_sheet("Inventory")
    _write_table(
        inventory_sheet,
        ["period", "item", "book_quantity", "physical_quantity", "unit_cost", "quantity_difference", "value_difference", "status"],
        review["inventory"],
    )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    workbook.save(output_path)
    return output_path

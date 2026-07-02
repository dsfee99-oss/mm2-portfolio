from __future__ import annotations

from decimal import Decimal, InvalidOperation, ROUND_HALF_UP

ZERO = Decimal("0.00")
MONEY = Decimal("0.01")
RATIO = Decimal("0.0001")
STATEMENT_MINOR_TOLERANCE = Decimal("1000.00")
STATEMENT_MAJOR_TOLERANCE = Decimal("100000.00")
LOW_MARGIN_THRESHOLD = Decimal("0.08")


def money(value: object) -> Decimal:
    try:
        return Decimal(str(value).replace(",", "").strip()).quantize(MONEY, rounding=ROUND_HALF_UP)
    except (InvalidOperation, ValueError) as exc:
        raise ValueError(f"Invalid numeric value: {value!r}") from exc


def ratio(value: Decimal) -> Decimal:
    return value.quantize(RATIO, rounding=ROUND_HALF_UP)


def _status_for_statement_difference(difference: Decimal) -> str:
    absolute = abs(difference)
    if absolute == ZERO:
        return "ok"
    if absolute <= STATEMENT_MINOR_TOLERANCE:
        return "within_tolerance"
    if absolute <= STATEMENT_MAJOR_TOLERANCE:
        return "review"
    return "blocked"


def validate_statement_rows(rows: list[dict[str, str]]) -> list[dict[str, object]]:
    reviewed = []
    for row in rows:
        source_amount = money(row["source_amount"])
        ledger_amount = money(row["ledger_amount"])
        difference = ledger_amount - source_amount
        status = _status_for_statement_difference(difference)
        reviewed.append(
            {
                "period": row["period"],
                "statement": row["statement"],
                "source_amount": float(source_amount),
                "ledger_amount": float(ledger_amount),
                "difference": float(difference),
                "status": status,
                "owner": row["owner"],
                "note": row["note"],
            }
        )
    return reviewed


def validate_vessel_profit_rows(rows: list[dict[str, str]]) -> list[dict[str, object]]:
    reviewed = []
    for row in rows:
        revenue = money(row["revenue"])
        voyage_cost = money(row["voyage_cost"])
        fixed_cost = money(row["fixed_cost"])
        fuel_cost = money(row["fuel_cost"])
        profit = revenue - voyage_cost - fixed_cost - fuel_cost
        margin = ratio(profit / revenue) if revenue else ZERO

        if profit < ZERO:
            status = "blocked"
        elif margin < LOW_MARGIN_THRESHOLD:
            status = "review"
        else:
            status = "ok"

        reviewed.append(
            {
                "period": row["period"],
                "vessel": row["vessel"],
                "revenue": float(revenue),
                "voyage_cost": float(voyage_cost),
                "fixed_cost": float(fixed_cost),
                "fuel_cost": float(fuel_cost),
                "profit": float(profit),
                "profit_margin": float(margin),
                "status": status,
            }
        )
    return reviewed


def validate_inventory_rows(rows: list[dict[str, str]]) -> list[dict[str, object]]:
    reviewed = []
    for row in rows:
        book_quantity = money(row["book_quantity"])
        physical_quantity = money(row["physical_quantity"])
        unit_cost = money(row["unit_cost"])
        quantity_difference = physical_quantity - book_quantity
        value_difference = quantity_difference * unit_cost
        status = "ok" if quantity_difference == ZERO else "review"
        reviewed.append(
            {
                "period": row["period"],
                "item": row["item"],
                "book_quantity": float(book_quantity),
                "physical_quantity": float(physical_quantity),
                "unit_cost": float(unit_cost),
                "quantity_difference": float(quantity_difference),
                "value_difference": float(value_difference),
                "status": status,
            }
        )
    return reviewed


def summarize_status(*groups: list[dict[str, object]]) -> dict[str, int]:
    summary = {"ok": 0, "within_tolerance": 0, "review": 0, "blocked": 0}
    for group in groups:
        for row in group:
            status = str(row["status"])
            summary[status] = summary.get(status, 0) + 1
    return summary


def build_review(inputs: dict[str, list[dict[str, str]]]) -> dict[str, object]:
    statements = validate_statement_rows(inputs["statement"])
    vessel_profit = validate_vessel_profit_rows(inputs["vessel_profit"])
    inventory = validate_inventory_rows(inputs["inventory"])
    return {
        "summary": summarize_status(statements, vessel_profit, inventory),
        "statements": statements,
        "vessel_profit": vessel_profit,
        "inventory": inventory,
    }

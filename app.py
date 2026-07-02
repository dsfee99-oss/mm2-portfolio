from __future__ import annotations

import os
from pathlib import Path

from flask import Flask, jsonify, render_template, send_file

from mm2_portfolio.reports import write_review_workbook
from mm2_portfolio.sample_loader import load_sample_inputs
from mm2_portfolio.validation import build_review

BASE_DIR = Path(__file__).resolve().parent
SAMPLE_DIR = BASE_DIR / "sample_data"
OUTPUT_DIR = BASE_DIR / "outputs"

app = Flask(__name__)


def _build_sample_review():
    inputs = load_sample_inputs(SAMPLE_DIR)
    return build_review(inputs)


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/review")
def review():
    return jsonify(_build_sample_review())


@app.get("/api/report")
def report():
    OUTPUT_DIR.mkdir(exist_ok=True)
    report_path = OUTPUT_DIR / "mm2_portfolio_sample_report.xlsx"
    write_review_workbook(_build_sample_review(), report_path)
    return send_file(report_path, as_attachment=True, download_name=report_path.name)


if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "5000"))
    app.run(host=host, port=port, debug=True, use_reloader=False)

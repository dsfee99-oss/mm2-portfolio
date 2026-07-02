const labels = {
  ok: "정상",
  within_tolerance: "허용 차이",
  review: "검토 필요",
  blocked: "중요 차이",
  ready: "준비",
  missing: "파일 필요",
  error: "오류",
};

const pageMeta = {
  statement: {
    title: "결산 명세서",
    desc: "계정별 원천파일 준비 상태를 확인하고 선택한 명세서만 생성하는 샘플 화면입니다.",
  },
  verify: {
    title: "원장 대사",
    desc: "명세서 금액과 원장 금액의 차이를 자동 분류하는 검증 화면입니다.",
  },
  ppt: {
    title: "결산보고 PPT",
    desc: "보고용 슬라이드의 원천값 매핑과 숫자 검증 흐름을 보여줍니다.",
  },
  pnl: {
    title: "선박별 손익",
    desc: "가명 선박별 수익과 비용을 재계산해 이익률을 검토합니다.",
  },
  inventory: {
    title: "재고 검증",
    desc: "장부 수량과 실사 수량의 차이를 금액으로 환산합니다.",
  },
  history: {
    title: "생성 이력",
    desc: "산출물과 검증 결과를 다시 확인하는 이력 화면의 공개용 샘플입니다.",
  },
  settings: {
    title: "샘플 설정",
    desc: "실제 회사 설정 없이 공개 가능한 검증 기준만 보여줍니다.",
  },
};

const sourceFiles = [
  { title: "공용 원장", file: "sample_ledger_2026_06.csv", status: "ready", note: "명세서 대사와 계정별 검증에 사용" },
  { title: "미지급 상세", file: "sample_payable_detail_2026_06.csv", status: "review", note: "차이 항목 1건 확인 필요" },
  { title: "선박별 손익", file: "sample_vessel_profit_2026_06.csv", status: "ready", note: "가명 선박 3척 기준" },
  { title: "재고 수불부", file: "sample_inventory_2026_06.csv", status: "review", note: "수량 차이 2개 품목 표시" },
];

const supportSourceFiles = [
  { title: "감가상각 보조표", file: "sample_depreciation_support.csv", status: "ready", note: "샘플 자산 4건" },
  { title: "차입금 만기 구조", file: "sample_loan_maturity.csv", status: "missing", note: "파일 미준비 상태 예시" },
  { title: "리스부채 현재가치", file: "sample_lease_discount.csv", status: "ready", note: "계산 검증 완료" },
];

const accountItems = [
  { code: "08", title: "현금및현금성자산", meta: "공용 원장 기준 자동 생성", group: "재무상태표", status: "ready", selected: true },
  { code: "20", title: "선급비용", meta: "허용 범위 내 소액 차이", group: "재무상태표", status: "review", selected: true },
  { code: "24", title: "장기금융상품", meta: "보조 파일 준비 완료", group: "재무상태표", status: "ready", selected: false },
  { code: "32", title: "감가상각비", meta: "감가상각 보조표 필요", group: "손익/비용", status: "ready", selected: true },
  { code: "50", title: "금융리스부채", meta: "리스부채 현재가치 파일 사용", group: "부채/금융", status: "ready", selected: false },
  { code: "53", title: "사채상각표", meta: "차입금 만기 구조 파일 필요", group: "부채/금융", status: "missing", selected: true },
  { code: "72", title: "미지급금", meta: "원천 금액 재확인 필요", group: "검토 필요", status: "error", selected: true },
  { code: "90", title: "운임선물", meta: "해당 월 거래 없음 처리 가능", group: "검토 필요", status: "missing", selected: false },
];

const numberFormatter = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 });

let lastReview = null;
let activeFilter = "all";
let activeAccountFilter = "all";
let accountQuery = "";

function statusLabel(status) {
  return labels[status] || status;
}

function renderSummary(summary) {
  const order = ["ok", "within_tolerance", "review", "blocked"];
  const grid = document.querySelector("#summaryGrid");
  grid.innerHTML = order
    .map((key) => `<article class="summary-card ${key}"><span>${labels[key]}</span><strong>${summary[key] || 0}</strong></article>`)
    .join("");
}

function sourceItemHtml(item) {
  const statusClass = item.status === "review" ? "review" : item.status;
  return `<div class="source-item ${statusClass}">
    <div>
      <div class="source-title">${item.title}</div>
      <div class="source-meta">${item.file} · ${item.note}</div>
    </div>
    <span class="source-status ${statusClass}">${statusLabel(item.status)}</span>
  </div>`;
}

function renderSources() {
  document.querySelector("#sourceList").innerHTML = sourceFiles.map(sourceItemHtml).join("");
  document.querySelector("#supportSourceList").innerHTML = supportSourceFiles.map(sourceItemHtml).join("");
}

function accountMatchesFilter(account) {
  if (activeAccountFilter === "ready" && account.status !== "ready") return false;
  if (activeAccountFilter === "missing" && account.status !== "missing") return false;
  if (activeAccountFilter === "error" && account.status !== "error") return false;
  const q = accountQuery.trim().toLowerCase();
  if (!q) return true;
  return `${account.code} ${account.title} ${account.meta} ${account.group}`.toLowerCase().includes(q);
}

function renderAccounts() {
  const board = document.querySelector("#accountBoard");
  const filtered = accountItems.filter(accountMatchesFilter);
  const groups = new Map();
  filtered.forEach((account) => {
    if (!groups.has(account.group)) groups.set(account.group, []);
    groups.get(account.group).push(account);
  });

  board.innerHTML = filtered.length
    ? Array.from(groups.entries())
        .map(
          ([group, items]) => `<section class="account-display-group">
            <div class="account-display-group-title">${group}</div>
            <div class="account-display-group-grid">
              ${items
                .map(
                  (account) => `<button type="button" class="acc-grid-card ${account.selected ? "selected" : ""} ${account.status}" data-account-code="${account.code}">
                    <span class="chk ${account.selected ? "on" : ""}"></span>
                    <span class="acc-card-title">
                      <span class="acc-code-prefix">${account.code}</span>
                      <span class="acc-name-text">${account.title}</span>
                    </span>
                    <span class="acc-card-note">${account.meta}</span>
                    <span class="sbadge ${account.status}">${statusLabel(account.status)}</span>
                  </button>`
                )
                .join("")}
            </div>
          </section>`
        )
        .join("")
    : `<div class="empty-state">표시할 계정이 없습니다.</div>`;

  board.querySelectorAll("[data-account-code]").forEach((button) => {
    button.addEventListener("click", () => {
      const account = accountItems.find((item) => item.code === button.dataset.accountCode);
      if (!account) return;
      account.selected = !account.selected;
      renderAccounts();
      updateSelectionSummary();
    });
  });
  updateSelectionSummary();
}

function updateSelectionSummary() {
  const total = accountItems.length;
  const selected = accountItems.filter((item) => item.selected).length;
  document.querySelector("#selectionSummary").textContent = `선택 ${selected} / ${total}`;
  const selectAll = document.querySelector("#selectAllAccounts");
  selectAll.checked = selected === total;
  selectAll.indeterminate = selected > 0 && selected < total;

  const missingSelected = accountItems.filter((item) => item.selected && item.status !== "ready").length;
  const chip = document.querySelector("#runReadiness");
  chip.className = `readiness-chip ${missingSelected ? "warn" : "ready"}`;
  chip.textContent = missingSelected ? `준비 필요 ${missingSelected}` : "바로 실행 가능";
}

function resultRow(kind, target, value, status, memo) {
  return `<tr data-status="${status}">
    <td>${kind}</td>
    <td>${target}</td>
    <td>${numberFormatter.format(value)}</td>
    <td class="status-${status}">${statusLabel(status)}</td>
    <td>${memo || ""}</td>
  </tr>`;
}

function flattenRows(review) {
  return [
    ...review.statements.map((row) => ({ kind: "명세서 대사", target: row.statement, value: row.difference, status: row.status, memo: row.note })),
    ...review.vessel_profit.map((row) => ({ kind: "선박별 손익", target: row.vessel, value: row.profit, status: row.status, memo: `이익률 ${numberFormatter.format(row.profit_margin * 100)}%` })),
    ...review.inventory.map((row) => ({ kind: "재고 검증", target: row.item, value: row.value_difference, status: row.status, memo: `수량 차이 ${numberFormatter.format(row.quantity_difference)}` })),
  ];
}

function renderRows(review) {
  const rows = flattenRows(review).filter((row) => (activeFilter === "all" ? true : row.status === activeFilter));
  document.querySelector("#resultRows").innerHTML = rows.length
    ? rows.map((row) => resultRow(row.kind, row.target, row.value, row.status, row.memo)).join("")
    : `<tr><td colspan="5">선택한 상태에 해당하는 샘플 결과가 없습니다.</td></tr>`;
}

function renderMiniTables(review) {
  const pnl = document.querySelector("#pnlMiniTable");
  pnl.innerHTML = review.vessel_profit
    .map((row) => `<span>${row.vessel}</span><strong class="status-${row.status}">${numberFormatter.format(row.profit)}</strong>`)
    .join("");

  const inventory = document.querySelector("#inventoryMiniTable");
  inventory.innerHTML = review.inventory
    .map((row) => `<span>${row.item}</span><strong class="status-${row.status}">${numberFormatter.format(row.value_difference)}</strong>`)
    .join("");
}

function setRunState(state) {
  const pill = document.querySelector(".status-pill");
  pill.className = `status-pill ${state}`;
  pill.textContent = state === "ready" ? "완료" : "대기";
}

async function runReview() {
  setRunState("wait");
  const response = await fetch("/api/review");
  if (!response.ok) throw new Error("샘플 검증 API 호출 실패");
  lastReview = await response.json();
  renderSummary(lastReview.summary);
  renderRows(lastReview);
  renderMiniTables(lastReview);
  setRunState("ready");
}

function showPage(page) {
  document.querySelectorAll("[data-page-panel]").forEach((panel) => {
    const active = panel.dataset.pagePanel === page;
    panel.hidden = !active;
    panel.classList.toggle("active", active);
  });
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.page === page);
  });
  const meta = pageMeta[page] || pageMeta.statement;
  document.querySelector("#pageTitle").textContent = meta.title;
  document.querySelector("#pageDesc").textContent = meta.desc;
}

function showStatementTab(tab) {
  document.querySelectorAll("[data-stmt-panel]").forEach((panel) => {
    const active = panel.dataset.stmtPanel === tab;
    panel.hidden = !active;
    panel.classList.toggle("active", active);
  });
  document.querySelectorAll("[data-stmt-tab]").forEach((button) => {
    button.classList.toggle("active", button.dataset.stmtTab === tab);
  });
}

function bindNavigation() {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => showPage(button.dataset.page || "statement"));
  });
}

function bindTabs() {
  document.querySelectorAll("[data-stmt-tab]").forEach((button) => {
    button.addEventListener("click", () => showStatementTab(button.dataset.stmtTab));
  });
  document.querySelectorAll("[data-show-tab]").forEach((button) => {
    button.addEventListener("click", () => showStatementTab(button.dataset.showTab));
  });
}

function bindAccountTools() {
  document.querySelectorAll("[data-account-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeAccountFilter = button.dataset.accountFilter;
      document.querySelectorAll("[data-account-filter]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      renderAccounts();
    });
  });
  document.querySelector("#accountSearch").addEventListener("input", (event) => {
    accountQuery = event.target.value;
    renderAccounts();
  });
  document.querySelector("#selectAllAccounts").addEventListener("change", (event) => {
    accountItems.forEach((item) => {
      item.selected = event.target.checked;
    });
    renderAccounts();
  });
}

function bindFilters() {
  document.querySelectorAll("[data-result-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.resultFilter;
      document.querySelectorAll("[data-result-filter]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      if (lastReview) renderRows(lastReview);
    });
  });
}

document.querySelector("#runReview").addEventListener("click", () => {
  runReview().catch((error) => {
    document.querySelector("#resultRows").innerHTML = `<tr><td colspan="5">${error.message}</td></tr>`;
  });
});

document.querySelectorAll("[data-run-from-panel]").forEach((button) => {
  button.addEventListener("click", () => document.querySelector("#runReview").click());
});

renderSources();
renderAccounts();
bindNavigation();
bindTabs();
bindAccountTools();
bindFilters();
runReview();

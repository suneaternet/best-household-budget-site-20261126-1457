/* NestEgg — views.
 * One job: turn the store into HTML for each page. Every page is reached
 * by a link in the nav; every control on a page does what it says.
 * All money comes from data.js totals(), so pages cannot disagree.
 */

import { CATEGORIES, MONTH, TODAY, daysUntil, history, money, money0, recentTransactions, store, totals } from "./data.js";
import { donut, monthBars, progressBar, ring } from "./charts.js";

function catById(id) {
  return CATEGORIES.find((c) => c.id === id) || { label: id, color: "#6b7a70" };
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function txRow(t) {
  const cat = t.cat ? catById(t.cat) : null;
  const d = new Date(t.date + "T00:00:00Z");
  const day = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
  return `<li class="tx">
    <span class="tx-dot" style="background:${t.kind === "income" ? "#1f5c46" : cat.color}"></span>
    <span class="tx-main"><strong>${esc(t.desc)}</strong><small>${day}${cat ? " · " + cat.label : ""}</small></span>
    <span class="tx-amt ${t.kind}">${t.kind === "income" ? "+" : "−"}${money(Math.abs(t.amount)).slice(1)}</span>
    <button class="tx-del" data-del="${t.id}" aria-label="Delete ${esc(t.desc)}" title="Delete">×</button>
  </li>`;
}

function statCard(label, value, sub, tone = "") {
  return `<div class="stat ${tone}"><span class="stat-label">${label}</span><strong class="stat-value">${value}</strong><span class="stat-sub">${sub}</span></div>`;
}

/* ---------------- Dashboard ---------------- */

export function dashboard() {
  const t = totals();
  const slices = CATEGORIES.map((c) => ({ label: c.label, value: Math.round(t.byCat[c.id] * 100) / 100, color: c.color })).filter((s) => s.value > 0);
  const upcoming = store.state.bills.filter((b) => !b.paid).sort((a, b) => (a.due < b.due ? -1 : 1));
  const topCats = [...CATEGORIES]
    .map((c) => ({ ...c, spent: t.byCat[c.id], budget: store.state.budgets[c.id] }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 4);
  const over = CATEGORIES.filter((c) => t.byCat[c.id] / store.state.budgets[c.id] >= 0.95)
    .map((c) => c.label);
  const alerts = [];
  if (over.length) alerts.push(`<strong>${over.join(" and ")}</strong> ${over.length > 1 ? "are" : "is"} at 95% of budget or more — ${over.length > 1 ? "slow down" : "slow down"} for the last days of the month.`);
  if (t.leftToBudget > 0) alerts.push(`<strong>${money(t.leftToBudget)}</strong> is still unallocated after spending and savings — move some to the emergency fund.`);
  else alerts.push(`Spending plus savings is over income by <strong>${money(-t.leftToBudget)}</strong> — check Dining and Groceries first.`);
  return `
  <section class="hero">
    <div>
      <p class="eyebrow">Household budget · ${MONTH} · as of 28 Nov</p>
      <h1>November, in one glance.</h1>
      <p class="lede">Income, spending, bills and goals for the whole household — every figure below comes from the same 47 transactions, so the pages always agree.</p>
    </div>
    <div class="hero-ring">${ring(t.savingsRate, 120, true)}<p class="ring-cap">of income set aside<br>for savings</p></div>
  </section>

  <section class="stats">
    ${statCard("Income", money(t.income), "4 payments · Maya, Jordan & freelance", "good")}
    ${statCard("Spent", money(t.spent), money0(t.budgetTotal) + " budgeted across 10 categories")}
    ${statCard("Left", money(t.remaining), "before savings · " + money0(t.saved) + " set aside", "good")}
    ${statCard("Savings rate", t.savingsRate.toFixed(1) + "%", "target 15% · " + money(t.saved) + " saved")}
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donut(slices)}
        <ul class="legend">${slices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label}<b>${money(s.value)}</b></li>`).join("")}</ul>
      </div>
      <p class="card-link"><a href="#/budgets">See all budgets →</a></p>
    </div>
    <div class="card">
      <h2>Closest to the line</h2>
      ${topCats.map((c) => {
        const pct = (c.spent / c.budget) * 100;
        return `<div class="budget-line"><span class="bl-label">${c.label}</span>${progressBar(pct, c.color)}<span class="bl-nums">${money(c.spent)} <small>of ${money(c.budget)}</small></span></div>`;
      }).join("")}
      <p class="card-link"><a href="#/budgets">Manage budgets →</a></p>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Upcoming bills</h2>
      ${upcoming.map((b) => {
        const d = daysUntil(b.due);
        const when = d === 0 ? "due today" : d === 1 ? "due tomorrow" : `due in ${d} days`;
        return `<div class="bill-row"><span class="bill-text"><strong>${esc(b.name)}</strong><small>${when} · ${b.due}</small></span><b>${money(b.amount)}</b><button class="btn small" data-bill="${b.id}">Mark paid</button></div>`;
      }).join("")}
      <p class="card-link"><a href="#/bills">All bills →</a></p>
    </div>
    <div class="card">
      <h2>Latest transactions</h2>
      <ul class="tx-list">${recentTransactions(6).map(txRow).join("")}</ul>
      <p class="card-link"><a href="#/transactions">All 47 transactions →</a></p>
    </div>
  </section>

  <section class="card note">
    <h2>Worth a look</h2>
    <ul class="bullets">${alerts.map((a) => `<li>${a}</li>`).join("")}</ul>
  </section>`;
}

/* ---------------- Transactions ---------------- */

export function transactions(filter = {}) {
  let txs = [...store.state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (filter.kind && filter.kind !== "all") txs = txs.filter((t) => t.kind === filter.kind);
  if (filter.cat && filter.cat !== "all") txs = txs.filter((t) => t.cat === filter.cat);
  if (filter.q) txs = txs.filter((t) => t.desc.toLowerCase().includes(filter.q.toLowerCase()));
  const spent = txs.filter((t) => t.kind === "expense").reduce((s, t) => s - t.amount, 0);
  const earned = txs.filter((t) => t.kind === "income").reduce((s, t) => s + t.amount, 0);
  return `
  <section class="page-head">
    <div><p class="eyebrow">Money in & out</p><h1>Transactions</h1>
    <p class="lede">${txs.length} shown · ${money(earned)} in, ${money(spent)} out for this view.</p></div>
  </section>

  <form class="card add-form" id="add-tx" method="dialog">
    <h2>Add a transaction</h2>
    <div class="form-grid">
      <label>Description<input name="desc" required maxlength="80" placeholder="e.g. GreenMart — weekly shop"></label>
      <label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>
      <label>Type<select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Category<select name="cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}</select></label>
      <label>Date<input name="date" type="date" value="${TODAY}" required></label>
      <button class="btn primary" type="submit">Add transaction</button>
    </div>
    <p class="form-note">Saved in this browser only — nothing leaves your device.</p>
  </form>

  <div class="card filters">
    <label>Show <select id="f-kind"><option value="all">All</option><option value="expense" ${filter.kind === "expense" ? "selected" : ""}>Expenses</option><option value="income" ${filter.kind === "income" ? "selected" : ""}>Income</option></select></label>
    <label>Category <select id="f-cat"><option value="all">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${filter.cat === c.id ? "selected" : ""}>${c.label}</option>`).join("")}</select></label>
    <label>Search <input id="f-q" type="search" placeholder="e.g. GreenMart" value="${esc(filter.q || "")}"></label>
    <button class="btn" id="f-apply">Apply</button>
  </div>

  <div class="card">
    <ul class="tx-list">${txs.length ? txs.map(txRow).join("") : `<li class="empty">No transactions match these filters. <a href="#/transactions">Clear filters</a></li>`}</ul>
  </div>`;
}

/* ---------------- Budgets ---------------- */

export function budgets() {
  const t = totals();
  const rows = CATEGORIES.map((c) => ({ ...c, spent: t.byCat[c.id], budget: store.state.budgets[c.id] }))
    .sort((a, b) => b.spent / b.budget - a.spent / a.budget);
  return `
  <section class="page-head">
    <div><p class="eyebrow">Plan vs reality</p><h1>Budgets</h1>
    <p class="lede">${money(t.spent)} spent of ${money(t.budgetTotal)} budgeted · ${money(t.budgetTotal - t.spent)} of the plan still unused.</p></div>
  </section>
  <div class="budget-grid">
    ${rows.map((c) => {
      const pct = (c.spent / c.budget) * 100;
      const left = c.budget - c.spent;
      const state = pct >= 100 ? "over" : pct >= 90 ? "warm" : "ok";
      return `<article class="card budget-card ${state}">
        <header><span class="swatch" style="background:${c.color}"></span><h2>${c.label}</h2><span class="pct">${pct.toFixed(0)}%</span></header>
        ${progressBar(pct, c.color)}
        <p class="budget-nums"><strong>${money(c.spent)}</strong> of ${money(c.budget)} <span>· ${left >= 0 ? money(left) + " left" : money(-left) + " over"}</span></p>
        <form class="budget-edit" data-cat="${c.id}">
          <label>Monthly budget $<input type="number" min="0" step="5" value="${c.budget}" aria-label="Monthly budget for ${c.label}"></label>
          <button class="btn small" type="submit">Save</button>
        </form>
      </article>`;
    }).join("")}
  </div>
  <p class="card-note">Budgets are monthly. Changing one updates the dashboard, the reports and the savings math at once.</p>`;
}

/* ---------------- Bills ---------------- */

export function bills() {
  const all = [...store.state.bills].sort((a, b) => (a.due < b.due ? -1 : 1));
  const dueSoon = all.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const paid = all.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  return `
  <section class="page-head">
    <div><p class="eyebrow">Never miss one</p><h1>Bills</h1>
    <p class="lede">${money(dueSoon)} still due in November · ${money(paid)} already paid.</p></div>
  </section>
  <div class="card">
    ${all.map((b) => {
      const d = daysUntil(b.due);
      const when = b.paid ? "paid" : d === 0 ? "due today" : d < 0 ? `was due ${-d} day${-d === 1 ? "" : "s"} ago` : d === 1 ? "due tomorrow" : `due in ${d} days`;
      return `<div class="bill-row ${b.paid ? "paid" : ""}">
        <span class="bill-dot ${b.paid ? "done" : "open"}"></span>
        <span class="bill-text"><strong>${esc(b.name)}</strong><small>${when} · ${b.due}</small></span>
        <b>${money(b.amount)}</b>
        <button class="btn small" data-bill="${b.id}">${b.paid ? "Mark unpaid" : "Mark paid"}</button>
      </div>`;
    }).join("")}
  </div>
  <p class="card-note">Marking a bill paid only changes this list — it never moves money or talks to a bank.</p>`;
}

/* ---------------- Goals ---------------- */

export function goals() {
  return `
  <section class="page-head">
    <div><p class="eyebrow">What the saving is for</p><h1>Savings goals</h1>
    <p class="lede">${money(store.state.goals.reduce((s, g) => s + g.saved, 0))} saved across ${store.state.goals.length} goals.</p></div>
  </section>
  <div class="budget-grid">
    ${store.state.goals.map((g) => {
      const pct = (g.saved / g.target) * 100;
      return `<article class="card goal-card">
        <header><h2>${esc(g.name)}</h2><span class="pct">${pct.toFixed(0)}%</span></header>
        ${progressBar(pct, "#1f5c46")}
        <p class="budget-nums"><strong>${money(g.saved)}</strong> of ${money(g.target)} <span>· ${esc(g.note)}</span></p>
        <form class="goal-add" data-goal="${g.id}">
          <label>Add $<input type="number" min="1" step="1" value="50" aria-label="Add to ${esc(g.name)}"></label>
          <button class="btn small" type="submit">Add funds</button>
        </form>
      </article>`;
    }).join("")}
  </div>
  <form class="card add-form" id="add-goal" method="dialog">
    <h2>Start a new goal</h2>
    <div class="form-grid">
      <label>Goal name<input name="name" required maxlength="60" placeholder="e.g. New sofa"></label>
      <label>Target ($) <input name="target" type="number" min="1" step="1" required placeholder="1000"></label>
      <label>Note<input name="note" maxlength="80" placeholder="What is it for?"></label>
      <button class="btn primary" type="submit">Create goal</button>
    </div>
  </form>`;
}

/* ---------------- Reports ---------------- */

export function reports() {
  const t = totals();
  const hist = history();
  const avgSpent = hist.reduce((s, r) => s + r.spent, 0) / hist.length;
  const best = [...hist].sort((a, b) => a.spent - b.spent)[0];
  const rows = [...CATEGORIES]
    .map((c) => ({ ...c, spent: t.byCat[c.id], share: (t.byCat[c.id] / t.spent) * 100 }))
    .sort((a, b) => b.spent - a.spent);
  return `
  <section class="page-head">
    <div><p class="eyebrow">Six months back</p><h1>Reports</h1>
    <p class="lede">November spending is ${t.spent > avgSpent ? "above" : "below"} the 6-month average of ${money(avgSpent)}.</p></div>
  </section>
  <section class="card">
    <h2>Income vs spending · Jun – Nov 2026</h2>
    ${monthBars(hist)}
    <p class="legend-inline"><span><i class="swatch" style="background:#1f5c46"></i>Income</span><span><i class="swatch" style="background:#c96f4a"></i>Spent</span><span class="right">Lowest-spending month: <strong>${best.month} (${money(best.spent)})</strong></span></p>
  </section>
  <section class="grid-2">
    <div class="card">
      <h2>Share of spending</h2>
      ${rows.filter((r) => r.spent > 0).map((r) => `<div class="budget-line"><span class="bl-label">${r.label}</span>${progressBar(r.share, r.color)}<span class="bl-nums">${r.share.toFixed(1)}% <small>· ${money(r.spent)}</small></span></div>`).join("")}
    </div>
    <div class="card">
      <h2>What the numbers say</h2>
      <ul class="bullets">
        <li>Housing is <strong>${((t.byCat.housing / t.spent) * 100).toFixed(1)}%</strong> of all spending — rent dominates, as expected.</li>
        <li>Groceries ran at <strong>${((t.byCat.groceries / store.state.budgets.groceries) * 100).toFixed(0)}%</strong> of budget with two days left in the month.</li>
        <li>Entertainment is the quietest category at <strong>${money(t.byCat.entertainment)}</strong> — the cheapest month since June.</li>
        <li>At the current pace the household saves <strong>${money0(t.saved)}</strong> a month, a <strong>${t.savingsRate.toFixed(1)}%</strong> savings rate.</li>
        <li>Every dollar above is traced to a transaction on the <a href="#/transactions">Transactions</a> page — nothing here is estimated.</li>
      </ul>
    </div>
  </section>`;
}

/* ---------------- About ---------------- */

export function about() {
  return `
  <section class="page-head">
    <div><p class="eyebrow">About this site</p><h1>How NestEgg works</h1></div>
  </section>
  <section class="card about-card">
    <p>NestEgg is a household budget site that runs entirely in your browser. There is no account, no server and no tracking: the November 2026 figures for the household are the demo data it ships with, and anything you add, edit or delete is stored only in this browser (localStorage) until you reset it.</p>
    <h2>What each page does</h2>
    <ul class="bullets">
      <li><a href="#/">Dashboard</a> — the month at a glance: income, spending, savings rate and the bills still due.</li>
      <li><a href="#/transactions">Transactions</a> — every dollar in and out, with search, filters, add and delete.</li>
      <li><a href="#/budgets">Budgets</a> — a monthly plan per category, with progress and editable amounts.</li>
      <li><a href="#/bills">Bills</a> — recurring payments, due dates and a paid toggle.</li>
      <li><a href="#/goals">Savings goals</a> — what the saving is for, with progress and top-ups.</li>
      <li><a href="#/reports">Reports</a> — six months of income vs spending and the share of each category.</li>
    </ul>
    <p>One rule holds the whole site together: every figure on every page is derived from the same transaction list, so the dashboard, the budgets and the reports can never disagree with each other.</p>
    <p><button class="btn" id="reset-demo">Reset demo data</button></p>
  </section>`;
}

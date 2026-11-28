/* NestEgg — app boot and routing.
 * One job: read the hash, render the matching view, and wire the page's
 * controls (add/delete transactions, budgets, bills, goals, filters).
 * Hash routes: #/ #/transactions #/budgets #/bills #/goals #/reports #/about
 */

import { CATEGORIES, TODAY, store } from "./data.js";
import { about, bills, budgets, dashboard, goals, reports, transactions } from "./views.js";

const NAV = [
  ["#/", "Dashboard"],
  ["#/transactions", "Transactions"],
  ["#/budgets", "Budgets"],
  ["#/bills", "Bills"],
  ["#/goals", "Goals"],
  ["#/reports", "Reports"],
];

const viewEl = document.getElementById("view");

let txFilter = { kind: "all", cat: "all", q: "" };

function currentRoute() {
  const h = location.hash || "#/";
  const [path] = h.slice(1).split("?");
  const known = ["/", "/transactions", "/budgets", "/bills", "/goals", "/reports", "/about"];
  return known.includes(path) ? path : "/";
}

function render() {
  const route = currentRoute();
  let html = "";
  if (route === "/") html = dashboard();
  else if (route === "/transactions") html = transactions(txFilter);
  else if (route === "/budgets") html = budgets();
  else if (route === "/bills") html = bills();
  else if (route === "/goals") html = goals();
  else if (route === "/reports") html = reports();
  else if (route === "/about") html = about();
  viewEl.innerHTML = html;
  document.querySelectorAll("#topnav a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + route);
  });
  window.scrollTo(0, 0);
}

function rerenderKeepScroll() {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

viewEl.addEventListener("submit", (e) => {
  const form = e.target;
  if (form.id === "add-tx") {
    e.preventDefault();
    const fd = new FormData(form);
    const amount = Math.round(parseFloat(fd.get("amount")) * 100) / 100;
    if (!fd.get("desc") || !(amount > 0)) return;
    store.addTransaction({
      date: fd.get("date") || TODAY,
      desc: String(fd.get("desc")).trim(),
      amount: fd.get("kind") === "income" ? amount : -amount,
      kind: fd.get("kind"),
      cat: fd.get("kind") === "income" ? null : fd.get("cat"),
    });
    form.reset();
    rerenderKeepScroll();
  } else if (form.id === "add-goal") {
    e.preventDefault();
    const fd = new FormData(form);
    const target = Math.round(parseFloat(fd.get("target")) * 100) / 100;
    if (!fd.get("name") || !(target > 0)) return;
    store.addGoal({ name: String(fd.get("name")).trim(), target, note: String(fd.get("note") || "").trim() });
    rerenderKeepScroll();
  } else if (form.classList.contains("budget-edit")) {
    e.preventDefault();
    const input = form.querySelector("input");
    const amount = Math.round(parseFloat(input.value) * 100) / 100;
    if (amount >= 0) store.setBudget(form.dataset.cat, amount);
    rerenderKeepScroll();
  } else if (form.classList.contains("goal-add")) {
    e.preventDefault();
    const input = form.querySelector("input");
    const amount = Math.round(parseFloat(input.value) * 100) / 100;
    if (amount > 0) store.addToGoal(form.dataset.goal, amount);
    rerenderKeepScroll();
  }
});

viewEl.addEventListener("click", (e) => {
  const del = e.target.closest("[data-del]");
  if (del) {
    store.deleteTransaction(del.dataset.del);
    rerenderKeepScroll();
    return;
  }
  const bill = e.target.closest("[data-bill]");
  if (bill) {
    store.toggleBill(bill.dataset.bill);
    rerenderKeepScroll();
    return;
  }
  if (e.target.id === "f-apply") {
    txFilter = {
      kind: document.getElementById("f-kind").value,
      cat: document.getElementById("f-cat").value,
      q: document.getElementById("f-q").value.trim(),
    };
    render();
    return;
  }
  if (e.target.id === "reset-demo") {
    store.reset();
    render();
  }
});

viewEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.id === "f-q") {
    e.preventDefault();
    txFilter = {
      kind: document.getElementById("f-kind").value,
      cat: document.getElementById("f-cat").value,
      q: e.target.value.trim(),
    };
    render();
  }
});

store.load();
window.addEventListener("hashchange", render);
render();

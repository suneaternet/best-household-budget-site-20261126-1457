/* NestEgg — household budget data.
 * One job: the seed figures for November 2026 plus the store that loads,
 * saves and derives everything the views show. All money is USD.
 * "Today" is fixed to 2026-11-28 so the site renders the same every load.
 * Category spending is always derived from the transaction list, never
 * typed twice, so the dashboard, budgets and reports can never disagree.
 */

export const TODAY = "2026-11-28";
export const MONTH = "November 2026";
export const MONTH_KEY = "2026-11";

export const CATEGORIES = [
  { id: "housing", label: "Housing", color: "#1f5c46" },
  { id: "groceries", label: "Groceries", color: "#4d7c5f" },
  { id: "utilities", label: "Utilities", color: "#7a9e7e" },
  { id: "transport", label: "Transport", color: "#c96f4a" },
  { id: "dining", label: "Dining Out", color: "#d9a441" },
  { id: "entertainment", label: "Entertainment", color: "#8a6fb8" },
  { id: "health", label: "Health", color: "#4a90a4" },
  { id: "shopping", label: "Shopping", color: "#a44a6b" },
  { id: "kids", label: "Kids & Family", color: "#5b7fa6" },
  { id: "subscriptions", label: "Subscriptions", color: "#6b7a70" },
];

export const BUDGETS = {
  housing: 1850,
  groceries: 650,
  utilities: 320,
  transport: 320,
  dining: 300,
  entertainment: 150,
  health: 200,
  shopping: 250,
  kids: 320,
  subscriptions: 90,
};

export const SAVINGS_TARGET = 1000;

const SEED_TX = [
  // income
  { id: "t01", date: "2026-11-01", desc: "Salary — Maya (1st half)", amount: 1925, kind: "income", cat: null },
  { id: "t02", date: "2026-11-01", desc: "Salary — Jordan", amount: 2600, kind: "income", cat: null },
  { id: "t03", date: "2026-11-15", desc: "Salary — Maya (2nd half)", amount: 1925, kind: "income", cat: null },
  { id: "t04", date: "2026-11-20", desc: "Freelance — logo design", amount: 400, kind: "income", cat: null },
  // housing
  { id: "t05", date: "2026-11-01", desc: "Rent — Maple Court Apt 4B", amount: -1850, kind: "expense", cat: "housing" },
  // groceries
  { id: "t06", date: "2026-11-02", desc: "GreenMart — weekly shop", amount: -142.3, kind: "expense", cat: "groceries" },
  { id: "t07", date: "2026-11-06", desc: "GreenMart — top-up shop", amount: -98.45, kind: "expense", cat: "groceries" },
  { id: "t08", date: "2026-11-09", desc: "Corner Butcher & Deli", amount: -64.2, kind: "expense", cat: "groceries" },
  { id: "t09", date: "2026-11-13", desc: "GreenMart — weekly shop", amount: -128.75, kind: "expense", cat: "groceries" },
  { id: "t10", date: "2026-11-16", desc: "Farmers market", amount: -42.6, kind: "expense", cat: "groceries" },
  { id: "t11", date: "2026-11-20", desc: "GreenMart — weekly shop", amount: -96.1, kind: "expense", cat: "groceries" },
  { id: "t12", date: "2026-11-24", desc: "GreenMart — top-up shop", amount: -39.85, kind: "expense", cat: "groceries" },
  // utilities
  { id: "t13", date: "2026-11-03", desc: "City Power & Light", amount: -118.4, kind: "expense", cat: "utilities" },
  { id: "t14", date: "2026-11-05", desc: "Water & sewer", amount: -46.25, kind: "expense", cat: "utilities" },
  { id: "t15", date: "2026-11-12", desc: "Internet — Fiber 500", amount: -59, kind: "expense", cat: "utilities" },
  { id: "t16", date: "2026-11-18", desc: "Phone — 2 lines", amount: -84, kind: "expense", cat: "utilities" },
  // transport
  { id: "t17", date: "2026-11-02", desc: "Fuel — Shell", amount: -48.2, kind: "expense", cat: "transport" },
  { id: "t18", date: "2026-11-08", desc: "Fuel — Shell", amount: -45.6, kind: "expense", cat: "transport" },
  { id: "t19", date: "2026-11-11", desc: "Metro card top-up", amount: -60, kind: "expense", cat: "transport" },
  { id: "t20", date: "2026-11-15", desc: "Fuel — Shell", amount: -52.4, kind: "expense", cat: "transport" },
  { id: "t21", date: "2026-11-19", desc: "Parking — downtown", amount: -18, kind: "expense", cat: "transport" },
  { id: "t22", date: "2026-11-22", desc: "Fuel — Shell", amount: -44.75, kind: "expense", cat: "transport" },
  // dining out
  { id: "t23", date: "2026-11-04", desc: "Bella Italia — family dinner", amount: -86.4, kind: "expense", cat: "dining" },
  { id: "t24", date: "2026-11-07", desc: "Coffee — Blue Door Café", amount: -12.5, kind: "expense", cat: "dining" },
  { id: "t25", date: "2026-11-10", desc: "Lunch — Pho House", amount: -34.8, kind: "expense", cat: "dining" },
  { id: "t26", date: "2026-11-14", desc: "Takeout — Thai Orchid", amount: -42.15, kind: "expense", cat: "dining" },
  { id: "t27", date: "2026-11-17", desc: "Coffee — Blue Door Café", amount: -11.75, kind: "expense", cat: "dining" },
  { id: "t28", date: "2026-11-21", desc: "Sushi — Kaiyo", amount: -68.9, kind: "expense", cat: "dining" },
  { id: "t29", date: "2026-11-25", desc: "Pizza night — Mario's", amount: -28.6, kind: "expense", cat: "dining" },
  // entertainment
  { id: "t30", date: "2026-11-06", desc: "Movie night — Cineplex", amount: -38, kind: "expense", cat: "entertainment" },
  { id: "t31", date: "2026-11-15", desc: "Board game — Toy Chest", amount: -24.95, kind: "expense", cat: "entertainment" },
  { id: "t32", date: "2026-11-23", desc: "Streaming rental — film night", amount: -6.99, kind: "expense", cat: "entertainment" },
  // health
  { id: "t33", date: "2026-11-05", desc: "Pharmacy — CVS", amount: -32.4, kind: "expense", cat: "health" },
  { id: "t34", date: "2026-11-12", desc: "Dental checkup — Dr. Patel", amount: -85, kind: "expense", cat: "health" },
  { id: "t35", date: "2026-11-18", desc: "Gym membership", amount: -29, kind: "expense", cat: "health" },
  // shopping
  { id: "t36", date: "2026-11-08", desc: "Kids' shoes — FootZone", amount: -54.99, kind: "expense", cat: "shopping" },
  { id: "t37", date: "2026-11-13", desc: "Bookshelf — IKEA", amount: -89, kind: "expense", cat: "shopping" },
  { id: "t38", date: "2026-11-19", desc: "Clothing — H&M", amount: -62.4, kind: "expense", cat: "shopping" },
  // kids & family
  { id: "t39", date: "2026-11-03", desc: "After-school club — Leo", amount: -120, kind: "expense", cat: "kids" },
  { id: "t40", date: "2026-11-10", desc: "School lunch top-up", amount: -45, kind: "expense", cat: "kids" },
  { id: "t41", date: "2026-11-17", desc: "Birthday gift — Leo's friend", amount: -28.5, kind: "expense", cat: "kids" },
  { id: "t42", date: "2026-11-24", desc: "Tutoring — maths", amount: -60, kind: "expense", cat: "kids" },
  // subscriptions
  { id: "t43", date: "2026-11-01", desc: "StreamFlix", amount: -15.99, kind: "expense", cat: "subscriptions" },
  { id: "t44", date: "2026-11-01", desc: "MusicFlow", amount: -10.99, kind: "expense", cat: "subscriptions" },
  { id: "t45", date: "2026-11-07", desc: "Cloud storage 200 GB", amount: -2.99, kind: "expense", cat: "subscriptions" },
  { id: "t46", date: "2026-11-14", desc: "News — Daily Post", amount: -9.99, kind: "expense", cat: "subscriptions" },
  { id: "t47", date: "2026-11-21", desc: "Fitness app", amount: -12.99, kind: "expense", cat: "subscriptions" },
];

const SEED_BILLS = [
  { id: "b1", name: "Rent — Maple Court", amount: 1850, due: "2026-11-01", paid: true },
  { id: "b2", name: "City Power & Light", amount: 118.4, due: "2026-11-03", paid: true },
  { id: "b3", name: "StreamFlix", amount: 15.99, due: "2026-11-01", paid: true },
  { id: "b4", name: "Internet — Fiber 500", amount: 59, due: "2026-11-12", paid: true },
  { id: "b5", name: "Phone — 2 lines", amount: 84, due: "2026-11-18", paid: true },
  { id: "b6", name: "Gym membership", amount: 29, due: "2026-11-18", paid: true },
  { id: "b7", name: "Home insurance", amount: 96, due: "2026-11-28", paid: false },
  { id: "b8", name: "Credit card payment", amount: 420, due: "2026-11-30", paid: false },
];

const SEED_GOALS = [
  { id: "g1", name: "Emergency fund", saved: 8000, target: 10000, note: "4 months of essentials" },
  { id: "g2", name: "Family vacation — Bali", saved: 1200, target: 2500, note: "Flights + 7 nights, July 2027" },
  { id: "g3", name: "New car fund", saved: 3400, target: 12000, note: "Replace the 2014 hatchback" },
];

const MONTHLY_HISTORY = [
  { month: "Jun", income: 6850, spent: 4210 },
  { month: "Jul", income: 6850, spent: 3980 },
  { month: "Aug", income: 7150, spent: 4520 },
  { month: "Sep", income: 6850, spent: 4105 },
  { month: "Oct", income: 6850, spent: 3875 },
  { month: "Nov", income: 6850, spent: 4053.13 },
];

const KEY = "nestegg-v1";

function clone(x) {
  return JSON.parse(JSON.stringify(x));
}

function seed() {
  return {
    transactions: clone(SEED_TX),
    bills: clone(SEED_BILLS),
    goals: clone(SEED_GOALS),
    budgets: { ...BUDGETS },
  };
}

export const store = {
  state: seed(),

  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.transactions)) this.state = saved;
    } catch {
      /* corrupted storage: keep the seed figures */
    }
  },

  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.state));
    } catch {
      /* storage unavailable (private mode): session-only */
    }
  },

  reset() {
    this.state = seed();
    this.save();
  },

  addTransaction(tx) {
    const id = "t" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    this.state.transactions.push({ id, ...tx });
    this.save();
    return id;
  },

  deleteTransaction(id) {
    this.state.transactions = this.state.transactions.filter((t) => t.id !== id);
    this.save();
  },

  setBudget(cat, amount) {
    this.state.budgets[cat] = amount;
    this.save();
  },

  toggleBill(id) {
    const bill = this.state.bills.find((b) => b.id === id);
    if (bill) bill.paid = !bill.paid;
    this.save();
  },

  addToGoal(id, amount) {
    const goal = this.state.goals.find((g) => g.id === id);
    if (goal) goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    this.save();
  },

  addGoal(goal) {
    const id = "g" + Date.now().toString(36);
    this.state.goals.push({ id, saved: 0, ...goal });
    this.save();
    return id;
  },
};

/* ---- derived figures: every view reads these, never its own sums ---- */

export function money(n) {
  const sign = n < 0 ? "−" : "";
  return sign + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function totals() {
  const txs = store.state.transactions;
  const income = txs.filter((t) => t.kind === "income").reduce((s, t) => s + t.amount, 0);
  const spent = txs.filter((t) => t.kind === "expense").reduce((s, t) => s - t.amount, 0);
  const byCat = {};
  for (const c of CATEGORIES) byCat[c.id] = 0;
  for (const t of txs) {
    if (t.kind === "expense" && byCat[t.cat] !== undefined) byCat[t.cat] += -t.amount;
  }
  const budgetTotal = Object.values(store.state.budgets).reduce((s, v) => s + v, 0);
  return {
    income,
    spent,
    remaining: income - spent,
    byCat,
    budgetTotal,
    saved: SAVINGS_TARGET,
    savingsRate: income ? (SAVINGS_TARGET / income) * 100 : 0,
    leftToBudget: income - spent - SAVINGS_TARGET,
  };
}

export function history() {
  return MONTHLY_HISTORY;
}

export function recentTransactions(n) {
  return [...store.state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, n);
}

export function daysUntil(dateStr) {
  const ms = new Date(dateStr + "T00:00:00Z") - new Date(TODAY + "T00:00:00Z");
  return Math.round(ms / 86400000);
}

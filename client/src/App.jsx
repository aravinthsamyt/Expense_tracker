import React, { useEffect, useMemo, useState } from "react";
import { NavLink, Routes, Route, useNavigate } from "react-router-dom";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  WalletCards,
  Target,
  Settings,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Utensils,
  Car,
  ShoppingBag,
  House,
  HeartPulse,
  Plane,
  Briefcase,
  ChevronDown,
  Sun,
  Moon,
  Download,
  Trash2,
  Edit2,
  Check,
  Menu,
  X,
  LogOut,
  Wallet,
  TrendingUp,
  CalendarDays,
  Receipt,
  Repeat,
  Upload,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});
API.interceptors.request.use((c) => {
  const t = localStorage.getItem("pw-token");
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});
const defaults = [
  "Food",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Healthcare",
  "Education",
  "Bills",
  "Rent",
  "Travel",
  "Other",
  "Salary",
  "Freelancing",
  "Business",
  "Investments",
  "Gifts",
];
const icons = {
  Food: Utensils,
  Transportation: Car,
  Shopping: ShoppingBag,
  Rent: House,
  Healthcare: HeartPulse,
  Travel: Plane,
  Salary: Briefcase,
};
const colors = [
  "#a897f5",
  "#72c8b2",
  "#f2a874",
  "#f08383",
  "#82b4f0",
  "#e4a0d5",
  "#e9c66c",
];
const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);
const dateLabel = (s) =>
  new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const dateInputValue = (date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
const demoSeed = () => {
  const now = new Date(),
    day = (n) =>
      new Date(now.getFullYear(), now.getMonth(), n, 12).toISOString();
  return {
    transactions: [
      ["Salary credit", 72000, "income", "Salary", 1, "Bank transfer"],
      ["Apartment rent", 18000, "expense", "Rent", 2, "Bank transfer"],
      ["Groceries at Nature’s Basket", 2850, "expense", "Food", 4, "UPI"],
      ["Metro card recharge", 900, "expense", "Transportation", 6, "UPI"],
      [
        "Freelance design project",
        14500,
        "income",
        "Freelancing",
        8,
        "Bank transfer",
      ],
      ["Dinner at Olive Bistro", 2200, "expense", "Food", 9, "Credit card"],
      ["Running shoes", 4600, "expense", "Shopping", 11, "Credit card"],
      ["Electricity bill", 1850, "expense", "Bills", 13, "UPI"],
      ["Weekend movie", 780, "expense", "Entertainment", 15, "Credit card"],
    ].map(([title, amount, type, category, date, paymentMethod], i) => ({
      id: `demo-${i}`,
      _id: `demo-${i}`,
      title,
      amount,
      type,
      category,
      date: day(date),
      paymentMethod,
      notes: "Demo sample transaction",
    })),
    budgets: [
      {
        id: "demo-budget-1",
        _id: "demo-budget-1",
        name: "Everyday spending",
        category: "All categories",
        amount: 30000,
        month: now.toISOString().slice(0, 7),
      },
    ],
    goals: [
      {
        id: "demo-goal-1",
        _id: "demo-goal-1",
        name: "Japan trip",
        target: 150000,
        saved: 47000,
        targetDate: day(30),
      },
    ],
    categories: [],
  };
};
function App() {
  const [token, setToken] = useState(localStorage.getItem("pw-token")),
    [user, setUser] = useState(
      JSON.parse(localStorage.getItem("pw-user") || "null"),
    ),
    [page, setPage] = useState("Overview"),
    [dark, setDark] = useState(false),
    [transactions, setTransactions] = useState([]),
    [budgets, setBudgets] = useState([]),
    [goals, setGoals] = useState([]),
    [categoryList, setCategoryList] = useState([]),
    [modal, setModal] = useState(false),
    [edit, setEdit] = useState(null),
    [search, setSearch] = useState(""),
    [startDate, setStartDate] = useState(
      () => `${dateInputValue(new Date()).slice(0, 7)}-01`,
    ),
    [endDate, setEndDate] = useState(() => dateInputValue(new Date())),
    [mobile, setMobile] = useState(false),
    [profile, setProfile] = useState(false);
  const navigate = useNavigate();
  const demo = token === "pennywise-demo";
  const load = async () => {
    if (demo) {
      let d;
      try {
        d = JSON.parse(localStorage.getItem("pw-demo-store") || "null");
      } catch {}
      if (!d) {
        d = demoSeed();
        localStorage.setItem("pw-demo-store", JSON.stringify(d));
      }
      setTransactions(d.transactions || []);
      setBudgets(d.budgets || []);
      setGoals(d.goals || []);
      setCategoryList(d.categories || []);
      return;
    }
    try {
      const [t, b, g, c] = await Promise.all(
        ["transactions", "budgets", "goals", "categories"].map((x) =>
          API.get("/" + x),
        ),
      );
      setTransactions(t.data.data);
      setBudgets(b.data.data);
      setGoals(g.data.data);
      setCategoryList(c.data.data);
    } catch (e) {
      if (e.response?.status === 401) logout();
      else toast.error(e.response?.data?.message || "Could not load your data");
    }
  };
  useEffect(() => {
    if (token) load();
  }, [token]);
  function logout() {
    localStorage.removeItem("pw-token");
    localStorage.removeItem("pw-user");
    setToken(null);
    setUser(null);
  }
  const isInDateRange = (transaction) => {
    const date = new Date(transaction.date).toISOString().slice(0, 10);
    return (
      (!startDate || date >= startDate) &&
      (!endDate || date <= endDate)
    );
  };
  const searchQuery = search.trim().toLowerCase();
  const filtered = transactions.filter(
    (t) =>
      !searchQuery ||
      t.title.toLowerCase().includes(searchQuery) ||
      t.category.toLowerCase().includes(searchQuery),
  );
  const recentFiltered = filtered.filter(isInDateRange);
  const overviewTransactions = searchQuery ? filtered : recentFiltered;
  const dateFilteredTransactions = transactions.filter(isInDateRange);
  const income = dateFilteredTransactions
      .filter((t) => t.type === "income")
      .reduce((a, t) => a + t.amount, 0),
    expense = dateFilteredTransactions
      .filter((t) => t.type === "expense")
      .reduce((a, t) => a + t.amount, 0),
    balance = income - expense;
  const catData = Object.entries(
    dateFilteredTransactions
      .filter((t) => t.type === "expense")
      .reduce(
        (a, t) => ((a[t.category] = (a[t.category] || 0) + t.amount), a),
        {},
      ),
  ).map(([name, value]) => ({ name, value }));
  const trendMonths = [];
  if (startDate && endDate) {
    const month = new Date(`${startDate.slice(0, 7)}-01T00:00:00`);
    const lastMonth = new Date(`${endDate.slice(0, 7)}-01T00:00:00`);
    while (month <= lastMonth) {
      trendMonths.push(
        `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`,
      );
      month.setMonth(month.getMonth() + 1);
    }
  } else {
    trendMonths.push(
      ...new Set(
        dateFilteredTransactions.map((t) =>
          new Date(t.date).toISOString().slice(0, 7),
        ),
      ),
    );
    trendMonths.sort();
  }
  const showYear = trendMonths.some(
    (month) => month.slice(0, 4) !== trendMonths[0]?.slice(0, 4),
  );
  const trend = trendMonths.map((month) => {
    const xs = dateFilteredTransactions.filter(
      (t) => new Date(t.date).toISOString().slice(0, 7) === month,
    );
    const [year, monthNumber] = month.split("-").map(Number);
    return {
      name: new Date(year, monthNumber - 1, 1).toLocaleString("en", {
        month: "short",
        year: showYear ? "2-digit" : undefined,
      }),
      income: xs
        .filter((t) => t.type === "income")
        .reduce((a, t) => a + t.amount, 0),
      expense: xs
        .filter((t) => t.type === "expense")
        .reduce((a, t) => a + t.amount, 0),
    };
  });
  async function saveTransaction(obj) {
    try {
      const { isNewCategory, ...transaction } = obj;
      if (demo) {
        const d = JSON.parse(localStorage.getItem("pw-demo-store") || "{}"),
          rows = d.transactions || [];
        if (isNewCategory) {
          const categories = d.categories || [];
          if (
            !categories.some(
              (category) =>
                category.name.toLowerCase() ===
                  transaction.category.toLowerCase() &&
                category.type === transaction.type,
            )
          ) {
            const id = `demo-${Date.now()}`;
            categories.push({
              id,
              _id: id,
              name: transaction.category,
              type: transaction.type,
            });
          }
          d.categories = categories;
          setCategoryList(categories);
        }
        if (edit)
          d.transactions = rows.map((x) =>
            x._id === edit._id ? { ...x, ...transaction } : x,
          );
        else {
          const id = `demo-${Date.now()}`;
          d.transactions = [{ ...transaction, id, _id: id }, ...rows];
        }
        localStorage.setItem("pw-demo-store", JSON.stringify(d));
      } else {
        const categoryExists = categoryList.some(
          (category) =>
            category.name.toLowerCase() ===
              transaction.category.toLowerCase() &&
            category.type === transaction.type,
        );
        if (isNewCategory && !categoryExists) {
          const result = await API.post("/categories", {
            name: transaction.category,
            type: transaction.type,
          });
          setCategoryList((current) => [...current, result.data.data]);
        }
        if (edit) await API.patch(`/transactions/${edit._id}`, transaction);
        else await API.post("/transactions", transaction);
      }
      toast.success(edit ? "Transaction updated" : "Transaction added");
      setModal(false);
      setEdit(null);
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not save transaction");
    }
  }
  async function remove(path, id) {
    if (!confirm("Delete this item?")) return;
    try {
      if (demo) {
        const d = JSON.parse(localStorage.getItem("pw-demo-store") || "{}");
        d[path] = (d[path] || []).filter((x) => (x._id || x.id) !== id);
        localStorage.setItem("pw-demo-store", JSON.stringify(d));
      } else await API.delete(`/${path}/${id}`);
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error("Could not delete item");
    }
  }
  if (!token)
    return (
      <Auth
        onLogin={(t, u) => {
          localStorage.setItem("pw-token", t);
          localStorage.setItem("pw-user", JSON.stringify(u));
          setToken(t);
          setUser(u);
        }}
      />
    );
  const nav = [
    ["Overview", LayoutDashboard],
    ["Transactions", ArrowLeftRight],
    ["Analytics", ChartNoAxesCombined],
    ["Budgets", WalletCards],
    ["Savings goals", Target],
    ["Recurring", Repeat],
  ];
  const add = () => {
    setEdit(null);
    setModal(true);
  };
  return (
    <div className={dark ? "app dark" : "app"}>
      <aside className={mobile ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <div className="brandmark">
            <Wallet size={19} />
          </div>
          <span>PennyWise</span>
          <button className="mobile-x" onClick={() => setMobile(false)}>
            <X size={18} />
          </button>
        </div>
        <div className="workspace">
          PERSONAL SPACE <ChevronDown size={13} />
        </div>
        <div className="nav-label">MENU</div>
        <nav>
          {nav.map(([n, I]) => (
            <button
              className={"nav-item " + (page === n ? "active" : "")}
              key={n}
              onClick={() => {
                setPage(n);
                setMobile(false);
              }}
            >
              <I size={17} />
              <span>{n}</span>
              {n === "Transactions" && (
                <span className="nav-count">{transactions.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="nav-label tools-label">PREFERENCES</div>
        <button className="nav-item" onClick={() => setProfile(true)}>
          <Settings size={17} />
          <span>Settings</span>
        </button>
        <div className="side-bottom">
          <div className="upgrade">
            <div className="upgrade-icon">
              <TrendingUp size={18} />
            </div>
            <b>
              Your money,
              <br />
              in good shape.
            </b>
            <span>Every small habit adds up.</span>
            <div className="sparkline">⌁ ⌁ ⌁ ⌁ ⌁ ⌁</div>
          </div>
          <div className="user-row">
            <div className="avatar">
              {(user?.name || "U").slice(0, 1).toUpperCase()}
            </div>
            <div className="user-meta">
              <b>{user?.name || "Account"}</b>
              <span>{user?.email}</span>
            </div>
            <button onClick={logout} title="Log out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="head-left">
            <button className="mobile-menu" onClick={() => setMobile(true)}>
              <Menu />
            </button>
            <div>
              <div className="eyebrow">YOUR FINANCIAL OVERVIEW</div>
              <h1>
                {page === "Overview" ? "Good morning" : page}
                <span className="greeting">
                  , {user?.name?.split(" ")[0] || "there"} <span>✦</span>
                </span>
              </h1>
            </div>
          </div>
          <div className="top-actions">
            <label className="search">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search anything..."
              />
              <kbd>⌘ K</kbd>
            </label>
            <button
              className="icon-button"
              onClick={() => setDark(!dark)}
              title="Toggle theme"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="icon-button notification" title="Notifications">
              <Bell size={18} />
              <i />
            </button>
            <div className="top-avatar">
              {(user?.name || "U").slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>
        <div className="content">
          {page === "Overview" && (
            <>
              <div className="welcome-row">
                <div>
                  <h2>Here’s your money story.</h2>
                  <p>Choose a date range to view your financial activity.</p>
                </div>
                <div className="welcome-tools">
                  <div className="date-range">
                    <CalendarDays size={15} />
                    <label>
                      From
                      <input
                        type="date"
                        aria-label="Start date"
                        value={startDate}
                        max={endDate || undefined}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    </label>
                    <label>
                      To
                      <input
                        type="date"
                        aria-label="End date"
                        value={endDate}
                        min={startDate || undefined}
                        onChange={(e) => setEndDate(e.target.value)}
                      />
                    </label>
                  </div>
                  <button className="primary" onClick={add}>
                    <Plus size={16} /> Add transaction
                  </button>
                </div>
              </div>
              <div className="stat-grid">
                <Stat
                  label="TOTAL BALANCE"
                  amount={money(balance)}
                  delta="Within selected dates"
                  icon={Wallet}
                  color="purple"
                  featured
                />
                <Stat
                  label="INCOME"
                  amount={money(income)}
                  delta="Within selected dates"
                  icon={ArrowDownRight}
                  color="green"
                />
                <Stat
                  label="EXPENSES"
                  amount={money(expense)}
                  delta="Within selected dates"
                  icon={ArrowUpRight}
                  color="orange"
                />
                <Stat
                  label="SAVINGS RATE"
                  amount={
                    income
                      ? `${Math.max(0, Math.round(((income - expense) / income) * 100))}%`
                      : "—"
                  }
                  delta="Within selected dates"
                  icon={TrendingUp}
                  color="blue"
                />
              </div>
              <div className="dashboard-grid">
                <section className="panel chart-panel">
                  <div className="panel-head">
                    <div>
                      <h3>Income vs. expenses</h3>
                      <p>See how your money moves over time</p>
                    </div>
                    <span className="select-small">Selected date range</span>
                  </div>
                  <div className="chart-legend">
                    <span>
                      <i className="dot income-dot" />
                      Income
                    </span>
                    <span>
                      <i className="dot expense-dot" />
                      Expenses
                    </span>
                  </div>
                  <div className="chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={trend}
                        margin={{ left: -20, right: 8, top: 12, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="in" x1="0" y1="0" x2="0" y2="1">
                            <stop
                              offset="0%"
                              stopColor="#8e7cf2"
                              stopOpacity={0.22}
                            />
                            <stop
                              offset="100%"
                              stopColor="#8e7cf2"
                              stopOpacity={0}
                            />
                          </linearGradient>
                          <linearGradient id="out" x1="0" y1="0" x2="0" y2="1">
                            <stop
                              offset="0%"
                              stopColor="#e4a076"
                              stopOpacity={0.18}
                            />
                            <stop
                              offset="100%"
                              stopColor="#e4a076"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          vertical={false}
                          stroke="#ededf3"
                          strokeDasharray="4 5"
                        />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12, fill: "#9b9baa" }}
                          dy={12}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11, fill: "#a3a3b1" }}
                          tickFormatter={(v) =>
                            v >= 1000 ? `${v / 1000}k` : v
                          }
                        />
                        <Tooltip
                          formatter={(v) => money(v)}
                          contentStyle={{
                            border: "1px solid #efeff4",
                            borderRadius: 12,
                            fontSize: 12,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="income"
                          stroke="#8c7bf2"
                          strokeWidth={2.5}
                          fill="url(#in)"
                        />
                        <Area
                          type="monotone"
                          dataKey="expense"
                          stroke="#e5a176"
                          strokeWidth={2.5}
                          fill="url(#out)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </section>
                <section className="panel category-panel">
                  <div className="panel-head">
                    <div>
                      <h3>Spending breakdown</h3>
                      <p>Where your money goes</p>
                    </div>
                    <button className="more">
                      <MoreHorizontal />
                    </button>
                  </div>
                  {catData.length ? (
                    <>
                      <div className="donut-wrap">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={catData}
                              dataKey="value"
                              innerRadius={68}
                              outerRadius={91}
                              paddingAngle={3}
                              stroke="none"
                            >
                              {catData.map((x, i) => (
                                <Cell
                                  key={x.name}
                                  fill={colors[i % colors.length]}
                                />
                              ))}
                            </Pie>
                            <Tooltip formatter={(v) => money(v)} />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="donut-label">
                          <b>{money(expense)}</b>
                          <span>Total spent</span>
                        </div>
                      </div>
                      <div className="category-legend">
                        {catData.slice(0, 4).map((x, i) => (
                          <div key={x.name}>
                            <span>
                              <i
                                className="dot"
                                style={{
                                  background: colors[i % colors.length],
                                }}
                              />
                              {x.name}
                            </span>
                            <b>{money(x.value)}</b>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <Empty text="Add expenses to see your spending breakdown." />
                  )}
                </section>
              </div>
              <div className="lower-grid">
                <section className="panel recent-panel">
                  <div className="panel-head">
                    <div>
                      <h3>
                        {searchQuery ? "Search results" : "Recent transactions"}
                      </h3>
                      <p>
                        {searchQuery
                          ? `${overviewTransactions.length} matching transactions`
                          : "Your latest money moves"}
                      </p>
                    </div>
                    <button
                      className="text-link"
                      onClick={() => setPage("Transactions")}
                    >
                      View all <ArrowUpRight size={14} />
                    </button>
                  </div>
                  <Transactions
                    rows={overviewTransactions}
                    onEdit={(t) => {
                      setEdit(t);
                      setModal(true);
                    }}
                    onDelete={(id) => remove("transactions", id)}
                    scrollable={overviewTransactions.length > 5}
                    emptyText={
                      searchQuery
                        ? "No transactions match your search."
                        : undefined
                    }
                  />
                </section>
                <section className="panel insight-panel">
                  <div className="panel-head">
                    <div>
                      <div className="insight-label">
                        <span>✦</span> MONEY NOTE
                      </div>
                      <h3>A little perspective</h3>
                    </div>
                    <div className="insight-badge">INSIGHT</div>
                  </div>
                  {expense ? (
                    <div className="insight-copy">
                      <div className="insight-art">✦</div>
                      <p>
                        You’ve recorded <b>{money(expense)}</b> in expenses so
                        far. Add transactions consistently to uncover useful
                        patterns in your spending.
                      </p>
                      <span>Based on your recorded transactions</span>
                    </div>
                  ) : (
                    <Empty text="Your insights will appear as you add transactions." />
                  )}
                </section>
              </div>
            </>
          )}
          {page === "Transactions" && (
            <section className="panel page-panel">
              <div className="panel-head">
                <div>
                  <h3>All transactions</h3>
                  <p>Manage your income and spending</p>
                </div>
                <div className="row-tools">
                  <button
                    className="soft-button"
                    onClick={() => exportCsv(filtered)}
                  >
                    <Download size={15} /> Export CSV
                  </button>
                  <button className="primary" onClick={add}>
                    <Plus size={16} /> Add transaction
                  </button>
                </div>
              </div>
              <Transactions
                rows={filtered}
                onEdit={(t) => {
                  setEdit(t);
                  setModal(true);
                }}
                onDelete={(id) => remove("transactions", id)}
                full
              />
            </section>
          )}
          {page === "Analytics" && (
            <div className="analytics-grid">
              <section className="panel chart-panel wide">
                <div className="panel-head">
                  <div>
                    <h3>Cash flow</h3>
                    <p>Monthly income and expenses based on your records</p>
                  </div>
                  <button
                    className="soft-button"
                    onClick={() => exportCsv(transactions)}
                  >
                    <Download size={15} /> Export report
                  </button>
                </div>
                <div className="chart tall">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={trend}>
                      <CartesianGrid
                        vertical={false}
                        stroke="#ededf3"
                        strokeDasharray="4 5"
                      />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip formatter={(v) => money(v)} />
                      <Bar
                        dataKey="income"
                        fill="#8c7bf2"
                        radius={[5, 5, 0, 0]}
                      />
                      <Bar
                        dataKey="expense"
                        fill="#e5a176"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
              <section className="panel">
                <h3>Recorded totals</h3>
                <div className="analytics-total">
                  <span>Income</span>
                  <b className="positive">{money(income)}</b>
                </div>
                <div className="analytics-total">
                  <span>Expenses</span>
                  <b>{money(expense)}</b>
                </div>
                <div className="analytics-total">
                  <span>Net savings</span>
                  <b>{money(balance)}</b>
                </div>
                <div className="analytics-total">
                  <span>Transactions</span>
                  <b>{transactions.length}</b>
                </div>
              </section>
            </div>
          )}
          {page === "Budgets" && (
            <Collection
              title="Monthly budgets"
              subtitle="Set spending limits that work for you."
              rows={budgets}
              onAdd={async () => {
                const name = prompt("Budget name");
                if (!name) return;
                const amount = Number(prompt("Monthly limit (INR)"));
                if (!amount) return;
                try {
                  const item = {
                    name,
                    amount,
                    month: new Date().toISOString().slice(0, 7),
                  };
                  if (demo) {
                    const d = JSON.parse(
                        localStorage.getItem("pw-demo-store") || "{}",
                      ),
                      id = `demo-${Date.now()}`;
                    d.budgets = [
                      { ...item, id, _id: id },
                      ...(d.budgets || []),
                    ];
                    localStorage.setItem("pw-demo-store", JSON.stringify(d));
                  } else await API.post("/budgets", item);
                  load();
                } catch {
                  toast.error("Could not create budget");
                }
              }}
              onDelete={(id) => remove("budgets", id)}
              type="budget"
              transactions={transactions}
            />
          )}
          {page === "Savings goals" && (
            <Collection
              title="Savings goals"
              subtitle="Small steps, meaningful milestones."
              rows={goals}
              onAdd={async () => {
                const name = prompt("Goal name"),
                  target = Number(prompt("Target amount (INR)"));
                if (!name || !target) return;
                try {
                  if (demo) {
                    const d = JSON.parse(
                        localStorage.getItem("pw-demo-store") || "{}",
                      ),
                      id = `demo-${Date.now()}`;
                    d.goals = [
                      { name, target, saved: 0, id, _id: id },
                      ...(d.goals || []),
                    ];
                    localStorage.setItem("pw-demo-store", JSON.stringify(d));
                  } else await API.post("/goals", { name, target });
                  load();
                } catch {
                  toast.error("Could not create goal");
                }
              }}
              onDelete={(id) => remove("goals", id)}
              type="goal"
            />
          )}
          {page === "Recurring" && (
            <Collection
              title="Recurring transactions"
              subtitle="Keep track of regular income and bills."
              rows={[]}
              onAdd={() =>
                toast("Recurring templates can be added from the API for now.")
              }
              type="recurring"
            />
          )}
        </div>
      </main>
      {modal && (
        <TransactionModal
          initial={edit}
          categories={categoryList}
          onClose={() => {
            setModal(false);
            setEdit(null);
          }}
          onSave={saveTransaction}
        />
      )}
      {profile && (
        <Profile
          user={user}
          onClose={() => setProfile(false)}
          onSave={async (patch) => {
            try {
              let updated;
              if (demo) updated = { ...user, ...patch };
              else {
                const r = await API.patch("/profile", patch);
                updated = r.data.user;
              }
              setUser(updated);
              localStorage.setItem("pw-user", JSON.stringify(updated));
              toast.success("Settings saved");
              setProfile(false);
            } catch {
              toast.error("Could not update settings");
            }
          }}
        />
      )}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: 12,
            background: dark ? "#272535" : "#fff",
            color: dark ? "#fff" : "#29283a",
          },
        }}
      />
    </div>
  );
}
function Stat({ label, amount, delta, icon: I, color, featured = false }) {
  return (
    <div className={"stat-card" + (featured ? " featured-stat" : "")}>
      <div className="stat-top">
        <span>{label}</span>
        <div className={"stat-icon " + color}>
          <I size={17} />
        </div>
      </div>
      <b className="stat-amount">{amount}</b>
      <div className="stat-foot">
        <span className="stat-delta">{delta}</span>
        <span className="stat-spark">⌁⌁⌁</span>
      </div>
    </div>
  );
}
function Empty({ text }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Receipt size={19} />
      </div>
      <p>{text}</p>
    </div>
  );
}
function Transactions({
  rows,
  onEdit,
  onDelete,
  full = false,
  scrollable = false,
  emptyText = "No transactions yet. Add one to start building your money story.",
}) {
  return rows.length ? (
    <div
      className={
        "table-wrap" + (scrollable ? " recent-transactions-scroll" : "")
      }
    >
      <table>
        <thead>
          <tr>
            <th>TRANSACTION</th>
            <th>CATEGORY</th>
            <th>DATE</th>
            <th>PAYMENT</th>
            <th className="right">AMOUNT</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => {
            const I = icons[t.category] || Receipt;
            return (
              <tr key={t._id}>
                <td>
                  <div className="transaction-name">
                    <span
                      className={
                        "tx-icon " + (t.type === "income" ? "tx-income" : "")
                      }
                    >
                      <I size={16} />
                    </span>
                    <div>
                      <b>{t.title}</b>
                      <small>{t.notes || t.type}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="category-pill">{t.category}</span>
                </td>
                <td>{dateLabel(t.date)}</td>
                <td>{t.paymentMethod || "UPI"}</td>
                <td
                  className={
                    "right amount " + (t.type === "income" ? "positive" : "")
                  }
                >
                  {t.type === "income" ? "+" : "−"}
                  {money(t.amount)}
                </td>
                <td>
                  <div className="row-actions">
                    <button onClick={() => onEdit(t)} title="Edit">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => onDelete(t._id)} title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty text={emptyText} />
  );
}
function Collection({
  title,
  subtitle,
  rows,
  onAdd,
  onDelete,
  type,
  transactions = [],
}) {
  const spending = (cat) =>
    transactions
      .filter(
        (t) =>
          t.type === "expense" &&
          (!cat || cat === "All categories" || t.category === cat),
      )
      .reduce((a, t) => a + t.amount, 0);
  return (
    <section className="panel page-panel">
      <div className="panel-head">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        <button className="primary" onClick={onAdd}>
          <Plus size={16} /> Add{" "}
          {type === "goal" ? "goal" : type === "budget" ? "budget" : "template"}
        </button>
      </div>
      {rows.length ? (
        <div className="collection-grid">
          {rows.map((r) => {
            const used =
                type === "budget" ? spending(r.category) : r.saved || 0,
              max = type === "budget" ? r.amount : r.target,
              pct = Math.min(100, Math.round((used / max) * 100));
            return (
              <div className="collection-card" key={r._id}>
                <div className="collection-top">
                  <div className="stat-icon purple">
                    <Target size={18} />
                  </div>
                  <button className="more" onClick={() => onDelete(r._id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
                <h3>{r.name}</h3>
                <p>
                  {type === "budget"
                    ? r.category || "All categories"
                    : "Target " + money(r.target)}
                </p>
                <div className="progress-line">
                  <i style={{ width: pct + "%" }} />
                </div>
                <div className="progress-caption">
                  <b>
                    {money(used)} <span>of {money(max)}</span>
                  </b>
                  <strong>{pct}%</strong>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Empty
          text={
            type === "goal"
              ? "No goals yet. Give your savings a destination."
              : "No budgets yet. Set a monthly limit to stay on track."
          }
        />
      )}
    </section>
  );
}
function exportCsv(rows) {
  const csv = [
    "Title,Type,Category,Amount,Date,Payment method,Notes",
    ...rows.map((t) =>
      [
        t.title,
        t.type,
        t.category,
        t.amount,
        new Date(t.date).toISOString().slice(0, 10),
        t.paymentMethod || "",
        t.notes || "",
      ]
        .map((x) => '"' + String(x).replaceAll('"', '""') + '"')
        .join(","),
    ),
  ].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "pennywise-transactions.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
function TransactionModal({ initial, categories, onClose, onSave }) {
  const [customCategory, setCustomCategory] = useState("");
  const [form, setForm] = useState(
    initial
      ? { ...initial, date: new Date(initial.date).toISOString().slice(0, 10) }
      : {
          title: "",
          type: "expense",
          category: "Food",
          amount: "",
          date: new Date().toISOString().slice(0, 10),
          paymentMethod: "UPI",
          notes: "",
          tags: [],
        },
  );
  const set = (k, v) => setForm((current) => ({ ...current, [k]: v }));
  const cats = categories
    .filter((c) => c.type === form.type)
    .map((c) => c.name);
  const canSave =
    form.title.trim() &&
    Number.isFinite(Number(form.amount)) &&
    Number(form.amount) > 0 &&
    form.date &&
    (form.category !== "Other" || customCategory.trim());
  return (
    <div
      className="overlay"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            !form.title.trim() ||
            !Number(form.amount) ||
            Number(form.amount) <= 0
          )
            return toast.error("Enter a title and valid amount");
          const category = (
            form.category === "Other" ? customCategory : form.category
          ).trim();
          if (!category) return toast.error("Enter a category");
          onSave({
            ...form,
            category,
            isNewCategory: form.category === "Other",
            amount: Number(form.amount),
            tags:
              typeof form.tags === "string"
                ? form.tags
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean)
                : form.tags,
          });
        }}
      >
        <div className="modal-head">
          <div>
            <h2>{initial ? "Edit transaction" : "Add transaction"}</h2>
            <p>Keep your finances up to date.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="type-switch">
          <button
            type="button"
            className={form.type === "expense" ? "selected" : ""}
            onClick={() => {
              set("type", "expense");
              set("category", "Food");
              setCustomCategory("");
            }}
          >
            Expense
          </button>
          <button
            type="button"
            className={form.type === "income" ? "selected" : ""}
            onClick={() => {
              set("type", "income");
              set("category", "Salary");
              setCustomCategory("");
            }}
          >
            Income
          </button>
        </div>
        <label>
          Title
          <input
            autoFocus
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="e.g. Weekly groceries"
            required
            maxLength={100}
          />
        </label>
        <div className="form-two">
          <label>
            Amount
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={(e) => set("amount", e.target.value)}
              placeholder="0.00"
              required
            />
          </label>
          <label>
            Date
            <input
              type="date"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              required
            />
          </label>
        </div>
        <div className="form-two">
          <label>
            Category
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {[
                ...new Set([
                  ...defaults.filter((c) =>
                    form.type === "income"
                      ? [
                          "Salary",
                          "Freelancing",
                          "Business",
                          "Investments",
                          "Gifts",
                          "Other",
                        ].includes(c)
                      : ![
                          "Salary",
                          "Freelancing",
                          "Business",
                          "Investments",
                          "Gifts",
                        ].includes(c),
                  ),
                  ...cats,
                ]),
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Payment method
            <select
              value={form.paymentMethod}
              onChange={(e) => set("paymentMethod", e.target.value)}
            >
              {[
                "UPI",
                "Credit card",
                "Debit card",
                "Cash",
                "Bank transfer",
                "Other",
              ].map((c) => (
                <option>{c}</option>
              ))}
            </select>
          </label>
        </div>
        {form.category === "Other" && (
          <label>
            New category
            <input
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="Enter a category name"
              maxLength={80}
              required
            />
          </label>
        )}
        <label>
          Notes <span className="optional">Optional</span>
          <textarea
            value={form.notes || ""}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Add a note..."
            rows="2"
          />
        </label>
        <div className="modal-actions">
          <button type="button" className="soft-button" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="primary"
            disabled={!canSave}
            style={
              canSave
                ? undefined
                : { opacity: 0.55, cursor: "not-allowed", boxShadow: "none" }
            }
          >
            <Check size={15} />
            {initial ? "Save changes" : "Save transaction"}
          </button>
        </div>
      </form>
    </div>
  );
}
function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false),
    [form, setForm] = useState({ name: "", email: "", password: "" }),
    [busy, setBusy] = useState(false);
  const enterDemo = () =>
    onLogin("pennywise-demo", {
      id: "demo-user",
      name: "Alex Morgan",
      email: "demo@pennywise.app",
      currency: "INR",
    });
  return (
    <div className="auth-page">
      <div className="auth-side">
        <div className="brand">
          <div className="brandmark">
            <Wallet size={19} />
          </div>
          <span>PennyWise</span>
        </div>
        <div className="auth-art">
          <div className="auth-orb orb1" />
          <div className="auth-orb orb2" />
          <div className="auth-card">
            <span>YOUR BALANCE</span>
            <b>₹ 84,250</b>
            <div className="auth-card-bottom">
              <span>Monthly savings</span>
              <strong>+18.4%</strong>
            </div>
            <div className="auth-bars">
              {[30, 42, 36, 58, 52, 75, 64, 90, 77, 100].map((v, i) => (
                <i key={i} style={{ height: v + "%" }} />
              ))}
            </div>
          </div>
          <div className="floating-chip">
            ✦{" "}
            <span>
              Mindful money
              <br />
              <b>starts here</b>
            </span>
          </div>
        </div>
        <div className="auth-side-copy">
          <h2>
            Feel good about
            <br />
            your finances.
          </h2>
          <p>
            A little clarity can change everything.
            <br />
            Start your mindful money journey today.
          </p>
          <span>© 2025 PennyWise · Money, made mindful</span>
        </div>
      </div>
      <div className="auth-main">
        <div className="auth-form-wrap">
          <div className="eyebrow">A FRESH PERSPECTIVE ON PERSONAL FINANCE</div>
          <h1>{signup ? "Create your account" : "Welcome back"}</h1>
          <p className="auth-sub">
            {signup
              ? "Your mindful money journey starts here."
              : "Sign in to pick up where you left off."}
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                const r = await API.post(
                  "/auth/" + (signup ? "register" : "login"),
                  form,
                );
                onLogin(r.data.token, r.data.user);
                toast.success(
                  signup ? "Your account is ready" : "Welcome back",
                );
              } catch (e) {
                if (!e.response) {
                  toast.error(
                    "Cannot reach the API. Start the server and verify its MongoDB connection.",
                  );
                } else
                  toast.error(e.response?.data?.message || "Sign in failed");
              } finally {
                setBusy(false);
              }
            }}
          >
            {signup && (
              <label>
                Your name
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Morgan"
                  required
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                minLength="8"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 8 characters"
                required
              />
            </label>
            <button className="primary auth-submit" disabled={busy}>
              {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
              <ArrowUpRight size={16} />
            </button>
          </form>
          <div className="auth-toggle">
            {signup ? "Already have an account?" : "New to PennyWise?"}{" "}
            <button onClick={() => setSignup(!signup)}>
              {signup ? "Sign in" : "Create an account"}
            </button>
          </div>
          <button
            type="button"
            className="soft-button demo-button"
            onClick={enterDemo}
          >
            Explore with demo data
          </button>
          <div className="secure-note">
            <span>✧</span> Demo data stays in this browser and never reaches the
            API.
          </div>
        </div>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
function Profile({ user, onClose, onSave }) {
  const [name, setName] = useState(user?.name || ""),
    [currency, setCurrency] = useState(user?.currency || "INR");
  return (
    <div className="overlay">
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ name, currency });
        }}
      >
        <div className="modal-head">
          <div>
            <h2>Profile settings</h2>
            <p>Manage your account preferences.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <label>
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label>
          Email address
          <input value={user?.email || ""} disabled />
        </label>
        <label>
          Currency
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {["INR", "USD", "EUR", "GBP", "AUD", "CAD"].map((c) => (
              <option>{c}</option>
            ))}
          </select>
        </label>
        <div className="modal-actions">
          <button type="button" className="soft-button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary">
            <Check size={15} />
            Save settings
          </button>
        </div>
      </form>
    </div>
  );
}
export default App;
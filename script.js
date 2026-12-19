/* =====================================================================
   PERSONAL EXPENSE TRACKER - VANILLA JAVASCRIPT
   Beginner-friendly, thoroughly commented code.
   ===================================================================== */

// 1. CONSTANTS & CONFIGURATION
// Using 'const' for values that should not be reassigned.
const STORAGE_KEYS = {
  TRANSACTIONS: "fintrack_transactions",
  CURRENCY: "fintrack_currency",
  THEME: "fintrack_theme",
};

// Categories grouped in a JavaScript Object for easy lookup
const CATEGORIES = {
  income: ["Salary", "Business", "Gift", "Other Income"],
  expense: [
    "Food",
    "Transportation",
    "Education",
    "Shopping",
    "Entertainment",
    "Electricity",
    "Internet",
    "Healthcare",
    "Others",
  ],
};

// Colors used for the category donut chart
const CHART_COLORS = [
  "#ef4444",
  "#f59e0b",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#64748b",
];

// Locale mapping for Intl.NumberFormat currency display
const CURRENCY_LOCALES = {
  NGN: "en-NG",
  USD: "en-US",
  GBP: "en-GB",
  EUR: "de-DE",
};

// Sample fictional transactions loaded the very first time a user visits
const SAMPLE_TRANSACTIONS = [
  {
    id: "tx-sample-1",
    title: "Monthly Salary",
    type: "income",
    amount: 3200,
    category: "Salary",
    date: "2026-12-01",
    description: "December net salary deposit",
  },
  {
    id: "tx-sample-2",
    title: "Freelance Web Design",
    type: "income",
    amount: 650,
    category: "Business",
    date: "2026-12-08",
    description: "Portfolio website project",
  },
  {
    id: "tx-sample-3",
    title: "Supermarket Groceries",
    type: "expense",
    amount: 210.5,
    category: "Food",
    date: "2026-12-03",
    description: "Weekly food and household supplies",
  },
  {
    id: "tx-sample-4",
    title: "Electricity Bill",
    type: "expense",
    amount: 95,
    category: "Electricity",
    date: "2026-12-05",
    description: "Prepaid meter top-up",
  },
  {
    id: "tx-sample-5",
    title: "Fiber Internet",
    type: "expense",
    amount: 55,
    category: "Internet",
    date: "2026-12-07",
    description: "Monthly broadband subscription",
  },
  {
    id: "tx-sample-6",
    title: "Online JavaScript Course",
    type: "expense",
    amount: 120,
    category: "Education",
    date: "2026-11-22",
    description: "Frontend mastery workshop",
  },
  {
    id: "tx-sample-7",
    title: "Bus Pass & Fuel",
    type: "expense",
    amount: 140,
    category: "Transportation",
    date: "2026-11-15",
    description: "Commuting expenses for November",
  },
];

// 2. APPLICATION STATE (using 'let' because these values change)
let transactions = [];
let currentCurrency = "USD";
let currentTheme = "light";
let pendingConfirmAction = null; // Stores callback for the confirmation modal

// 3. DOM ELEMENT REFERENCES
const form = document.getElementById("transaction-form");
const editIdInput = document.getElementById("edit-id");
const formTitle = document.getElementById("form-title");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const titleInput = document.getElementById("tx-title");
const typeInput = document.getElementById("tx-type");
const amountInput = document.getElementById("tx-amount");
const categoryInput = document.getElementById("tx-category");
const dateInput = document.getElementById("tx-date");
const descInput = document.getElementById("tx-description");

const currencySelect = document.getElementById("currency-select");
const themeToggleBtn = document.getElementById("theme-toggle");
const mobileThemeToggleBtn = document.getElementById("mobile-theme-toggle");
const themeLabel = document.getElementById("theme-label");
const exportCsvBtn = document.getElementById("export-csv-btn");
const clearAllBtn = document.getElementById("clear-all-btn");

const searchInput = document.getElementById("search-input");
const filterType = document.getElementById("filter-type");
const filterCategory = document.getElementById("filter-category");
const filterDate = document.getElementById("filter-date");
const sortBy = document.getElementById("sort-by");
const resetFiltersBtn = document.getElementById("reset-filters-btn");

const tbody = document.getElementById("transaction-tbody");
const emptyState = document.getElementById("empty-state");

const modal = document.getElementById("confirm-modal");
const modalTitle = document.getElementById("modal-title");
const modalMessage = document.getElementById("modal-message");
const modalConfirm = document.getElementById("modal-confirm");
const modalCancel = document.getElementById("modal-cancel");

const menuToggle = document.getElementById("menu-toggle");
const sidebar = document.getElementById("sidebar");

// 4. LOCALSTORAGE HELPERS
function saveToStorage() {
  // JSON.stringify() converts our JavaScript array of objects into a string
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
}

function loadFromStorage() {
  const savedTx = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  const savedCurrency = localStorage.getItem(STORAGE_KEYS.CURRENCY);
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);

  if (savedTx) {
    // JSON.parse() converts the saved string back into a JavaScript array
    transactions = JSON.parse(savedTx);
  } else {
    // First visit: load sample transactions so the dashboard isn't empty
    transactions = [...SAMPLE_TRANSACTIONS];
    saveToStorage();
  }

  if (savedCurrency && CURRENCY_LOCALES[savedCurrency]) {
    currentCurrency = savedCurrency;
  }

  if (savedTheme === "dark" || savedTheme === "light") {
    currentTheme = savedTheme;
  }
}

// 5. CURRENCY FORMATTING (Intl.NumberFormat)
function formatCurrency(amount) {
  const locale = CURRENCY_LOCALES[currentCurrency] || "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currentCurrency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// 6. THEME MANAGEMENT
function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(STORAGE_KEYS.THEME, theme);

  const icon = theme === "dark" ? "☀️" : "🌙";
  document.querySelectorAll(".theme-icon").forEach((el) => {
    el.textContent = icon;
  });
  themeLabel.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";

  // Re-draw canvas charts so text colors match the new theme
  renderCharts();
}

// 7. CATEGORY DROPDOWNS
function populateFormCategories(selectedValue = "") {
  const selectedType = typeInput.value; // "income" or "expense"
  const options = CATEGORIES[selectedType] || [];

  // map() transforms each category name into an HTML <option> string
  categoryInput.innerHTML = options
    .map((cat) => `<option value="${cat}">${cat}</option>`)
    .join("");

  if (selectedValue && options.includes(selectedValue)) {
    categoryInput.value = selectedValue;
  }
}

function populateFilterCategories() {
  const allCategories = [...CATEGORIES.income, ...CATEGORIES.expense];
  filterCategory.innerHTML =
    `<option value="all">All Categories</option>` +
    allCategories.map((cat) => `<option value="${cat}">${cat}</option>`).join("");
}

// 8. TOAST NOTIFICATIONS
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  // Automatically remove notification after 3 seconds
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// 9. CONFIRMATION MODAL
function openConfirmModal(title, message, onConfirm) {
  modalTitle.textContent = title;
  modalMessage.textContent = message;
  pendingConfirmAction = onConfirm;
  modal.classList.remove("hidden");
}

function closeConfirmModal() {
  modal.classList.add("hidden");
  pendingConfirmAction = null;
}

// 10. FORM VALIDATION
function clearFormErrors() {
  document.querySelectorAll(".error-text").forEach((el) => (el.textContent = ""));
  document.querySelectorAll(".input-field").forEach((el) => el.classList.remove("invalid"));
}

function validateForm() {
  clearFormErrors();
  let isValid = true;

  if (!titleInput.value.trim()) {
    document.getElementById("err-title").textContent = "Please enter a transaction title.";
    titleInput.classList.add("invalid");
    isValid = false;
  }

  const parsedAmount = parseFloat(amountInput.value);
  if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    document.getElementById("err-amount").textContent = "Amount must be greater than zero.";
    amountInput.classList.add("invalid");
    isValid = false;
  }

  if (!categoryInput.value) {
    document.getElementById("err-category").textContent = "Please choose a category.";
    categoryInput.classList.add("invalid");
    isValid = false;
  }

  if (!dateInput.value) {
    document.getElementById("err-date").textContent = "Please select a valid date.";
    dateInput.classList.add("invalid");
    isValid = false;
  }

  return isValid;
}

// 11. FINANCIAL CALCULATIONS
function calculateSummary() {
  // filter() isolates income transactions; reduce() sums their amounts
  const incomeItems = transactions.filter((tx) => tx.type === "income");
  const totalIncome = incomeItems.reduce((sum, tx) => sum + tx.amount, 0);

  const expenseItems = transactions.filter((tx) => tx.type === "expense");
  const totalExpenses = expenseItems.reduce((sum, tx) => sum + tx.amount, 0);

  const balance = totalIncome - totalExpenses;
  const percentSpent = totalIncome > 0 ? Math.min((totalExpenses / totalIncome) * 100, 100) : 0;

  // Current month spending (matches YYYY-MM)
  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const monthlySpent = expenseItems
    .filter((tx) => tx.date.startsWith(currentMonthKey))
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Total expenses grouped by category using reduce()
  const expensesByCategory = expenseItems.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});

  // Total expenses grouped by month (YYYY-MM)
  const monthlyBreakdown = expenseItems.reduce((acc, tx) => {
    const month = tx.date.slice(0, 7);
    acc[month] = (acc[month] || 0) + tx.amount;
    return acc;
  }, {});

  return {
    totalIncome,
    totalExpenses,
    balance,
    percentSpent,
    incomeCount: incomeItems.length,
    expenseCount: expenseItems.length,
    totalCount: transactions.length,
    monthlySpent,
    expensesByCategory,
    monthlyBreakdown,
  };
}

// 12. RENDER DASHBOARD SUMMARY CARDS
function renderDashboard() {
  const stats = calculateSummary();

  document.getElementById("total-balance").textContent = formatCurrency(stats.balance);
  document.getElementById("total-income").textContent = formatCurrency(stats.totalIncome);
  document.getElementById("total-expenses").textContent = formatCurrency(stats.totalExpenses);
  document.getElementById("total-transactions").textContent = stats.totalCount;

  document.getElementById("income-count").textContent = `${stats.incomeCount} income record(s)`;
  document.getElementById("expense-count").textContent = `${stats.expenseCount} expense record(s)`;
  document.getElementById("monthly-spending-summary").textContent =
    `This month: ${formatCurrency(stats.monthlySpent)} spent`;

  const roundedPercent = Math.round(stats.percentSpent);
  document.getElementById("spent-percentage").textContent = `${roundedPercent}% of income spent`;
  document.getElementById("ratio-label").textContent = `${roundedPercent}%`;
  document.getElementById("spending-progress-bar").style.width = `${roundedPercent}%`;
}

// 13. FILTER, SORT & RENDER TRANSACTION TABLE
function getFilteredAndSortedTransactions() {
  const query = searchInput.value.trim().toLowerCase();
  const typeVal = filterType.value;
  const catVal = filterCategory.value;
  const dateVal = filterDate.value;
  const sortVal = sortBy.value;

  // Step 1: filter() applies all active filters
  const filtered = transactions.filter((tx) => {
    const matchesSearch = tx.title.toLowerCase().includes(query);
    const matchesType = typeVal === "all" || tx.type === typeVal;
    const matchesCategory = catVal === "all" || tx.category === catVal;
    const matchesDate = !dateVal || tx.date === dateVal;

    return matchesSearch && matchesType && matchesCategory && matchesDate;
  });

  // Step 2: sort() orders the filtered copy
  return filtered.sort((a, b) => {
    if (sortVal === "date-desc") return new Date(b.date) - new Date(a.date);
    if (sortVal === "date-asc") return new Date(a.date) - new Date(b.date);
    if (sortVal === "amount-desc") return b.amount - a.amount;
    if (sortVal === "amount-asc") return a.amount - b.amount;
    return 0;
  });
}

function renderTransactions() {
  const list = getFilteredAndSortedTransactions();

  if (list.length === 0) {
    tbody.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  // Template literals build each table row cleanly
  tbody.innerHTML = list
    .map((tx) => {
      const sign = tx.type === "income" ? "+" : "-";
      const amountClass = tx.type === "income" ? "text-income" : "text-expense";
      const badgeClass = tx.type === "income" ? "badge-income" : "badge-expense";

      return `
        <tr>
          <td>
            <strong>${escapeHtml(tx.title)}</strong>
            ${tx.description ? `<span class="tx-desc">${escapeHtml(tx.description)}</span>` : ""}
          </td>
          <td><span class="badge ${badgeClass}">${tx.type}</span></td>
          <td>${escapeHtml(tx.category)}</td>
          <td class="${amountClass}"><strong>${sign}${formatCurrency(tx.amount)}</strong></td>
          <td>${tx.date}</td>
          <td class="text-right">
            <div class="action-btns">
              <button class="btn btn-outline btn-sm" onclick="startEdit('${tx.id}')">Edit</button>
              <button class="btn btn-danger-outline btn-sm" onclick="requestDelete('${tx.id}')">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

// Helper to prevent XSS when displaying user-entered text
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// 14. CHARTS (PURE HTML CANVAS + CSS)
function renderCharts() {
  const stats = calculateSummary();
  drawIncomeExpenseChart(stats.totalIncome, stats.totalExpenses);
  drawCategoryChart(stats.expensesByCategory);
  renderMonthlyBreakdown(stats.monthlyBreakdown);
}

function drawIncomeExpenseChart(income, expenses) {
  const canvas = document.getElementById("incomeExpenseChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const textColor = currentTheme === "dark" ? "#f8fafc" : "#0f172a";
  const maxVal = Math.max(income, expenses, 1);
  const chartHeight = h - 60;
  const barWidth = 85;

  const incHeight = (income / maxVal) * chartHeight;
  const expHeight = (expenses / maxVal) * chartHeight;

  // Draw Income Bar
  ctx.fillStyle = "#10b981";
  ctx.beginPath();
  ctx.roundRect(w / 2 - barWidth - 20, h - 35 - incHeight, barWidth, incHeight, [8, 8, 0, 0]);
  ctx.fill();

  // Draw Expense Bar
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.roundRect(w / 2 + 20, h - 35 - expHeight, barWidth, expHeight, [8, 8, 0, 0]);
  ctx.fill();

  // Draw Labels
  ctx.fillStyle = textColor;
  ctx.font = "600 13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Income", w / 2 - barWidth / 2 - 20, h - 12);
  ctx.fillText("Expenses", w / 2 + barWidth / 2 + 20, h - 12);
  ctx.fillText(formatCurrency(income), w / 2 - barWidth / 2 - 20, Math.max(16, h - 42 - incHeight));
  ctx.fillText(formatCurrency(expenses), w / 2 + barWidth / 2 + 20, Math.max(16, h - 42 - expHeight));
}

function drawCategoryChart(expensesByCategory) {
  const canvas = document.getElementById("categoryChart");
  const legendEl = document.getElementById("category-legend");
  if (!canvas || !legendEl) return;

  const ctx = canvas.getContext("2d");
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = 90;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const entries = Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, val]) => sum + val, 0);

  if (total === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = currentTheme === "dark" ? "#1e293b" : "#e2e8f0";
    ctx.lineWidth = 28;
    ctx.stroke();
    legendEl.innerHTML = `<p class="muted">No expense data yet.</p>`;
    return;
  }

  let startAngle = -Math.PI / 2;
  entries.forEach(([category, amount], index) => {
    const sliceAngle = (amount / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
    ctx.strokeStyle = CHART_COLORS[index % CHART_COLORS.length];
    ctx.lineWidth = 30;
    ctx.stroke();
    startAngle += sliceAngle;
  });

  // Render Legend
  legendEl.innerHTML = entries
    .map(([category, amount], index) => {
      const color = CHART_COLORS[index % CHART_COLORS.length];
      return `
        <div class="legend-item">
          <span class="legend-label">
            <span class="legend-swatch" style="background:${color}"></span>
            ${escapeHtml(category)}
          </span>
          <strong>${formatCurrency(amount)}</strong>
        </div>
      `;
    })
    .join("");
}

function renderMonthlyBreakdown(monthlyBreakdown) {
  const container = document.getElementById("monthly-chart");
  const entries = Object.entries(monthlyBreakdown).sort((a, b) => b[0].localeCompare(a[0]));

  if (entries.length === 0) {
    container.innerHTML = `<p class="muted">Add expenses to view monthly breakdown.</p>`;
    return;
  }

  const maxAmount = Math.max(...entries.map(([, val]) => val), 1);

  container.innerHTML = entries
    .map(([month, amount]) => {
      const widthPercent = Math.round((amount / maxAmount) * 100);
      return `
        <div class="month-row">
          <span><strong>${month}</strong></span>
          <div class="month-bar-track">
            <div class="month-bar-fill" style="width: ${widthPercent}%;"></div>
          </div>
          <span class="text-right"><strong>${formatCurrency(amount)}</strong></span>
        </div>
      `;
    })
    .join("");
}

// 15. CRUD ACTIONS (ADD, EDIT, DELETE, CLEAR)
function resetForm() {
  form.reset();
  editIdInput.value = "";
  formTitle.textContent = "Add New Transaction";
  submitBtn.textContent = "Add Transaction";
  cancelEditBtn.classList.add("hidden");
  dateInput.value = new Date().toISOString().split("T")[0];
  populateFormCategories();
  clearFormErrors();
}

function handleFormSubmit(event) {
  event.preventDefault();
  if (!validateForm()) {
    showToast("Please fix the highlighted form errors.", "error");
    return;
  }

  const txData = {
    title: titleInput.value.trim(),
    type: typeInput.value,
    amount: parseFloat(amountInput.value),
    category: categoryInput.value,
    date: dateInput.value,
    description: descInput.value.trim(),
  };

  const editingId = editIdInput.value;

  if (editingId) {
    // Update existing transaction using map()
    transactions = transactions.map((tx) =>
      tx.id === editingId ? { ...tx, ...txData } : tx
    );
    showToast("Transaction updated successfully!", "success");
  } else {
    // Add new transaction using push()
    const newTransaction = {
      id: `tx-${Date.now()}`,
      ...txData,
    };
    transactions.push(newTransaction);
    showToast("Transaction added successfully!", "success");
  }

  saveToStorage();
  resetForm();
  renderAll();
}

// Exposed globally so inline table button clicks can call them
window.startEdit = function (id) {
  // find() locates the exact transaction object matching the ID
  const tx = transactions.find((item) => item.id === id);
  if (!tx) return;

  editIdInput.value = tx.id;
  titleInput.value = tx.title;
  typeInput.value = tx.type;
  populateFormCategories(tx.category);
  amountInput.value = tx.amount;
  dateInput.value = tx.date;
  descInput.value = tx.description || "";

  formTitle.textContent = "Edit Transaction";
  submitBtn.textContent = "Update Transaction";
  cancelEditBtn.classList.remove("hidden");

  document.getElementById("add-transaction").scrollIntoView({ behavior: "smooth" });
};

window.requestDelete = function (id) {
  const tx = transactions.find((item) => item.id === id);
  if (!tx) return;

  openConfirmModal(
    "Delete Transaction",
    `Are you sure you want to delete "${tx.title}"? This cannot be undone.`,
    () => {
      // filter() creates a new array without the deleted item
      transactions = transactions.filter((item) => item.id !== id);
      saveToStorage();
      renderAll();
      showToast("Transaction deleted.", "success");
    }
  );
};

// 16. EXPORT TO CSV
function exportTransactionsToCSV() {
  if (transactions.length === 0) {
    showToast("No transactions available to export.", "error");
    return;
  }

  const headers = ["ID", "Title", "Type", "Category", "Amount", "Date", "Description"];
  const rows = transactions.map((tx) => [
    tx.id,
    `"${tx.title.replace(/"/g, '""')}"`,
    tx.type,
    tx.category,
    tx.amount.toFixed(2),
    tx.date,
    `"${(tx.description || "").replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `expense-tracker-${new Date().toISOString().split("T")[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);

  showToast("CSV file downloaded!", "success");
}

// 17. MASTER RENDER FUNCTION
function renderAll() {
  renderDashboard();
  renderTransactions();
  renderCharts();
}

// 18. EVENT LISTENERS
function attachEventListeners() {
  form.addEventListener("submit", handleFormSubmit);
  typeInput.addEventListener("change", () => populateFormCategories());
  cancelEditBtn.addEventListener("click", resetForm);

  currencySelect.addEventListener("change", (e) => {
    currentCurrency = e.target.value;
    localStorage.setItem(STORAGE_KEYS.CURRENCY, currentCurrency);
    renderAll();
    showToast(`Currency display switched to ${currentCurrency}.`, "success");
  });

  themeToggleBtn.addEventListener("click", () => {
    applyTheme(currentTheme === "light" ? "dark" : "light");
  });

  mobileThemeToggleBtn.addEventListener("click", () => {
    applyTheme(currentTheme === "light" ? "dark" : "light");
  });

  exportCsvBtn.addEventListener("click", exportTransactionsToCSV);

  clearAllBtn.addEventListener("click", () => {
    openConfirmModal(
      "Clear All Transactions",
      "Are you sure you want to permanently delete ALL transaction records?",
      () => {
        transactions = [];
        saveToStorage();
        renderAll();
        showToast("All transactions cleared.", "success");
      }
    );
  });

  // Search, filter & sort listeners
  [searchInput, filterType, filterCategory, filterDate, sortBy].forEach((el) => {
    el.addEventListener("input", renderTransactions);
    el.addEventListener("change", renderTransactions);
  });

  resetFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    filterType.value = "all";
    filterCategory.value = "all";
    filterDate.value = "";
    sortBy.value = "date-desc";
    renderTransactions();
  });

  // Modal controls
  modalCancel.addEventListener("click", closeConfirmModal);
  modal.querySelector(".modal-backdrop").addEventListener("click", closeConfirmModal);
  modalConfirm.addEventListener("click", () => {
    if (typeof pendingConfirmAction === "function") {
      pendingConfirmAction();
    }
    closeConfirmModal();
  });

  // Mobile sidebar toggle
  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      sidebar.classList.remove("open");
    });
  });
}

// 19. INITIALIZE APPLICATION
function init() {
  loadFromStorage();
  currencySelect.value = currentCurrency;
  dateInput.value = new Date().toISOString().split("T")[0];
  populateFormCategories();
  populateFilterCategories();
  applyTheme(currentTheme);
  attachEventListeners();
  renderAll();
}

// Start the app when the DOM is ready
document.addEventListener("DOMContentLoaded", init);

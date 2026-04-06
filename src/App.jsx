import { useEffect, useReducer, useState } from "react";
import { motion } from "framer-motion";
import SummaryCard from "./components/SummaryCard";
import BalanceTrendChart from "./components/BalanceTrendChart";
import SpendingBreakdownChart from "./components/SpendingBreakdownChart";
import InsightsPanel from "./components/InsightsPanel";
import RolePickerModal from "./components/RolePickerModal";
import TransactionsSection from "./components/TransactionsSection";
import TransactionEditorModal from "./components/TransactionEditorModal";
import { OPENING_BALANCE, initialTransactions } from "./data/mockData";
import {
  createTransactionDraft,
  filterTransactions,
  formatCurrency,
  getAllCategories,
  getLargestExpense,
  getMonthlyComparison,
  getMonthlySeries,
  getSpendingBreakdown,
  getSummary,
} from "./utils/finance";
import { fadeUp, listStagger } from "./utils/motion";

const STORAGE_KEY = "zorvyn-finance-dashboard-v1";

const defaultFilters = {
  search: "",
  type: "all",
  category: "all",
  sortBy: "date-desc",
};

function createEditorState(overrides = {}) {
  return {
    open: false,
    mode: "add",
    targetId: null,
    draft: createTransactionDraft(),
    ...overrides,
  };
}

function readStoredState() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);

    if (!storedValue) {
      return null;
    }

    const parsedValue = JSON.parse(storedValue);

    return {
      role: parsedValue.role === "viewer" ? "viewer" : "admin",
      transactions: Array.isArray(parsedValue.transactions)
        ? parsedValue.transactions
        : null,
    };
  } catch {
    return null;
  }
}

function createInitialState() {
  const storedState = readStoredState();

  return {
    role: storedState?.role ?? "admin",
    transactions: storedState?.transactions ?? initialTransactions,
    filters: defaultFilters,
    editor: createEditorState(),
  };
}

function reducer(state, action) {
  switch (action.type) {
    case "set-role":
      return {
        ...state,
        role: action.payload,
        editor:
          action.payload === "viewer" ? createEditorState() : state.editor,
      };
    case "set-filter":
      return {
        ...state,
        filters: {
          ...state.filters,
          [action.payload.key]: action.payload.value,
        },
      };
    case "clear-filters":
      return {
        ...state,
        filters: defaultFilters,
      };
    case "toggle-category-filter":
      return {
        ...state,
        filters: {
          ...state.filters,
          category:
            state.filters.category === action.payload ? "all" : action.payload,
        },
      };
    case "open-add-editor":
      if (state.role !== "admin") {
        return state;
      }

      return {
        ...state,
        editor: createEditorState({
          open: true,
          mode: "add",
          draft: createTransactionDraft(),
        }),
      };
    case "open-edit-editor":
      if (state.role !== "admin") {
        return state;
      }

      return {
        ...state,
        editor: createEditorState({
          open: true,
          mode: "edit",
          targetId: action.payload.id,
          draft: createTransactionDraft(action.payload),
        }),
      };
    case "close-editor":
      return {
        ...state,
        editor: createEditorState(),
      };
    case "save-transaction": {
      const cleanedTransaction = {
        ...action.payload,
        description: action.payload.description.trim(),
        category: action.payload.category.trim(),
        note: action.payload.note.trim(),
        amount: Number(action.payload.amount),
      };

      const nextTransactions =
        state.editor.mode === "edit"
          ? state.transactions.map((transaction) =>
              transaction.id === state.editor.targetId
                ? { ...transaction, ...cleanedTransaction }
                : transaction,
            )
          : [
              {
                id: `txn-${Date.now()}`,
                ...cleanedTransaction,
              },
              ...state.transactions,
            ];

      return {
        ...state,
        transactions: nextTransactions,
        editor: createEditorState(),
      };
    }
    case "reset-demo":
      return {
        ...state,
        transactions: initialTransactions,
        filters: defaultFilters,
        editor: createEditorState(),
      };
    default:
      return state;
  }
}

function createInsights(summary, monthlySeries, spendingBreakdown, largestExpense) {
  const topCategory = spendingBreakdown[0];
  const monthlyComparison = getMonthlyComparison(monthlySeries);
  const latestMonth = monthlySeries[monthlySeries.length - 1];

  return [
    topCategory
      ? {
          title: "Highest spend",
          value: topCategory.category,
          detail: `${formatCurrency(topCategory.amount)} spent here so far, or ${Math.round(
            topCategory.share * 100,
          )}% of all expenses.`,
          tone: "warm",
        }
      : {
          title: "Highest spend",
          value: "No expenses yet",
          detail: "Add an expense transaction to surface category-level insights.",
          tone: "neutral",
        },
    monthlyComparison
      ? {
          title: "Month over month",
          value: `${monthlyComparison.current.label} vs ${monthlyComparison.previous.label}`,
          detail:
            monthlyComparison.expenseDelta <= 0
              ? `Expenses are down ${formatCurrency(
                  Math.abs(monthlyComparison.expenseDelta),
                )}, giving the latest month a lighter burn rate.`
              : `Expenses are up ${formatCurrency(
                  monthlyComparison.expenseDelta,
                )}, so this month needs closer watching.`,
          tone: monthlyComparison.expenseDelta <= 0 ? "positive" : "negative",
        }
      : {
          title: "Month over month",
          value: "Need two months",
          detail: "More time-series data will unlock comparison insights here.",
          tone: "neutral",
        },
    largestExpense
      ? {
          title: "Largest expense",
          value: formatCurrency(largestExpense.amount),
          detail: `${largestExpense.category} on ${largestExpense.date} currently represents the biggest single outgoing payment.`,
          tone: "neutral",
        }
      : {
          title: "Largest expense",
          value: "Nothing logged",
          detail: "The largest expense callout appears once an outgoing transaction is added.",
          tone: "neutral",
        },
    latestMonth
      ? {
          title: "Savings rate",
          value: `${summary.savingsRate}%`,
          detail: `${latestMonth.label} closed at ${formatCurrency(
            latestMonth.balance,
          )}, with net flow staying in healthy territory.`,
          tone: summary.savingsRate >= 35 ? "positive" : "warm",
        }
      : {
          title: "Savings rate",
          value: "0%",
          detail: "No income has been recorded yet.",
          tone: "neutral",
        },
  ];
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const [isRolePickerOpen, setIsRolePickerOpen] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        role: state.role,
        transactions: state.transactions,
      }),
    );
  }, [state.role, state.transactions]);

  const summary = getSummary(state.transactions, OPENING_BALANCE);
  const categories = getAllCategories(state.transactions);
  const monthlySeries = getMonthlySeries(state.transactions, OPENING_BALANCE);
  const spendingBreakdown = getSpendingBreakdown(state.transactions);
  const filteredTransactions = filterTransactions(state.transactions, state.filters);
  const largestExpense = getLargestExpense(state.transactions);
  const insights = createInsights(
    summary,
    monthlySeries,
    spendingBreakdown,
    largestExpense,
  );
  const heroChips = [
    "INR display",
    "Framer Motion structure",
    "Responsive layout",
    state.role === "admin" ? "Admin editing enabled" : "Viewer read-only mode",
  ];

  function handleExport() {
    const payload = JSON.stringify(state.transactions, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "finance-dashboard-transactions.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function handleRoleSelect(nextRole) {
    dispatch({ type: "set-role", payload: nextRole });
    setIsRolePickerOpen(false);
  }

  return (
    <div className="app-shell">
      <motion.header
        className="hero surface"
        initial="hidden"
        animate="visible"
        variants={fadeUp}
      >
        <motion.div className="hero-copy" variants={listStagger}>
          <motion.p className="eyebrow" variants={fadeUp}>
            Finance command center
          </motion.p>
          <motion.h1 variants={fadeUp}>
            Track rupee flow in a sharper, premium dashboard.
          </motion.h1>
          <motion.p className="hero-description" variants={fadeUp}>
            A darker, high-contrast finance workspace built with mock data,
            role-based controls, animated structure, and fast ways to read
            balance, spending, and transaction activity.
          </motion.p>
          <motion.div className="hero-chips" variants={listStagger}>
            {heroChips.map((chip) => (
              <motion.span key={chip} className="pill" variants={fadeUp}>
                {chip}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>

        <motion.div className="hero-actions" variants={fadeUp}>
          <div className="field compact-field">
            <span>Role</span>
            <button
              type="button"
              className="role-trigger"
              onClick={() => setIsRolePickerOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={isRolePickerOpen}
            >
              <span className="role-trigger-copy">
                <strong>{state.role === "admin" ? "Admin" : "Viewer"}</strong>
                <small>Click to switch access</small>
              </span>
              <span className="role-trigger-badge" aria-hidden="true">
                {state.role === "admin" ? "A" : "V"}
              </span>
            </button>
          </div>

          <div className="button-row">
            <button className="button-secondary" onClick={handleExport}>
              Export JSON
            </button>
            <button
              className="button-primary"
              onClick={() => dispatch({ type: "open-add-editor" })}
              disabled={state.role !== "admin"}
            >
              New transaction
            </button>
          </div>

          <div className="hero-side-summary">
            <p>Current balance</p>
            <strong>{formatCurrency(summary.balance)}</strong>
            <span>{summary.savingsRate}% savings rate across the active timeline</span>
          </div>

          {state.role === "admin" ? (
            <button
              className="button-ghost"
              onClick={() => dispatch({ type: "reset-demo" })}
            >
              Reset demo data
            </button>
          ) : (
            <p className="role-note">
              Viewer mode can explore data and filters, but it cannot add or edit
              transactions.
            </p>
          )}
        </motion.div>
      </motion.header>

      <motion.section
        className="summary-grid"
        initial="hidden"
        animate="visible"
        variants={listStagger}
      >
        <SummaryCard
          label="Total balance"
          value={formatCurrency(summary.balance)}
          detail={`Opening reserve ${formatCurrency(OPENING_BALANCE)}`}
          tone="positive"
        />
        <SummaryCard
          label="Income"
          value={formatCurrency(summary.totalIncome)}
          detail={`Across ${monthlySeries.length || 0} active month${monthlySeries.length === 1 ? "" : "s"}`}
          tone="neutral"
        />
        <SummaryCard
          label="Expenses"
          value={formatCurrency(summary.totalExpenses)}
          detail={
            spendingBreakdown[0]
              ? `${spendingBreakdown[0].category} is the heaviest category`
              : "No expenses recorded"
          }
          tone="negative"
        />
        <SummaryCard
          label="Net cash flow"
          value={formatCurrency(summary.netFlow)}
          detail={`${summary.savingsRate}% savings rate`}
          tone={summary.netFlow >= 0 ? "positive" : "negative"}
        />
      </motion.section>

      <motion.section
        className="analytics-grid"
        initial="hidden"
        animate="visible"
        variants={listStagger}
      >
        <BalanceTrendChart series={monthlySeries} />
        <SpendingBreakdownChart
          breakdown={spendingBreakdown}
          selectedCategory={state.filters.category}
          onSelectCategory={(category) =>
            dispatch({ type: "toggle-category-filter", payload: category })
          }
        />
      </motion.section>

      <InsightsPanel insights={insights} />

      <TransactionsSection
        transactions={filteredTransactions}
        totalCount={state.transactions.length}
        filters={state.filters}
        categories={categories}
        canEdit={state.role === "admin"}
        onFilterChange={(key, value) =>
          dispatch({ type: "set-filter", payload: { key, value } })
        }
        onClearFilters={() => dispatch({ type: "clear-filters" })}
        onEdit={(transaction) =>
          dispatch({ type: "open-edit-editor", payload: transaction })
        }
      />

      <TransactionEditorModal
        editor={state.editor}
        categories={categories}
        onClose={() => dispatch({ type: "close-editor" })}
        onSave={(transaction) =>
          dispatch({ type: "save-transaction", payload: transaction })
        }
      />

      <RolePickerModal
        open={isRolePickerOpen}
        currentRole={state.role}
        onClose={() => setIsRolePickerOpen(false)}
        onSelectRole={handleRoleSelect}
      />
    </div>
  );
}

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const monthFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "numeric",
});

const breakdownPalette = [
  "#c8a45f",
  "#3bd2a2",
  "#6f88ff",
  "#ff7a7a",
  "#b98cff",
  "#4ecbff",
  "#f0b15c",
  "#9ea8b8",
];

export function formatCurrency(value) {
  return currencyFormatter.format(value);
}

export function formatSignedCurrency(value) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${formatCurrency(value)}`;
}

export function formatDate(dateString) {
  return dateFormatter.format(new Date(`${dateString}T00:00:00`));
}

export function formatMonth(dateString) {
  return monthFormatter.format(new Date(`${dateString}-01T00:00:00`));
}

export function createTransactionDraft(overrides = {}) {
  return {
    date: new Date().toISOString().slice(0, 10),
    description: "",
    category: "",
    type: "expense",
    amount: "",
    note: "",
    ...overrides,
  };
}

export function getAllCategories(transactions) {
  return Array.from(
    new Set(transactions.map((transaction) => transaction.category)),
  ).sort((left, right) => left.localeCompare(right));
}

function buildMonthRange(startKey, endKey) {
  const months = [];
  const cursor = new Date(`${startKey}-01T00:00:00`);
  const target = new Date(`${endKey}-01T00:00:00`);

  while (cursor <= target) {
    months.push(
      `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`,
    );
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return months;
}

export function getSummary(transactions, openingBalance) {
  let totalIncome = 0;
  let totalExpenses = 0;

  transactions.forEach((transaction) => {
    if (transaction.type === "income") {
      totalIncome += Number(transaction.amount);
    } else {
      totalExpenses += Number(transaction.amount);
    }
  });

  const netFlow = totalIncome - totalExpenses;
  const balance = openingBalance + netFlow;
  const savingsRate =
    totalIncome === 0 ? 0 : Math.round((netFlow / totalIncome) * 100);

  return {
    totalIncome,
    totalExpenses,
    netFlow,
    balance,
    savingsRate,
  };
}

export function getMonthlySeries(transactions, openingBalance) {
  if (transactions.length === 0) {
    return [];
  }

  const ordered = [...transactions].sort((left, right) =>
    left.date.localeCompare(right.date),
  );
  const firstKey = ordered[0].date.slice(0, 7);
  const lastKey = ordered[ordered.length - 1].date.slice(0, 7);
  const months = buildMonthRange(firstKey, lastKey);
  const monthlyMap = new Map(
    months.map((month) => [
      month,
      {
        income: 0,
        expense: 0,
      },
    ]),
  );

  ordered.forEach((transaction) => {
    const key = transaction.date.slice(0, 7);
    const month = monthlyMap.get(key);

    if (!month) {
      return;
    }

    if (transaction.type === "income") {
      month.income += Number(transaction.amount);
    } else {
      month.expense += Number(transaction.amount);
    }
  });

  let runningBalance = openingBalance;

  return months.map((month) => {
    const { income, expense } = monthlyMap.get(month);
    const net = income - expense;
    runningBalance += net;

    return {
      key: month,
      label: formatMonth(month),
      income,
      expense,
      net,
      balance: runningBalance,
    };
  });
}

export function getSpendingBreakdown(transactions) {
  const expensesOnly = transactions.filter(
    (transaction) => transaction.type === "expense",
  );

  if (expensesOnly.length === 0) {
    return [];
  }

  const categoryMap = new Map();

  expensesOnly.forEach((transaction) => {
    const currentTotal = categoryMap.get(transaction.category) ?? 0;
    categoryMap.set(transaction.category, currentTotal + Number(transaction.amount));
  });

  const grandTotal = Array.from(categoryMap.values()).reduce(
    (sum, value) => sum + value,
    0,
  );

  return Array.from(categoryMap.entries())
    .map(([category, amount], index) => ({
      category,
      amount,
      share: amount / grandTotal,
      color: breakdownPalette[index % breakdownPalette.length],
    }))
    .sort((left, right) => right.amount - left.amount);
}

export function getLargestExpense(transactions) {
  const largest = transactions
    .filter((transaction) => transaction.type === "expense")
    .sort((left, right) => right.amount - left.amount)[0];

  return largest ?? null;
}

export function getMonthlyComparison(series) {
  if (series.length < 2) {
    return null;
  }

  const current = series[series.length - 1];
  const previous = series[series.length - 2];
  const expenseDelta = current.expense - previous.expense;
  const incomeDelta = current.income - previous.income;
  const expenseChangePercent =
    previous.expense === 0
      ? 0
      : Math.round((expenseDelta / previous.expense) * 100);

  return {
    current,
    previous,
    expenseDelta,
    incomeDelta,
    expenseChangePercent,
  };
}

export function sortTransactions(transactions, sortBy) {
  const sorted = [...transactions];

  sorted.sort((left, right) => {
    switch (sortBy) {
      case "date-asc":
        return left.date.localeCompare(right.date);
      case "amount-desc":
        return right.amount - left.amount;
      case "amount-asc":
        return left.amount - right.amount;
      case "category-asc":
        return left.category.localeCompare(right.category);
      case "date-desc":
      default:
        return right.date.localeCompare(left.date);
    }
  });

  return sorted;
}

export function filterTransactions(transactions, filters) {
  const searchValue = filters.search.trim().toLowerCase();
  const filtered = transactions.filter((transaction) => {
    const matchesSearch =
      searchValue.length === 0 ||
      [
        transaction.description,
        transaction.category,
        transaction.note,
        transaction.type,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchValue);

    const matchesType =
      filters.type === "all" || transaction.type === filters.type;
    const matchesCategory =
      filters.category === "all" || transaction.category === filters.category;

    return matchesSearch && matchesType && matchesCategory;
  });

  return sortTransactions(filtered, filters.sortBy);
}

import { motion } from "framer-motion";
import { formatCurrency, formatDate } from "../utils/finance";
import { cardHover, fadeUp, listStagger } from "../utils/motion";

export default function TransactionsSection({
  transactions,
  totalCount,
  filters,
  categories,
  canEdit,
  onFilterChange,
  onClearFilters,
  onEdit,
}) {
  const hasFilters =
    filters.search ||
    filters.type !== "all" ||
    filters.category !== "all" ||
    filters.sortBy !== "date-desc";

  return (
    <motion.section
      className="transactions-section surface"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.16 }}
      variants={listStagger}
    >
      <motion.div className="section-heading" variants={fadeUp}>
        <div>
          <p className="eyebrow">Transactions</p>
          <h2>Explore individual activity</h2>
        </div>
        <p className="transactions-meta">
          Showing {transactions.length} of {totalCount} transaction
          {totalCount === 1 ? "" : "s"}
        </p>
      </motion.div>

      <motion.div className="controls-grid" variants={fadeUp}>
        <label className="field field-wide">
          <span>Search</span>
          <input
            type="search"
            placeholder="Merchant, category, note..."
            value={filters.search}
            onChange={(event) => onFilterChange("search", event.target.value)}
          />
        </label>

        <label className="field">
          <span>Type</span>
          <select
            value={filters.type}
            onChange={(event) => onFilterChange("type", event.target.value)}
          >
            <option value="all">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </label>

        <label className="field">
          <span>Category</span>
          <select
            value={filters.category}
            onChange={(event) => onFilterChange("category", event.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Sort</span>
          <select
            value={filters.sortBy}
            onChange={(event) => onFilterChange("sortBy", event.target.value)}
          >
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="amount-desc">Highest amount</option>
            <option value="amount-asc">Lowest amount</option>
            <option value="category-asc">Category A-Z</option>
          </select>
        </label>

        <div className="controls-actions">
          <button className="button-ghost" onClick={onClearFilters} disabled={!hasFilters}>
            Clear filters
          </button>
        </div>
      </motion.div>

      {transactions.length === 0 ? (
        <motion.div className="empty-state" variants={fadeUp}>
          <p>No transactions match this view.</p>
          <span>Try clearing the filters or broadening the search query.</span>
        </motion.div>
      ) : (
        <>
          <motion.div className="table-scroll" variants={fadeUp}>
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                  {canEdit ? <th aria-label="Actions" /> : null}
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{formatDate(transaction.date)}</td>
                    <td>
                      <div className="transaction-copy">
                        <strong>{transaction.description}</strong>
                        <span>{transaction.note || "No note added"}</span>
                      </div>
                    </td>
                    <td>{transaction.category}</td>
                    <td>
                      <span className={`type-pill ${transaction.type}`}>
                        {transaction.type}
                      </span>
                    </td>
                    <td className={transaction.type === "income" ? "amount income" : "amount expense"}>
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </td>
                    {canEdit ? (
                      <td className="actions-cell">
                        <button
                          className="table-action"
                          onClick={() => onEdit(transaction)}
                        >
                          Edit
                        </button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>

          <motion.div className="mobile-transactions" variants={listStagger}>
            {transactions.map((transaction) => (
              <motion.article
                key={transaction.id}
                className="transaction-card"
                variants={fadeUp}
                whileHover={cardHover}
              >
                <div>
                  <p className="transaction-card-date">{formatDate(transaction.date)}</p>
                  <h3>{transaction.description}</h3>
                  <span>{transaction.note || "No note added"}</span>
                </div>
                <div className="transaction-card-meta">
                  <span>{transaction.category}</span>
                  <span className={`type-pill ${transaction.type}`}>{transaction.type}</span>
                </div>
                <div className="transaction-card-footer">
                  <strong className={transaction.type === "income" ? "amount income" : "amount expense"}>
                    {transaction.type === "income" ? "+" : "-"}
                    {formatCurrency(transaction.amount)}
                  </strong>
                  {canEdit ? (
                    <button className="table-action" onClick={() => onEdit(transaction)}>
                      Edit
                    </button>
                  ) : null}
                </div>
              </motion.article>
            ))}
          </motion.div>
        </>
      )}
    </motion.section>
  );
}

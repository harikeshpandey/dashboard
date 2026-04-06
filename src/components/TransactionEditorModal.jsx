import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createTransactionDraft } from "../utils/finance";
import { modalBackdropVariants, modalCardVariants } from "../utils/motion";

export default function TransactionEditorModal({
  editor,
  categories,
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState(createTransactionDraft());
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editor.open) {
      return;
    }

    setFormData(createTransactionDraft(editor.draft));
    setError("");
  }, [editor]);

  useEffect(() => {
    if (!editor.open) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editor.open, onClose]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentValue) => ({
      ...currentValue,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!formData.description.trim() || !formData.category.trim() || !formData.date) {
      setError("Please complete the date, description, and category fields.");
      return;
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      setError("Amount should be greater than zero.");
      return;
    }

    onSave({
      ...formData,
      amount: Number(formData.amount),
    });
  }

  return (
    <AnimatePresence>
      {editor.open ? (
        <motion.div
          className="modal-backdrop"
          variants={modalBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            className="modal-card"
            variants={modalCardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-editor-title"
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">
                  {editor.mode === "edit" ? "Edit transaction" : "Add transaction"}
                </p>
                <h2 id="transaction-editor-title">
                  {editor.mode === "edit" ? "Update existing entry" : "Create a new entry"}
                </h2>
              </div>
              <button type="button" className="button-ghost" onClick={onClose}>
                Close
              </button>
            </div>

            <form className="editor-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <label className="field">
                  <span>Date</span>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                  />
                </label>

                <label className="field">
                  <span>Type</span>
                  <select name="type" value={formData.type} onChange={handleChange}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </label>

                <label className="field field-wide">
                  <span>Description</span>
                  <input
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Merchant or source"
                    autoFocus
                  />
                </label>

                <label className="field">
                  <span>Category</span>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    list="category-options"
                    placeholder="Category"
                  />
                  <datalist id="category-options">
                    {categories.map((category) => (
                      <option key={category} value={category} />
                    ))}
                  </datalist>
                </label>

                <label className="field">
                  <span>Amount</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="0.00"
                  />
                </label>
              </div>

              <label className="field">
                <span>Note</span>
                <textarea
                  name="note"
                  rows="3"
                  value={formData.note}
                  onChange={handleChange}
                  placeholder="Add context for this transaction"
                />
              </label>

              {error ? <p className="form-error">{error}</p> : null}

              <div className="modal-actions">
                <button type="button" className="button-ghost" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="button-primary">
                  {editor.mode === "edit" ? "Save changes" : "Add transaction"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  cardHover,
  fadeUp,
  listStagger,
  modalBackdropVariants,
  modalCardVariants,
} from "../utils/motion";

const roleOptions = [
  {
    id: "admin",
    label: "Admin",
    glyph: "A",
    description: "Can add and edit transactions",
  },
  {
    id: "viewer",
    label: "Viewer",
    glyph: "V",
    description: "Read-only mode for dashboards and filters",
  },
];

export default function RolePickerModal({
  open,
  currentRole,
  onClose,
  onSelectRole,
}) {
  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="role-picker-backdrop"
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
            className="role-picker-shell"
            variants={modalCardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-labelledby="role-picker-title"
          >
            <motion.div
              className="role-picker-header"
              initial="hidden"
              animate="visible"
              variants={listStagger}
            >
              <motion.p className="eyebrow" variants={fadeUp}>
                Role access
              </motion.p>
              <motion.h2 id="role-picker-title" variants={fadeUp}>
                Who&apos;s using the dashboard?
              </motion.h2>
              <motion.p className="role-picker-description" variants={fadeUp}>
                Pick a profile to instantly switch the available actions while
                keeping the same financial data in view.
              </motion.p>
            </motion.div>

            <motion.div
              className="role-picker-grid"
              initial="hidden"
              animate="visible"
              variants={listStagger}
            >
              {roleOptions.map((role) => {
                const isActive = currentRole === role.id;

                return (
                  <motion.button
                    key={role.id}
                    type="button"
                    className={isActive ? "role-option active" : "role-option"}
                    variants={fadeUp}
                    whileHover={cardHover}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSelectRole(role.id)}
                  >
                    <span className="role-option-ring">
                      <span className="role-option-orb">{role.glyph}</span>
                    </span>
                    <strong>{role.label}</strong>
                    <small>{role.description}</small>
                    <span className="role-option-state">
                      {isActive ? "Current role" : "Switch role"}
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>

            <div className="role-picker-actions">
              <button type="button" className="button-ghost" onClick={onClose}>
                Keep current role
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

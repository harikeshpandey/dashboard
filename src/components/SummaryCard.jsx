import { motion } from "framer-motion";
import { cardHover, fadeUp } from "../utils/motion";

export default function SummaryCard({ label, value, detail, tone = "neutral" }) {
  return (
    <motion.article
      className={`summary-card ${tone}`}
      variants={fadeUp}
      whileHover={cardHover}
    >
      <p className="summary-label">{label}</p>
      <h2 className="summary-value">{value}</h2>
      <p className="summary-detail">{detail}</p>
    </motion.article>
  );
}

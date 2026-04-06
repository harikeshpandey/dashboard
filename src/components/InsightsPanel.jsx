import { motion } from "framer-motion";
import { cardHover, fadeUp, listStagger } from "../utils/motion";

export default function InsightsPanel({ insights }) {
  return (
    <motion.section
      className="insights-section"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={listStagger}
    >
      <motion.div className="section-heading" variants={fadeUp}>
        <div>
          <p className="eyebrow">Insights</p>
          <h2>Quick observations from the current data</h2>
        </div>
      </motion.div>

      <motion.div className="insights-grid" variants={listStagger}>
        {insights.map((insight) => (
          <motion.article
            key={insight.title}
            className={`insight-card ${insight.tone}`}
            variants={fadeUp}
            whileHover={cardHover}
          >
            <p>{insight.title}</p>
            <h3>{insight.value}</h3>
            <span>{insight.detail}</span>
          </motion.article>
        ))}
      </motion.div>
    </motion.section>
  );
}

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { formatCurrency } from "../utils/finance";
import { fadeUp } from "../utils/motion";

const MAX_VISIBLE_SEGMENTS = 5;
const OTHER_COLOR = "#5d6575";
function createDisplayBreakdown(breakdown) {
  if (breakdown.length <= MAX_VISIBLE_SEGMENTS) {
    return breakdown.map((segment) => ({
      ...segment,
      isAggregate: false,
      sourceCount: 1,
    }));
  }

  const visibleSegments = breakdown.slice(0, MAX_VISIBLE_SEGMENTS);
  const remainingSegments = breakdown.slice(MAX_VISIBLE_SEGMENTS);
  const otherAmount = remainingSegments.reduce(
    (sum, segment) => sum + segment.amount,
    0,
  );
  const otherShare = remainingSegments.reduce(
    (sum, segment) => sum + segment.share,
    0,
  );

  return [
    ...visibleSegments.map((segment) => ({
      ...segment,
      isAggregate: false,
      sourceCount: 1,
    })),
    {
      category: "Other",
      amount: otherAmount,
      share: otherShare,
      color: OTHER_COLOR,
      isAggregate: true,
      sourceCount: remainingSegments.length,
    },
  ];
}

export default function SpendingBreakdownChart({
  breakdown,
  selectedCategory,
  onSelectCategory,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const displayBreakdown = createDisplayBreakdown(breakdown);

  useEffect(() => {
    setActiveIndex(0);
  }, [displayBreakdown.length]);

  if (breakdown.length === 0) {
    return (
      <motion.section
        className="panel surface"
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
      >
        <div className="panel-header">
          <div>
            <p className="eyebrow">Spending breakdown</p>
            <h2>Where the money goes</h2>
          </div>
        </div>
        <div className="chart-empty">
          <p>No spending data yet.</p>
          <span>Expense categories will appear here once outgoing transactions exist.</span>
        </div>
      </motion.section>
    );
  }

  const totalSpending = displayBreakdown.reduce(
    (sum, segment) => sum + segment.amount,
    0,
  );
  const groupedSegment = displayBreakdown.find((segment) => segment.isAggregate);
  const groupedCount = groupedSegment?.sourceCount ?? 0;
  const activeSegment = displayBreakdown[activeIndex] ?? displayBreakdown[0];
  const centerX = 110;
  const centerY = 110;
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const dashLength = Math.max(circumference * activeSegment.share, 1);
  const dashGap = Math.max(circumference - dashLength, 0);
  const sharePercent = Math.round(activeSegment.share * 100);
  function handleSegmentSelect(segment, index) {
    setActiveIndex(index);

    if (!segment.isAggregate) {
      onSelectCategory(segment.category);
    }
  }

  return (
    <motion.section
      className="panel surface"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
    >
      <div className="panel-header">
        <div>
          <p className="eyebrow">Spending breakdown</p>
          <h2>Where the money goes</h2>
        </div>
        <p className="panel-note">
          {groupedCount > 0
            ? `${groupedCount} smaller categories are grouped to keep the chart readable.`
            : "Select a category row to filter the transaction list below."}
        </p>
      </div>

      <div className="breakdown-topline compact">
        <div className="breakdown-stat compact">
          <span>Total expenses</span>
          <strong>{formatCurrency(totalSpending)}</strong>
        </div>
        <div className="breakdown-stat compact">
          <span>Largest bucket</span>
          <strong>{displayBreakdown[0].category}</strong>
        </div>
      </div>

      <div className="breakdown-layout clean-layout">
        <div className="donut-panel-clean">
          <div className="donut-wrapper clean">
            <svg
              viewBox="0 0 220 220"
              className="donut-chart clean"
              role="img"
              aria-label="Spending breakdown by category"
            >
              <defs>
                <filter id="cleanSegmentGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="rgba(201, 162, 95, 0.22)" />
                </filter>
              </defs>
              <circle cx={centerX} cy={centerY} r={radius} className="donut-track clean" />
              <circle
                cx={centerX}
                cy={centerY}
                r={radius}
                fill="none"
                stroke={activeSegment.color}
                strokeWidth="14"
                strokeDasharray={`${dashLength} ${dashGap}`}
                strokeLinecap="butt"
                className="donut-segment clean"
                filter="url(#cleanSegmentGlow)"
                transform={`rotate(-90 ${centerX} ${centerY})`}
              />
              <circle cx={centerX} cy={centerY} r="58" className="donut-core clean" />
            </svg>

            <div className="donut-center clean">
              <p>{activeSegment.category}</p>
              <h3>{formatCurrency(activeSegment.amount)}</h3>
              <span>{sharePercent}% of {formatCurrency(totalSpending)}</span>
            </div>
          </div>

          <div className="donut-summary-strip">
            <div>
              <span>Current focus</span>
              <strong>{activeSegment.isAggregate ? "Grouped spend" : activeSegment.category}</strong>
            </div>
            <div>
              <span>Share</span>
              <strong>{sharePercent}%</strong>
            </div>
          </div>
        </div>

        <div className="breakdown-table" role="list">
          {displayBreakdown.map((segment, index) => {
            const isSelected = !segment.isAggregate && selectedCategory === segment.category;
            const rowPercent = Math.round(segment.share * 100);

            return (
              <motion.button
                key={segment.category}
                type="button"
                role="listitem"
                className={
                  isSelected
                    ? "breakdown-row selected"
                    : activeIndex === index
                      ? "breakdown-row active"
                      : "breakdown-row"
                }
                whileHover={{ x: 4 }}
                transition={{ duration: 0.18 }}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => handleSegmentSelect(segment, index)}
              >
                <span
                  className="breakdown-row-dot"
                  style={{ backgroundColor: segment.color }}
                  aria-hidden="true"
                />
                <span className="breakdown-row-body">
                  <span className="breakdown-row-top">
                    <strong className="breakdown-row-title">{segment.category}</strong>
                    <span className="breakdown-row-metric">
                      <strong>{formatCurrency(segment.amount)}</strong>
                      <small>{rowPercent}%</small>
                    </span>
                  </span>
                  <small className="breakdown-row-meta">
                    {segment.isAggregate ? `${segment.sourceCount} grouped` : "Category"}
                  </small>
                  <span className="breakdown-row-bar" aria-hidden="true">
                    <span
                      className="breakdown-row-bar-fill"
                      style={{
                        width: `${Math.max(rowPercent, 4)}%`,
                        backgroundColor: segment.color,
                      }}
                    />
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}


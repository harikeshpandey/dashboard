import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { formatCurrency, formatSignedCurrency } from "../utils/finance";
import { fadeUp } from "../utils/motion";

function buildLinePath(points) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
}

function buildAreaPath(points, baseline) {
  if (points.length === 0) {
    return "";
  }

  return `${buildLinePath(points)} L ${points[points.length - 1].x} ${baseline} L ${
    points[0].x
  } ${baseline} Z`;
}

export default function BalanceTrendChart({ series }) {
  const [activeIndex, setActiveIndex] = useState(series.length - 1);

  useEffect(() => {
    setActiveIndex(series.length > 0 ? series.length - 1 : 0);
  }, [series.length]);

  if (series.length === 0) {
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
            <p className="eyebrow">Balance trend</p>
            <h2>Monthly closing balance</h2>
          </div>
        </div>
        <div className="chart-empty">
          <p>No timeline data yet.</p>
          <span>Add transactions to reveal the month-by-month balance trend.</span>
        </div>
      </motion.section>
    );
  }

  const width = 460;
  const height = 240;
  const padding = {
    top: 24,
    right: 18,
    bottom: 42,
    left: 18,
  };
  const baseline = height - padding.bottom;
  const maxBalance = Math.max(...series.map((item) => item.balance));
  const minBalance = Math.min(...series.map((item) => item.balance));
  const range = Math.max(maxBalance - minBalance, 1);
  const pointSpacing =
    series.length === 1
      ? 0
      : (width - padding.left - padding.right) / (series.length - 1);
  const points = series.map((item, index) => ({
    ...item,
    x: padding.left + pointSpacing * index,
    y:
      padding.top +
      ((maxBalance - item.balance) / range) * (baseline - padding.top),
  }));
  const activePoint = points[activeIndex] ?? points[points.length - 1];
  const linePath = buildLinePath(points);
  const areaPath = buildAreaPath(points, baseline);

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
          <p className="eyebrow">Balance trend</p>
          <h2>Monthly closing balance</h2>
        </div>
        <p className="panel-note">Hover or tap a month to inspect inflow and outflow.</p>
      </div>

      <div className="trend-layout">
        <div className="trend-visual">
          <div className="trend-chart-shell">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="trend-svg"
              role="img"
              aria-label="Monthly balance trend"
            >
              <defs>
                <linearGradient id="trendFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="rgba(201, 162, 95, 0.38)" />
                  <stop offset="100%" stopColor="rgba(201, 162, 95, 0.02)" />
                </linearGradient>
              </defs>

              {[0, 0.33, 0.66, 1].map((line) => {
                const y = padding.top + line * (baseline - padding.top);

                return (
                  <line
                    key={line}
                    x1={padding.left}
                    x2={width - padding.right}
                    y1={y}
                    y2={y}
                    className="chart-grid-line"
                  />
                );
              })}

              <path d={areaPath} className="chart-area" fill="url(#trendFill)" />
              <path d={linePath} className="chart-line" />

              {points.map((point, index) => (
                <g key={point.key}>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={activeIndex === index ? 7 : 5}
                    className={activeIndex === index ? "chart-point active" : "chart-point"}
                    onMouseEnter={() => setActiveIndex(index)}
                  />
                  <text x={point.x} y={height - 18} textAnchor="middle" className="chart-axis-label">
                    {point.label.split(" ")[0]}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="trend-sidebar">
          <div className="trend-highlight">
            <p>{activePoint.label}</p>
            <h3>{formatCurrency(activePoint.balance)}</h3>
            <span className={activePoint.net >= 0 ? "positive-text" : "negative-text"}>
              {formatSignedCurrency(activePoint.net)} net change
            </span>
          </div>

          <div className="trend-metrics">
            <div>
              <span>Income</span>
              <strong>{formatCurrency(activePoint.income)}</strong>
            </div>
            <div>
              <span>Expenses</span>
              <strong>{formatCurrency(activePoint.expense)}</strong>
            </div>
          </div>

          <div className="trend-scrubber">
            {points.map((point, index) => (
              <button
                key={point.key}
                className={activeIndex === index ? "scrubber-pill active" : "scrubber-pill"}
                onClick={() => setActiveIndex(index)}
              >
                {point.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

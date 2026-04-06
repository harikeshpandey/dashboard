# Finance Dashboard Assignment

A responsive finance dashboard built with React and Vite using mock data and client-side state only. The interface focuses on clarity, premium presentation, and lightweight interactivity rather than backend complexity.

## What is included

- Summary cards for total balance, income, expenses, and net cash flow
- INR currency formatting across the full interface
- A time-based balance trend visualization built with custom SVG
- A categorical spending breakdown with click-to-filter behavior
- Transaction search, filtering, and sorting
- Simulated role-based UI with `Admin` and `Viewer` modes
- Add and edit transaction flow for admins
- Insight cards that highlight major spending and month-over-month changes
- Framer Motion driven section transitions and modal animation
- Premium black responsive theme for desktop and mobile layouts
- Empty states and local storage persistence
- JSON export for the current transaction dataset

## State management approach

The app uses `useReducer` for predictable UI state updates and keeps these concerns together:

- `transactions`
- `filters`
- `selected role`
- `editor modal state`

Transactions and selected role are persisted in `localStorage`, while derived dashboard metrics are calculated from the source transaction list.

## Project structure

- `src/App.jsx` coordinates layout, reducer logic, and derived dashboard data
- `src/components/*` contains reusable UI sections
- `src/data/mockData.js` provides seed transactions and opening balance
- `src/utils/finance.js` contains formatting, filtering, and aggregation helpers
- `src/utils/motion.js` contains shared Framer Motion variants
- `src/styles.css` defines the premium black visual system and responsive behavior

## Running locally

```bash
npm install
npm run dev
```

For a production check:

```bash
npm run build
```

## Assumptions and notes

- The dashboard is intentionally frontend-only and uses static mock transactions.
- Viewer mode is read-only for demonstration, while Admin mode can add and edit entries.
- Charts are implemented without external chart libraries to keep the dependency footprint small.
- Export currently supports JSON because it is easy to inspect during evaluation.

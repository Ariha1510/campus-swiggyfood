# Swiggy CampusLoop

CampusLoop is a front-end prototype for campus food discovery and coordinated pickup at VIT Bhopal University. It uses realistic mock menus and keeps the cart, demo orders, and group cart in browser LocalStorage. No backend, account, or paid API is needed.

## Run locally

Requirements: Node.js 18 or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). To create and preview a production build:

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

The repository includes a GitHub Actions workflow that builds and publishes the app to Pages when changes are pushed to `main`. Enable Pages for the repository with **Settings → Pages → Build and deployment → GitHub Actions** if it is not enabled automatically. The deployment uses hash-based routes so direct page refreshes work on GitHub Pages project sites.

The production asset base is configured for the `campus-swiggyfood` repository. For the `Ariha1510` account, the public site URL will be `https://ariha1510.github.io/campus-swiggyfood/`.

## Demo flow

1. Browse campus outlets or search the food menu and add items to your cart.
2. Use **BudgetBites** to filter by budget and dietary preference, or use **Smart Food Finder** for deterministic local recommendations.
3. Open **CampusDrop**, select one of the proposed demo pickup locations and a time slot, confirm the selection, then place the demo order.
4. View the generated order ID and four-digit pickup code. Use **Simulate next order status** to advance through preparation, ready for pickup, and collection.
5. Try **Group Cart** to create a shareable demo code, simulate student item picks, and preview individual subtotals and an equal split.

Pickup points are proposed prototype locations only and are **not officially approved VIT Bhopal facilities**. Payment and group participation are simulated; no money is collected and no live order is sent to an outlet. Menu photos load from Unsplash and require an internet connection; the app itself does not use a paid API.

## Project structure

- `src/App.jsx` — routes, LocalStorage state, and feature pages
- `src/components.jsx` — shared navigation, cards, and UI components
- `src/data.js` — mock outlets, menu, categories, and pickup slots
- `src/styles.css` — responsive visual system
- `index.html`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js` — Vite and Tailwind setup

# Planner

A responsive to-do and calendar app built with React and Vite.

## Features

- Add, edit, delete and complete tasks
- All, Completed and Pending filters, with task counts
- Empty and duplicate task names are blocked
- Due date, time, reminder, notes and repeat options for each task
- Calendar with list, 3-month and 3-day views, filtered by category
- Custom categories
- "Mine" page with counts and the next 7 days
- Sign up, log in (username or email) and log out
- Light and dark mode

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the address shown in the terminal (usually http://localhost:5173).

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build |

## Project structure

```
src/
  main.jsx          Entry point
  App.jsx           Login state and theme
  Planner.jsx       Task state and page navigation
  utils.js          Dates, repeats and constants
  styles.css        Theme and layout
  components/       Login, pages, task form, task list and calendar grid
```

## Limitations

- Login is a front-end demo. Accounts and tasks are stored in the browser's localStorage and are not secure.
- Data does not sync between browsers or devices.
- Reminders are saved and displayed, but no notification is sent.
- Completing a repeating task completes the whole series.

# To-Do Planner
 
A responsive task planner built with React and Vite, written as a React fundamentals learning project.
 
## Features
- **Accounts:** sign up, log in with username or email, and log out, with form validation.
- **Tasks:** add, edit, delete and complete tasks with category, due date, time, reminder, notes and repeat schedule. Empty and duplicate tasks are blocked.
- **Home:** All, Completed and Pending filters, with task counts.
- **Calendar:** list, three-month and three-day views, category filters, custom categories and a + button.
- **My Page:** completed and pending totals, plus tasks for the next seven days grouped by date.
- **Appearance:** light and dark mode, theme colors and font choices.
 
## Tech stack
React 18 and Vite 6. State uses `useState` and `useEffect`, with no Redux, router or UI library.
 
## Getting started
You need Node.js 20 or later.
 
```bash
cd todo-planner
npm install
npm run dev
```
Open the address printed in the terminal.
 
| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm test` | Tests repeat dates and duplicate detection |
| `npm run build` | Creates the production build in `dist/` |
| `npm run preview` | Serves the production build locally |
 
## Project structure
```
todo-planner/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx     # Entry point
│   ├── App.jsx      # Navigation, session, theme, reminders, saving
│   ├── Auth.jsx     # Login and signup
│   ├── Pages.jsx    # Home, Calendar, My Page
│   ├── Tasks.jsx    # Task form and task list
│   ├── utils.js     # Dates, repeats, duplicates, storage
│   └── styles.css
└── test/
    └── utils.test.js
```
 
## How it works
- Navigation uses the URL hash (`#/home`, `#/calendar`, `#/me`, `#/login`, `#/signup`).
- Accounts, tasks and appearance settings are saved in `localStorage`.
- Completing a repeating task creates its next occurrence.
- A duplicate is a task with the same title, date and time as another.
 
## Limitations
- There is no backend. Data stays in one browser and is lost if site data is cleared.
- Passwords are salted and hashed, but browser-only login is not secure authentication.
- Use `localhost` or HTTPS, because password hashing is unavailable on plain HTTP.
- Reminders appear only while you are logged in with the app open.
- Future repeats do not appear on the calendar until created.
 
## Possible improvements
- Split larger components into smaller files.
- Add a backend with a database and real authentication.
- Add component and browser tests.
<<<<<<< HEAD
 
=======
 
>>>>>>> origin/main

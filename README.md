# Daily Work Tracker AI

A browser-based productivity dashboard for organizing daily tasks, planning a schedule, tracking focus sessions, and reviewing productivity.

## Features

- Task management with priorities and completion status
- Daily schedule and time-slot planning
- Focus timer / Pomodoro-style sessions
- Live clock and date display
- Productivity assistant
- Productivity statistics and charts
- Dark/light theme support
- Responsive dashboard layout
- Browser-based data storage where implemented by the app

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- Chart.js
- Lucide icons
- Browser LocalStorage (for locally persisted app data)

## Run locally

This is a static frontend project. You can open `index.html` in a browser, or run a local static server from the project folder.

Using Python:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

Alternatively, if Node.js is installed:

```bash
npx http-server -p 3000
```

Then open <http://localhost:3000>.

## Deploy on Vercel

1. Push the project files to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import that GitHub repository.
3. Keep the framework preset as **Other**.
4. Set the Root Directory to the folder containing `index.html` (usually `.` if the project files are at the repository root).
5. Leave the Build Command and Output Directory empty for this static site.
6. Select **Deploy**.

Whenever you push changes to the connected GitHub branch, Vercel can automatically redeploy the site.

## Data and privacy notes

This project is a frontend application and does not include a hosted backend database. Data saved through browser LocalStorage is specific to the browser and device profile where it was created; it is not automatically synchronized between devices. Clearing browser data may remove locally stored information.

The productivity assistant is implemented within the frontend; do not describe it as a connected live AI service unless you separately integrate and configure an AI provider.

## Project files

- `index.html` — application page
- `styles.css` — application styling
- `app.js` — main application logic
- `assistant.js` — productivity assistant logic
- `database.js` — browser-side data handling
- `package.json` — project metadata and local scripts

## License

No separate open-source license is specified yet. Add a `LICENSE` file if you want to grant others explicit reuse permissions.

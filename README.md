# Redil App

Attendance tracking for the courses ("rediles") of Fundación San Pablo in El Salvador. It replaced
Excel sheets for about 600 people.

This is the web app. The API lives in [redil-backend](https://github.com/david-galdamez/redil-backend).

![Attendance statistics with filters and a percentage for each student](docs/stats.png)

_The screenshots use made-up data._

## What it does

- **Check-in without an account.** Each class gets a temporary link and QR code. Students enter their
  phone number and confirm.
- **Two roles.** Administrators manage courses and teachers. Teachers work with their own course.
- **Statistics.** Attendance can be filtered by date, course, group or student, and exported to
  Excel or PDF.

<img src="docs/check-in.png" alt="Check-in form on a phone" width="280">

## Built with

Astro (server rendering), React, TypeScript and Tailwind CSS, deployed to Cloudflare.

## Run it locally

You need Node.js 22.12 or later, pnpm and the API running.

```sh
pnpm install
echo "PUBLIC_API_URL=http://localhost:5270" > .env
pnpm dev
```

The app opens at `http://localhost:4321`. Without `PUBLIC_API_URL`, it looks for the API at
`http://localhost:3000`.

| Command             | What it does                |
| ------------------- | --------------------------- |
| `pnpm build`        | Builds the production site  |
| `pnpm lint`         | Checks the code with ESLint |
| `pnpm format:check` | Checks the format           |

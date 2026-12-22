# comu-redil-web-app

Web client for Redil App: manages the rediles (courses) of a Catholic community, their teachers, classes and attendance. It consumes `comu-redil-api`, a separate repository.

**Students never sign in.** They arrive by link or QR code at two public pages:

- `/redil/student/{code}`: enroll in a redil.
- `/assist/{token}`: check in to a class; the token lasts 2 hours.

These pages, and their error states, must work without a session and on a phone. Everything else is for `Admin` and `Maestro` (teacher).

## Stack

Astro 5 (`output: "server"`) with the Cloudflare adapter, React 19 islands, Tailwind 4 through Vite, TypeScript, pnpm, Node >= 22.12. There are no automated tests or CI.

## Commands

```bash
pnpm dev                 # http://localhost:4321
pnpm build
pnpm lint
pnpm format:check        # pnpm format to fix
pnpm exec astro check    # types
pnpm run deploy          # publishes to Cloudflare; run pnpm build first
```

`.env` needs `PUBLIC_API_URL`, with no trailing slash. Locally, the API runs at `http://localhost:5270`. The `PUBLIC_` prefix makes the value visible in the browser: never use it for secrets.

- `astro check` reports a known error in `astro.config.mjs` (two Vite versions installed) that does not block the build. There should be no others.
- If a page with a QR code renders blank in development and a dependency returns 504, the Vite cache is stale: restart with `pnpm dev --force`.
- The API only accepts browser requests from `http://localhost:4321` locally (CORS), so another port will not work.

## Structure

- `src/pages`: routes. They load data on the server, handle errors and mount the island.
- `src/components/{domain}`: React components; `ui/` has the shared ones.
- `src/hooks`: state, form submission and browser requests. Components are left with little more than the view.
- `src/lib/api`: HTTP client and per-domain functions.
- `src/lib/authConfig.ts`: public routes and roles per route, enforced by `src/middleware.ts`.
- `src/types`: API DTOs.

## Calling the API

- **On the server (`.astro`)**: functions in `src/lib/api/*.ts` built on `apiFetch`, passing `Astro.locals.token`.
- **In the browser (hooks)**: `apiClient.get/post/put/patch`, which reads the token from `localStorage`.
- Both return `{ data, error, status, errors }` and do not throw on HTTP or network errors. Check `errors` (per field) first, then `error` (general).
- `errors[].field` arrives in PascalCase (`GroupId`). Compare it in lowercase and assign the form's real key (`groupId`).
- A 401 in the browser clears the session and redirects to `/login`.
- Files (Excel, PDF) use `fetch` directly; see `TeacherStats.tsx`.

## Pages

Usual pattern:

```ts
const token = (Astro.locals as Locals).token;
const result = await getClassDetails(id!, token);
if (result.error) Astro.response.status = result.status;
```

Render the island when there is `data` and `ErrorCard` otherwise. Do not redirect to `/not-found`: that route does not exist, although some signed-in pages still do it.

- A new route requires a session by default. If it is public, add it to `publicRoutes`; if it depends on the role, to `roleRoutes`. Rules are evaluated in order and the first match wins.
- The middleware decodes the JWT without verifying its signature: real authorization happens in the API.
- `client:load` by default; `client:only="react"` if the component uses `window` while rendering.

## Conventions

- One `useXForm` hook per form, returning `form`, `errors`, `loading`, `handleChange` and `handleSubmit`. Editable forms add `editing` and `handleCancel`.
- Lists: `usePaginatedFetch` when the server provides the initial data; searches use `useDebounce` with 500 ms.
- Notifications with `toast` from `@pheralb/toast`; field errors next to the input.
- Types in `src/types` without `export` are global and used without importing (`ClassDto`, `PaginatedResponse`). Those in `auth.ts`, `students.ts` and `user.ts` must be imported. Adding an `import` or `export` to a global file turns it into a module and breaks its uses.
- Roles through the `Roles` enum, not plain strings.
- User-facing text in Spanish, where "redil" is masculine ("el redil"). Code, comments, documentation, branches, commits and pull requests in English.
- Tailwind classes in the markup: blue `#003366` (hover `#002244`), background `#F4F6F9`, cards `rounded-2xl`, controls `rounded-xl`. `.btn-primary`, `.page-card` and similar classes in `global.css` belong to an older design and are no longer used; follow the current screens.
- Dates are sent as ISO UTC. In code rendered on the server, set `timeZone: "America/El_Salvador"`, because Cloudflare runs in UTC.
- Prettier decides: double quotes, semicolons, 100 columns.
- Commit prefixes: `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`.

## Branches

Every feature, fix, documentation change or refactor gets its own branch, created from an up-to-date `develop`. Never commit directly to `develop`.

- Name: `feat/…`, `fix/…`, `docs/…` or `refactor/…`, with a short kebab-case description (`fix/invalid-link`).
- One topic per branch, merged into `develop` through a pull request.
- If the change also touches the API, use the same branch name in both repositories.

## Before finishing a change

Run `pnpm lint`, `pnpm format:check`, `pnpm exec astro check` and `pnpm build`, and walk through the affected flow in a browser. If you touched a public route, test it without a session, also with an invalid or expired link.

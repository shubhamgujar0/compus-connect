# Campus Connect frontend

React + Vite frontend for the public Campus Connect API at `https://compus-connect-b5b9.onrender.com`.

## Run locally

```bash
npm.cmd install
npm.cmd run dev
```

Use Node.js 20.19 or newer. To create a production bundle in Windows PowerShell, run `npm.cmd run build`; Vite writes it to `dist/`.

## API integration

The app calls the configured hosted API only. It uses event listing and details, registration creation, a user's registrations, and an event's public attendee list. It has no login or role gate. Enter an existing campus user ID to create or look up registrations; the API does not provide a user directory or an event creation route.

The attendee list is public in the current no-authorization setup and shows shortened user IDs.

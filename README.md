<<<<<<< HEAD
# Ezytek Clean WebReact

## Run locally

1. Start your existing backend or use its deployed HTTPS URL.
2. Set the backend origin in this folder's `.env`. For a backend configured to listen on port 5000, use `BACKEND_URL=http://localhost:5000`. For the backend documented by the mobile app, use `BACKEND_URL=https://api.igec-shash.in`.
3. Open a terminal in `WebReact` and run:

   ```powershell
   npm install
   npm run dev
   ```

Open the URL Vite prints. Restart the web process when you change `BACKEND_URL`.

## Run a production build

```powershell
npm ci
npm run build
npm start
```

The web server uses port 3000 by default and accepts a `PORT` environment variable. Use HTTPS for the site when the backend issues Secure cookies. If you put a reverse proxy in front of the web server, preserve the original site Host header.

The React app uses the site's `/api` prefix. Vite and the production server forward those requests to `BACKEND_URL` and pass through the backend's HttpOnly session cookie. Configure the backend URL as an origin with its scheme and optional port. Leave out paths such as `/api`.
=======
# front
ezytek frontend 2.0
>>>>>>> origin/main

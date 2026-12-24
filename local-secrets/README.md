# Local Secrets & Configuration Folder

Place **only** your local files inside this folder before double-clicking `start-local.bat` (or running `npm run dev:local`):

1. **`google-config.txt`** (your existing file with the 8 Google Drive & Sheets IDs) — *or* copy `google-ids.example.json` to `google-ids.json`.
2. **`service-account.json`** (your downloaded Google Service Account JSON key file).

Everything inside `local-secrets/` (except `README.md` and `google-ids.example.json`) is excluded from Git and will never be committed or bundled into the website.

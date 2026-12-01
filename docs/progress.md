# Progress

| Date | Scope | State |
| --- | --- | --- |
| 30 Nov | Foundation: sign-in, 13 accounts, role menus, shell, identity and audit schema, `/me` | Built; all 13 sign-ins verified against the Supabase project on 1 Dec, running locally |
| 1 Dec | DEM-01 (S05, S10-S15, S35, S39) | Live on the Supabase project; pages, access and refusals checked there. Full save flow tested on the local stand-in only |
| 1 Dec | DEM-02 (S16-S18) and worker profile with QR and e-card (S39) | Live on the Supabase project; pages and offline reload checked there. Save and sync flow tested on the local stand-in only |
| 1 Dec | DEM-03 (S19-S22, S34, S36, S40), role dashboards and activity (S02, S03) | Live on the Supabase project; every dashboard and referral page checked there. Referral save flow tested on the local stand-in only |
| 1 Dec | DEM-04 (S23-S27, S37, S41, trip approval on S15), worker home, two-sided e-card | Built and tested on the local stand-in. 0006 is on the Supabase project on the Supabase project |
| 1 Dec | DEM-05 (S28-S33, S42), BOCW validity and renewal, household baseline, pendency list, worksite link | Built and tested on the local stand-in. 0008 and 0009 are on the Supabase project; needs `npm run setup:accounts` |
| 1 Dec | DEM-06 to DEM-08 (S04, S06-S09, S38, `ai/` service, recovery rehearsal) | On the Supabase project: migrations 0001-0010 applied, starting records loaded, recovery rehearsal matched all 41 tables, every menu page loads. Gemini composes answers in English and Telugu. Save flows and the DEM-07 tests were run on the local stand-in |
| 4 Dec | Rehearsal, fixes, deployment | Not started |

## Decisions

- 1 Dec, requested change: the System Administrator alone changes rules; a saved change applies at once and earlier versions can be restored (`0010`). The approval screen (S35), the second Administrator and the District Officer's approval are removed. The specification asks for maker-checker, including in the DEM-07 role list.
- Telugu name is not asked for at registration.
- Menus list only pages that are built.
- Sign-in tokens are verified with the project's public key; a signed-out token stays valid until it expires.
- No Docker. Hosted Supabase; row-level security is tested with PGlite.
- 13 accounts. The specification says "12 distinct accounts" in one place and lists 13 in the role matrix and sign-in screen; 13 is built.
- The knowledge service is shown to users as "Knowledge assistant".
- shadcn/ui components are added when a form or table first needs them.
- The centre supervisor has no profile page in the specification, so verification is done on Approvals (S15).

## DEM-01 not yet covered

- Document and photograph files: only their received or verified state is recorded.
- Duplicate search covers the registering officer's own centre.
- Staff editing of a saved profile (workers can request corrections; the supervisor applies them).
- Sign-in has a code step that fills itself in. The code is shown on screen, so it is not multi-factor authentication.
- A role switcher in the top bar changes accounts while quick sign-in is on.

## DEM-02 limits

- Offline records are encrypted with a key held in the same browser. This protects copied files, not an unlocked device.
- Open Field capture once while connected before going offline.
- Photographs and location are not captured.

## DEM-03 limits

- The department officer works in this application; no departmental system is connected, and the screens say so.
- Evidence is recorded as a reference or note; files are not uploaded.
- One department account (Labour). Referrals to other departments have no account to answer them.

## DEM-04 limits

- Vehicle, driver and licence details are typed in; no transport registry is checked.
- Skill passport records are not yet updated from training completion.
- The employment officer chooses from workers at their own centre only.

## DEM-05 limits

- The report covers four measures from this application's records; it is not the full set of MIS indicators.
- The query offers fixed questions. No free text is turned into a query.
- Counselling evidence is a reference or note; files are not uploaded.
- Certificates shown to the worker are completed training records, not issued certificates.
- One counsellor account, scoped to its centre.

## Running the three services

| Folder | Command | Address |
| --- | --- | --- |
| `api` | `npm run dev` | http://localhost:4000 |
| `ai` | `.venv\Scripts\python -m uvicorn main:app --port 8000 --env-file .env` | http://localhost:8000 |
| `web` | `npm run build` then `npm start` | http://localhost:3000 |

First time for `ai`: `python -m venv .venv`, `.venv\Scripts\python -m pip install -r requirements.txt`, copy `.env.example` to `.env`.
Recovery rehearsal: `npm run recovery` in `api` (reads the service key from `web/.env.local`; exports are written to `backups/`, which holds personal data and is not committed).
Assistant tests: `.venv\Scripts\python -m unittest test_main` in `ai`.

## DEM-06 to DEM-08 limits

- Model `gemini-3.5-flash-lite`. Without a key, or when Gemini is slow (over 8 seconds) or unavailable, answers quote the approved passages. Exact-reference questions are always quoted.
- Search is exact reference and word matching in English and Telugu, re-ordered with Gemini embeddings when a key is set. There is no pgvector index.
- Knowledge sources are kept in the Core database behind their own permissions, not in a separate knowledge database.
- A cross-language answer needs the passage to carry a Telugu text.
- Sources are typed as passages; files are not uploaded.
- Recovery exports tables and restores them into an embedded PostgreSQL. It is not `pg_dump`, and sign-in accounts and number sequences are not carried over.
- The assistant service has no Vercel deployment configured.


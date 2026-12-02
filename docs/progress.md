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

## BOCW registration display

- The worker registry shows each worker's Board registration status and number, and can be searched by number (`0011_bocw_visibility.sql`).
- Four states are shown: registered, applied, expired or lapsed, not registered. The facilitation officer sees the state when choosing a worker and is told when a welfare referral is for a worker without a valid registration; the referral is not blocked.
- Numbers are typed in. There is no import from the Board's own registry, and nothing is checked against its number format.
- The registration acknowledgement is a branded sheet with the Board header, details, documents, consent, QR code and officer and seal lines.


## Review gaps after DEM-01 to DEM-04 (2 Dec)
Migration `0012_review_gaps.sql` (run it on the Supabase project, then `npm run setup:accounts`).

| Gap | What changed |
|---|---|
| Plan follow-up not in the work queue | A follow-up shows on the work queue (S03) and dashboard of the person named as owner (registration, supervisor, counsellor, facilitation, training). Overdue ones are marked. |
| Linked duplicates still listed twice | A record linked as the same person is hidden from the worker registry and the profile picker; the surviving record is shown once. |
| DEM-02 dropdown | The worksite choice leads with the construction company: company · site · reference. |
| DEM-03 department officer saw nothing | The one department officer account now serves every department (no department set means all). A department set on an account still limits it. |
| Acknowledgement number | The system issues `ACK/<dept>/<year>/<number>` when the officer acknowledges; the officer may type the department's own number instead. Deficiency has four reasons to pick from, or any text. Each referral states who has it and what happens next. |
| DEM-04 wage | A vacancy takes an amount and a period (day, week, month) and shows ₹ with the period everywhere it appears. |
| Spot offers and filled positions | The employer workspace and home show positions filled and every spot offer with its job mela. |
| Joined on | Offers show Accepted on (set when the worker accepts). The joining date may be ahead of today: the offer stays accepted and reads Joining on until the date has come. The worker sees both. |
| Trip readings | Exit reading is required at departure and arrival reading at completion (not lower than exit); distance travelled is shown. |

Limits: the department officer has no per-department split (one account serves all five); a joining date ahead of today turns to "joined" only when the officer saves it again on or after that day; fuel and route details are not recorded.

## Worker finder, documents, fee, schemes (2 Dec, evening)
Migration `0013_documents_payments_services.sql`; run it after 0012, then `npm run setup:accounts` (adds twelve workers registered before ILAC, with ILAC and BOCW numbers).

| Request | What changed |
|---|---|
| Profile page: search or scan | S13 (and S12, S43) open with Search worker and Scan QR, and list the first ten workers by name. Search takes name, ILAC number (WRK-…), BOCW number or mobile; one match opens straight away; a scanned or typed QR code (`ILAC:WRK-…`) opens that worker. Records linked as the same person are not listed. |
| Documents | Beside Mark received: Upload document (picture or PDF, reduced to a small file) and Scan document (reads the worker's details onto a page in about six seconds, then stores it in about a second). The file is stored in `document_files`, opened only by the registration desk and supervisor, and marks the document received. |
| BOCW at intake | Choosing Registered asks for the number, valid-until date and the card (upload or scan), all required, enforced in the database too. |
| Fee | Intake and the profile record the registration fee: cash or UPI, amount, receipt or UPI transaction number. The default amount is ₹55 and can be changed per payment. |
| Worker sign-in | The worker account asks for a mobile number and a code; other roles keep username and password. |
| Services | The worker's request names the person it is for (self or a family member) and the scheme. New S43 Welfare schemes lists nine Board schemes and who in the family is eligible. |

Update: search results appear as you type (Enter opens a single match); Upload attaches the worker's copy at once and Scan opens a pop-up scanner; the fee follows the Mana Mithra description: ILAC access ₹0, e-Shram ₹0, welfare scheme registration ₹55.

Limits: the ₹55 amount follows the description supplied, not a Board order; amounts of benefits other than the ₹50,000 unregistered-worker relief are not shown; "scan" draws the document from the record because no scanner is attached, while the camera and file picker handle real documents; QR reading by camera needs a browser with barcode detection, otherwise the code is typed or read by a barcode scanner.

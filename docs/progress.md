# Progress

| Date | Scope | State |
| --- | --- | --- |
| 30 Nov | Foundation: sign-in, 13 accounts, role menus, shell, identity and audit schema, `/me` | Built; all 13 sign-ins verified against the Supabase project on 1 Dec, running locally |
| 1 Dec | DEM-01 (S05, S10-S15, S35, S39) | Live on the Supabase project; pages, access and refusals checked there. Full save flow tested on the local stand-in only |
| 1 Dec | DEM-02 (S16-S18) and worker profile with QR and e-card (S39) | Live on the Supabase project; pages and offline reload checked there. Save and sync flow tested on the local stand-in only |
| 1 Dec | DEM-03 (S19-S22, S36) | Not started |
| 2 Dec | DEM-04, DEM-05 (S23-S33, S37, S39-S42) | Not started |
| 3 Dec | DEM-06 to DEM-08 (`ai/` service, S06-S09, S38) | Not started |
| 4 Dec | Rehearsal, fixes, deployment | Not started |

## Decisions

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


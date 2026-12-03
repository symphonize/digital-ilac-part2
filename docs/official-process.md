# How the AP Labour Department processes work today, compared with Digital ILAC 2.0

Prepared 3 December 2026 from ten Labour Department user manuals (screenshots dated May to November 2026)
and the public script of labour.ap.gov.in. Personal details visible in the screenshots are left out.
Some screens hold test entries (₹1 payments, "test test" descriptions), so counts and amounts in them
are not production figures. Rules marked "seen on screen" are what the system does, not a Government Order.

## 1. BOCW worker registration (Form XXVII)

### Eligibility
- Age 18 or above and below 60 (form validation). Workers above 60 are made inactive automatically.
- 90 days of construction work in the previous year, by self-declaration (form to be signed, authenticated and uploaded as PDF).
- Aadhaar number with OTP.

### Data collected
| Section | Fields (* = marked mandatory) |
|---|---|
| Worker | Aadhaar*, name*, father/husband name*, gender*, date of birth*, phone*, religion*, caste*, sub-caste*, marital status*, alternate number |
| Family (repeatable) | Name*, relation*, date of birth*, Aadhaar*, nominee*, share of benefit % |
| Bank | IFSC*, bank, branch, account number* (twice), name in account* |
| Address | State* (migrant flag), district*, mandal*, village*, door, ward, landmark, town, PIN*, present same as permanent* |
| Other | VB-GRAM G worker and job card, trade union member with union name and registration number |
| Workplace | Employer, construction/organisation, trade*, training needed*, district, mandal, village, door, PIN* |
| Uploads | Passport photo*, signature* (JPG/PNG, 1 MB), self-declaration* (PDF, 1 MB) |
| Payment, declaration | Years, amount, captcha, legal declaration (English and Telugu) |

### Fee and validity
- ₹50 once, plus ₹12 for each year, 1 to 5 years: ₹62, ₹74, ₹86, ₹98, ₹110. Renewal: ₹12 per year.
- Paid through SBI ePay (card, net banking, UPI, NEFT, SBI branch). Order number: `LB` + 13 digits.
- Notice on the form: offline challans accepted only up to 31 August 2026; online only from 1 September 2026.
- New registration validity seen: registration date plus the years bought. Renewal validity seen: ends 31 March.
- ID card note (Telugu): renew every year, or once in five years, before 20 April.

### Steps and statuses
Enter → upload → preview → pay → final submit → **Pending at ALO** → ALO selects **Approve / Return / Reject** → ID card.
A failed payment is retried with **Re-payment**.

### Two different numbers
| Number | Pattern seen | Notes |
|---|---|---|
| Worker ID | `BOCREG-<district>-<year>-<serial>` | Six dated examples rise from 6315 (25 Aug) to 13780 (30 Sep) across WG, ATP, ELR and NTR, so the serial appears to be statewide |
| Registration number | `<ALO office code>/<district>/<year>/<serial>`, e.g. `ALOBHVM1/WG/2026/0000` | Printed in red on the ID card |
| Older registration ID | `<ALO office code>/<year>/<5 digits>`, e.g. `ALOKKLU/2021/00000` | With an older Worker Id such as `B` + office and year digits + serial |

### ID card
Front: Board name, registration number, name, father/husband, occupation, phone, date of birth, masked Aadhaar,
date of registration, valid until, photo. Back: address, registering officer (Assistant Labour Officer) signature, QR code, renewal note.

## 2. Other worker processes
| Process | How it works |
|---|---|
| Legacy registration | ALO enters Form XXVII plus old registration ID, registration date, valid-until date and the old ID card file |
| Renewal, older records | ALO list with counts (total, Aadhaar missing, renewal pending, pending at ALO, completed); open a record, fill what is missing, give challan details or pay |
| Renewal, new records | Search by Registration ID, Worker ID, Aadhaar or mobile; details load read-only; choose years; pay. Enabled only after the renewal is due |
| Delete duplicate or inactive | Search by old registration ID or Aadhaar; delete with remarks. Over-60 list shown separately |
| Other ALO services | Edit worker, Aadhaar seeding, duplicate ID card, transfer between offices, ALO jurisdiction mapping |
| Public status check | Registration ID, mobile or Aadhaar plus captcha: name, number, Aadhaar, father, trade, registration date, validity, district, ALO |

## 3. Grievance and industrial dispute
- Filed by a worker/individual or advocate after user registration (mobile verification code, then password).
- Fields: worker (including e-Shram UAN), establishment (including LIN), category and sub-category, amount claimed, description; signed grievance, attendance extract, appointment letter, salary slip.
- Number seen: `<district>-<category>-<sub-category>-<serial>-<month>-<year>`.
- Routed to an officer by the establishment's address.
- Officer actions: Accept, Return/Reject, Admit under ID Act, Edit, Forward to another officer.
- Accepted: officer uploads a letter, holds a joint meeting, records it. Admitted under the ID Act: conciliation date and venue, with a running time limit (about 45 days on screen). Ends Closed.

## 4. Quasi-judicial claims
- Filed by an applicant or advocate: Act, applicants, opposite parties, claim details, documents (petition, FIR and others), venue.
- Decided by the Assistant, Deputy or Joint Commissioner of Labour: Accept, Return/Reject, Under review, Disposed.
- Hearings with docket sheet and next date; notice and meeting link by e-mail; virtual attendance; cause list and claims diary.

## 5. Digital Labour Chowk (Android app `org.indusaction.dlcap`)
- Worker: register with mobile OTP; basic details; ID (Aadhaar, PAN, driving licence or voter ID); skills, daily rate, availability; work history with payment status and rating; education with certificate; find jobs by district or map; apply; track "under review".
- Employer: register; ID and labour licence number; work categories; post a job at the work location (latitude and longitude captured) with dates, people, hours, rate, tools, facilities; find workers by district, skill and rate; call them.

## 6. Roles: real ones against our 13 logins
| Our login | Real counterpart in the manuals | What the real role does | Fit |
|---|---|---|---|
| Registration and field officer | None as a separate post; the ALO login does assisted registration | Enters Form XXVII, uploads, takes payment | ILAC adds a front desk. It prepares and submits; it does not approve BOCW registration |
| Centre supervisor | None | – | Our verification is of the ILAC record only and must not read as BOCW approval |
| Department officer | Assistant Labour Officer (ALO) | Approves registration and renewal, deletes, transfers, handles grievances, signs the ID card | Largest gap: our login only handles referrals |
| District officer | Assistant / Deputy / Joint Commissioner of Labour | Quasi-judicial claims, hearings, oversight | Ours is escalation and reports only |
| Facilitation officer | None | – | ILAC role; closest real process is filing a grievance for a worker |
| Employment officer, Employer | Digital Labour Chowk employer | Posts jobs, finds and contacts workers | Job mela and offers are ILAC additions; no job mela in these manuals |
| Worker | Portal user and Labour Chowk worker | Registers, checks status, files grievances and claims, applies for jobs | Close for self-service; no public status check in ours |
| System administrator | Not shown (portal built by APCFSS) | – | Cannot be compared |
| Training, Counsellor, Knowledge publisher, Restricted officer | Not in these manuals (training appears only as "Do you need training?") | – | ILAC / tender roles |
| (none) | Advocate, trade union | Files claims and grievances; union registration | Not in our demo |

## 7. Where our application differs from the official process
| Topic | Ours now | Official | Suggested change |
|---|---|---|---|
| Fee | ₹55, cash or UPI | ₹50 + ₹12/year; online only since 1 Sep 2026 | Years selector; amount calculated; record online reference |
| Age | No BOCW age limit | 18 to below 60 | Block "applied/registered" outside it |
| Numbers | One free-text BOCW number; seeded as `AP/GNT/BOCW/…` | Worker ID and registration number | Use the official patterns in the data |
| Renewal | Any future date, any time | When due; years chosen; ends 31 March | Years selector |
| Approval | Centre supervisor verifies | ALO approves BOCW | Wording; show ALO status separately |
| Declaration | Consent tick | Signed 90-day self-declaration PDF | Add as a required document for BOCW applicants |
| Aadhaar, bank, caste | Not collected | Collected | Leave out of the demo unless the Board asks; these are sensitive |

## 8. Not answered by these documents
- Official rules behind the number serials and the validity dates.
- How a worker registers without an ALO (WhatsApp, secretariat).
- Cess, welfare scheme claims and their approvers.
- The portal also carries a notice that the Part I RFP (APBOCWWB/ILAC-DIGITAL-PI/2026-27/01) and Part 2 EOI (…-P2/2026-27/01) were cancelled. Confirm the current status with the Board.

# Project State

**Project:** Élő Víz
**Current Phase:** 04
**Current Phase Name:** Simple Bible Reader
**Current Plan:** 04-35
**Total Plans in Phase:** 34
**Status:** Complete
**Progress:** 100% (34/34 plans complete)
**Last Activity:** 2026-12-28
**Last Activity Description:** PDF-főcím kihagyása és kézi sortörés kikapcsolása
**Paused At:** Következő termékfeladat
**Tesztelési döntés (2026-12-16):** Helyi teszt és próbaadat. Éles ellenőrzés csak külön kérésre.

## Latest Implementation
- **04-35 · PDF-főcím és listaelemek** — a felismert főcím csak az oldalcímben szerepel. A kézi sortörések külön kezelése kikapcsolva, a 8–10. lecke webes cikke frissült. Lásd `phases/04-simple-bible-reader/04-35-SUMMARY.md`.
- **04-34 · Next.js 16.5.3** — a régi verzióval reprodukált Google Fonts buildhiba a frissítéssel megszűnt. 151 teszt és helyi böngészőpróba. Lásd `phases/04-simple-bible-reader/04-34-SUMMARY.md` és `04-34-VERIFICATION.md`.
- **04-33 · Tanulmányűrlap** — kompakt téma- és videóválasztók, kiemelt éles PDF és verziószámmal jelzett csere. 151 teszt és helyi böngészőpróba. Lásd `phases/04-simple-bible-reader/04-33-SUMMARY.md` és `04-33-VERIFICATION.md`.
- **04-32 · Kézi sortörések** — Google Docs PDF-ből a listaelemek és bekezdések megtartják a kézi töréseket. A 8. lecke webes változata frissült. Lásd `phases/04-simple-bible-reader/04-32-SUMMARY.md`.
- **04-31 · Téma hozzáadása a tanulmányűrlapon** — felugró szerkesztő, az új téma azonnal kijelölve, a tanulmány mezői és a PDF megmaradnak. Lásd `phases/04-simple-bible-reader/04-31-SUMMARY.md`.
- **04-30 · Hírlevél-domain ellenőrzése** — a biztosan hibás cím jelzése az e-mail-mezőnél, Neon- és Resend-hívás nélkül. Lásd `phases/04-simple-bible-reader/04-30-SUMMARY.md`.
- **04-29 · Oldalgyorsítótár** — a tanulmány- és sorozatrészletek az első megnyitástól cache-ben vannak. Statikus sorozatlista és Biblia-nyitóoldal. Lásd `phases/04-simple-bible-reader/04-29-SUMMARY.md`.
- **04-28 · Webes tanulmány-előnézet** — belépéshez kötött verziónézet a
  szerkesztőségben. A feltöltött csere külön mentődik, az előnézetből
  hagyható jóvá. 146 teszt, 10 izolált SQL-próba és mobil/asztali
  végigpróbálás. Lásd `phases/04-simple-bible-reader/04-28-SUMMARY.md`.
- **04-27 · Kattintható igehelycím** — teljes könyvnév és lenyitható címsor,
  nagyobb függőleges térköz a tanulmányi hivatkozások mezőjében.
  146 teszt és 320–1280 px-es böngészős ellenőrzés.
  Lásd `phases/04-simple-bible-reader/04-27-SUMMARY.md`.

- **04-26 · Könyv-, fejezet- és versválasztó** — az igeablakban gépelés
  nélküli, háromlépéses választás, teljes fejezet és tanulmányi hivatkozások.
  Statikus, késleltetve töltődő Károli-index. 145 teszt és 320–1280 px-es
  böngészős ellenőrzés. Lásd `phases/04-simple-bible-reader/04-26-SUMMARY.md`.

- **04-25 · Teljes fejezet az igeablakban** — a hivatkozott vers körüli
  fejezetek olvashatók a tanulmány melletti olvasóban. A kijelöléshez ugrás,
  mobil és asztali görgetés, 145 teszt, lint és build ellenőrizve.
  Lásd `phases/04-simple-bible-reader/04-25-SUMMARY.md`.

- **04-24 · Olvashatóbb Biblia és igeablak** — tömörebb könyvtár és fejezetválasztó,
  19,2–22,08 px-es Biblia-szöveg, telefonon teljes képernyős és külön görgethető
  igeablak, asztalon szélesebb Biblia-oldalsáv. 145 teszt, lint, build és mobil/
  asztali böngésző ellenőrzés sikeres. Éles `a40b609`, a fejezet ismételt kérése Vercel HIT.
  Lásd `phases/04-simple-bible-reader/04-24-SUMMARY.md`.

- **04-23 · Neon futtatási költség** — az éles végpont 0,25–0,5 CU és
  300 mp automatikus alvás. Ellenőrzött csomagolt Károli-szöveg, publikáláskor
  frissülő tartalomcache, szünetelő adatbázisos mérés. Ismételt olvasás
  nulla SQL, 145 teszt, sikeres admin-visszavonás és újrapublikálás.
  Éles `f8c3ff8`, az ismételt Biblia-kérések Vercel HIT-ek.
  Lásd `phases/04-simple-bible-reader/04-23-SUMMARY.md`.
- **04-22 · PDF-lábjegyzetek** — egy vagy több csillaggal jelölt végjegyzetek az
  olvasóban információs gombon. Kérdésvégi válaszvonalak kihagyása, a 7. lecke
  pontos PDF-azonossága és nyers kivonata ellenőrizve. 144 teszt, lint és build.
  Éles `3e23fb3`, mobil kattintás és asztali billentyűzetes ellenőrzés sikeres.
  Lásd `phases/04-simple-bible-reader/04-22-SUMMARY.md`.
- **04-20 · PDF-cím és üres válaszvonalak** — éles kiadás `f91dc55`.
  Lásd `phases/04-simple-bible-reader/04-20-VERIFICATION.md`.

- **04-19: Tanulmánysorozatok mellékleteinek kezelése** — separate Leckék /
  Mellékletek groups with independent ordering, admin type selection, full existing
  study/PDF reader support and lesson-only previous/next navigation. Completed and
  deployed on 2026-11-18; per-lesson recommended-supplement links remain deferred.
- Plan: `phases/04-simple-bible-reader/04-19-PLAN.md`; requirement REQ-34.

## Delivered

- Plan04-19: separate lesson/supplement groups, independent ordering, admin type
  selection/defaults, public filtering/counts/SEO and lesson-only navigation.
  137tests/tsc/lint/build, isolated transactional probes and desktop/mobile browser
  pass. Production migration preserved all existing row checksums; d4aa693 /
  dpl_CDrqV5ybaJZ8Mk853C8QFA8pCAbh READY with www.eloviz.hu alias; live checks pass.
  Own test tab closed/verified, synthetic fixtures removed; dev service retained.
  Isolated Neon branch retained with 300s autosuspend (management connector no
  longer exposed after reconnect; no expiry/deletion configured).

- Sender-profile follow-up: assets/brand/living-water-profile-1024.png exported
  directly from1254px original and visually/dimension/alpha verified (03-38 notes).
  No account/DNS/runtime changes; Google profile setup and avatar trial pending.

- Plan04-18: three exact owner copy edits published (Nyomtatás in public/admin,
  shorter newsletter intro).6newsletter tests/lint/build and live label pass.
  cd4f7d8 / dpl_GcmTmqGTDCW9ZyTRpfrkBd1T1GM8 READY. No email sent.

- Plan04-17: PDF page-break/list separation and original numbering preserved;
  affected chapter repaired from original PDF with backup, references unchanged.
  132tests/lint/build/tsc and live HTML/PDF pass. f0e4733 /
  dpl_2n9THJhmgPwEwkTNJoTZdRopR6jJ READY. Browser disabled in Work settings;
  visual/click review unavailable; no tabs changed.

- Plan04-16: Managed Turnstile with server token/action/hostname verification,
  responsive retry UI and fail-closed behavior;128tests/build/action+live browser
  pass.78pending removed with private backup,2named pending+3active unchanged.
  a58df83 / dpl_Yns2ND8yoPocJ4x9ocxRSdYNfi8J READY; real validation/admin/logs
  verified. Opera test closed; owner tabs preserved; IAB error close guard blocked.

- Plan04-15: optional PDF before first save; atomic study/series/document/article/
  reference creation, inline errors retain entries/File.122tests/build, actual
  rollback/Blob cleanup and responsive built-browser checks pass; bf7fe29 /
  dpl_2P8V5tvzb8xU2KkunJauhL7DVdLr READY. Live guard/HTTP/logs verified.
  Tab3 closed, owner/pre-existing tab1 preserved; tab2 error-page close blocked.

- Plan04-14: red+underlined PDF text becomes optional inline hidden answers on
  fresh extraction; accessible reveal/hide, intact bold/Bible links.116tests/build
  and responsive keyboard checks pass; b04a1be /
  dpl_2ozugHVNWSnDVCgJYTLmFUh5NG6a READY, live/cleanup verified.

- Plan04-13: native PDF bold weight now joins red-to-bold on fresh extraction;
  compatible v4 article, font families ignored.110tests/build/browser passed;
  60dc865 / dpl_2tfDcZUKCXg7STDwstiG2cj5FKvx READY and live verified.

- Plan04-12: compact public pages/featured study, earlier series chapters, hidden
  empty collections with direct URLs retained; subscription background scroll
  locked.107tests/build/browser pass; d11c5ee /
  dpl_J98uKM4oBb4neYS4u2Qcu1vNQxgi READY and live verified.

- Plan04-11: red PDF words become bold on new upload;106tests/build and colored
  fixture passed; a073c10 / dpl_HSmxBBC74fagATmaRpcigux9vm58 live verified.

- Plan04-10: full intro/summary newlines live;6f7b835 verified, text unchanged.

- Plan04-09: normal sidebar restored when reader closed; full available height
  when open, close/Escape, retained passage, scroll/focus and mobile checks passed.
  Lint/build passed; f2a90a1 / dpl_58xC65MqsdUU9qSVocYrAeoAFj2V live verified.

- Plan04-08: authorized modern-reader links recommended; attribution/API access
  does not clear onsite text. See research/2026-10-14-modern-bible-links-and-permissions.md.

- Plan04-07: clickable study references, sticky Bible inspector/mobile modal,
  chapter context and arbitrary lookup; canonical data and scroll/focus verified.
  Reviewed as useful; d578490 / dpl_HhFofN5DQoG9MMypUwmM819SaHuq READY,
  live API/browser/console/runtime checks passed. No stored-study/translation changes.

- Plan04-06: open Biblica NT and historical Hungarian candidate licences/coverage
  researched and documented with source-quality/numbering audit prerequisites;
  no new translation ingested. See research/2026-10-14-hungarian-open-bible-editions.md.

- Plan04-05 corrects04-04 placement: one sidebar button reveals all study links
  inline beside verses; no sidebar results. Deployed17e6bb3 /
  dpl_7NuXswbKmpu8b8KUPN7DgvJGULYS READY; build and live browser/log checks passed.

- Plan 03-39: PDF list/quote and reference-list rules fixed, target source-preserving
  regeneration done, summary/body separation and series index improved. 95 tests,
  build and actual responsive browser checks passed. Deployed cae4459 /
  dpl_BgdgydiEUyXiZtXro1e3hS6GWCSV READY; live browser/HTTP/PDF/log checks passed.

- Plan 03-38: approved revised F used in header/footer and browser/touch icons;
  restrained navy/gold palette with existing light reading layout retained.
  Build, responsive rendering, asset delivery and contrast passed; deployed 0c99fcc
  / dpl_BZXh5DfMq4frfcvieNgdW5wkmrvj READY, live checks/logs passed.

- Plan03-37: revised F icon selected; assets retained, integrated in03-38.

- Plan 03-36: actual Gmail Inbox receipt and built-in browser confirmation work.
  Open Gmail view was stale; no sending failure reproduced. Both authorized test
  accounts remain confirmed and active; no mailbox/DNS configuration changes.

- Plan 03-35: protected portable newsletter export reconciles own consent records
  with provider opt-outs/blocks and delivery history; migration/rollback guide.
  Resend still sends weekly; actual replacement remains a future scoped task.

- Phase 04-02/03: Hungarian book/chapter reader, reference lookup, exact verse
  anchors, SEO/sitemap, visible attribution, inclusive current-document study
  matching, draft/obsolete-reference exclusions and reciprocal study links.
- Phase 04-01: reviewed Károli 1908 Public Domain sources, pinned checksums and
  three verified omission supplements; 66 books/1189 chapters/31171 verses
  imported transactionally into production with exact read-back verification.
- Hungarian topic, PDF-study, and YouTube-video library with dedicated public pages and relations.
- Versioned PDF upload with validation, extraction, evidence-backed automatic reference finalization, canonical OSIS ranges, and normalized Hungarian display labels.
- Password-protected editorial admin with publication lifecycle, ordering, SEO fields, relations, and safe deletion.
- Living-water visual identity, Revelation 22:17 invitation, responsive layouts, sitemap, canonicals, structured data, and controlled PDF delivery.
- Five seeded topics, three polished study PDFs, and one verified Hungarian BibleProject video.
- Legacy code and database tables retired after local private backup; old routes permanently redirected.
- Text-readable study PDFs now publish a safe semantic HTML reading view while the original PDF remains downloadable.
- Study-study and study-video relationships are bidirectional, editable from either side, and presented in public detail sidebars.
- Production PDF uploads now use explicit legacy-token or request-context OIDC
  Blob authentication, cannot silently fall back to Postgres, and include a
  checksum-verifying migration path for legacy database-backed documents.
- First-visit development notice, consented email signup, and protected subscriber
  overview are deployed; confirmed signup, weekly Resend delivery, native unsubscribe, and Vercel scheduling are live in 03-34.
- Ordered study series, chapter PDFs/URLs, author/source metadata, admin ordering,
  add-next defaults, contents and previous/next links are implemented in plan 03-33.

## Verification Snapshot

- Earlier baseline and deployment evidence retained in phase03/04 plan verification
  and summary files; no historical evidence removed from those files.
- Phase04-11:106tests, lint/build/TypeScript, actual colored PDF/source render,
  responsive article/Bible-link checks and exact production SHA/PDF verified.
- Phase04-12:107tests and read-only visibility/empty-series fixtures pass; desktop,
  tablet and phone layouts/scroll isolation reviewed; lint/build/TypeScript pass.
  Exact-SHA deployment, live HTTP/layout/modal and runtime-log checks pass.

## Next Decision Gate

- 04-19 is complete. Additional Bible editions, per-lesson recommended supplements
  and Phase 05 remain later work awaiting product prioritization.

- Additional-edition shortlist ready; select editions before implementation.
  Biblica open NT recommended for modern wording; historical full/NT candidates
  have separate corpus/canon/numbering audit needs. Current reader correction live.

- Károli 1908 chosen on 2026-10-13; source/reuse verification complete in
  `.planning/research/2026-10-13-karoli-1908-source.md`. Reader is implemented;
  Phase 05 concordances and additional translations await product prioritization.
- On the next new PDF revision, spot-check the automatically generated heading
  and paragraph structure; extraction and storage are automatic, while manual
  HTML correction remains intentionally out of scope.

## Workflow Preference

- After each completed and verified implementation workflow, stage, commit, and push the changes to `origin` unless the user explicitly requests local-only work.

## Session

**Last Date:** 2026-12-28
**Stopped At:** Befejezett 04-35, helyben ellenőrizve
**Resume File:** 04-simple-bible-reader/04-35-VERIFICATION.md

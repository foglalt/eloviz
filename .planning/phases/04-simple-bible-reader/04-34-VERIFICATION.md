# 04-34 · Ellenőrzés

- Ugyanaz a helyi, kiterjesztés nélküli, `&` jeleket tartalmazó Nunito URL a Next.js 16.2.1 alatt visszaadta a Vercel hibaüzenetét. A 16.5.3 sikeresen lekérte a helyi WOFF2-fájlt, és befejezte a buildet.
- 151 teszt sikeres. A `gtd verify` lint- és produkciós build-ellenőrzése, valamint a külön `tsc --noEmit` sikeres. A lintben két korábbi `bible-repository.ts` figyelmeztetés van.
- A 04-33 Chromium- és PGlite-próbája az új Next.js-verzióval is sikeres 1240, 390 és 320 képponton. Ellenőrizve a témák és videók kezelése, a tanulmány mentése, a PDF-verziók feltöltése, cseréje és hozzáférése.
- A helyi ellenőrzés próbaadatot használt. A kiadási állapot a Vercel produkciós kiadásához rendelt commit és domain alapján ellenőrizhető.

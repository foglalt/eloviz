# 04-33 · Ellenőrzés

- 151 helyi teszt sikeres. A `gtd verify` lint- és produkciós build-ellenőrzése, valamint a külön `tsc --noEmit` sikeres. A lintben két korábbi `bible-repository.ts` figyelmeztetés maradt.
- Chromium és helyi PostgreSQL-próbaadatok (PGlite) 1240, 390 és 320 képponton. A választók zárva indulnak. Ellenőrizve az ékezetfüggetlen keresés, a csatornanév szerinti találat, a hozzáadás, az eltávolítás, a fókusz és a mentett téma- és videókapcsolat. A keresés, kijelölés és eltávolítás nulla SQL-utasítást futtatott.
- Az új téma mentése egy SQL-utasítást futtatott. A foglalt cím hibája mellett a leírás megmaradt. Sikeres mentés után az új és a korábbi téma, a tanulmány címe, az összefoglaló és a kiválasztott PDF is megmaradt. A helyi böngésző a Ctrl+S témamentést is ellenőrizte.
- Két új PDF feltöltése után a v1 maradt éles. A v2 az előnézetből vált nyilvánossá. A korábban nyitott v3-előnézet jóváhagyása elavult állapot miatt hibajelzést kapott. Belépés nélkül a v2 PDF-je 200-as, a leváltott v1-é 404-es választ adott. Üres vázlatnál az első feltöltés kijelölte a PDF-et, a második külön verzióként mentődött.
- A szerkesztői oldal belépés nélkül átirányított. A böngészőpróbák helyi adatbázist, mintafájlokat és helyi bélyegképadatot használtak. Éles URL-t és Neon-adatbázist a próbák nem hívtak.

# 04-31 · Ellenőrzés

- 150 helyi teszt, TypeScript-ellenőrzés és build sikeres. A lintben nincs hiba, két korábbi figyelmeztetés maradt a `bible-repository.ts` fájlban.
- Helyi PostgreSQL-próba 1240 és 390 képponton. Megnyitáskor fókusz a címmezőben, Escape után visszatérés a gombra. A foglalt cím hibája mellett a leírás megmaradt. Siker után az új és a korábban jelölt téma is bejelölve látszott, a szűrő kiürült, a cím, az összefoglaló és a fájl megmaradt.
- Témánként egyetlen SQL `INSERT` futott és a tanulmány nem mentődött a felugró űrlap elküldésekor. Asztalon a Ctrl+S is csak a témát mentette. A külön tanulmánymentés mindkét témakapcsolatot és a PDF-et rögzítette. A szerkesztői oldal belépés nélkül átirányított.
- A teszt helyi próbaadatokat és helyi tárolást használt. A böngészős próbák után a saját tesztlapok bezárultak.
- A Vercel produkciós `3b110cc` kiadása `READY`, az `eloviz.hu` és a `www.eloviz.hu` hozzá van rendelve. Ezt a Vercel kiadási adatai igazolták, éles HTTP-próba nélkül. [Vercel kiadás](https://vercel.com/majkis-projects-b57cb72e/eloviz/J1sqgmQJQ2wKJjPNFQNBbR7Fgw9a)

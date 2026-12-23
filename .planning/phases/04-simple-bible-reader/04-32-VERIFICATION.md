# 04-32 · Ellenőrzés

- A Google Docs jelöléseit utánzó PDF.js-próbán a kézi törés megmaradt, az automatikusan tördelt sor összefűződött. A lista szerkezete, a félkövér igehely és a cikk mentési formátuma helyes.
- A 8. lecke tényleges helyi PDF-jében a cikk 50 blokkja, a listaelemek és a sorszámok változatlanok. A webes változatban 38 kézi sortörés jelenik meg, 37 listaelemet érintve. A nyers kiolvasott oldalszöveg és a sortörésektől eltekintve a látható cikkszöveg egyezik az előző feldolgozással.
- Helyi böngészőben, 375 és 1240 képponton, a kérdés és válasz egy sorszámon belül két sorban jelenik meg. Az igehivatkozás kattintható maradt, a félkövér szöveg és a rejtett válasz megjelenik az elvárt módon. A tesztlapok bezárultak.
- A helyi PostgreSQL-próba elfogadta az egyetlen cikk frissítését, egyező PDF-ellenőrző összeggel és nyers szöveggel. Az elavult azonosítókkal és korábbi tartalommal küldött ismétlés nulla sort módosított.
- A közzétett 8. lecke azonos PDF-jét egy feltételes SQL-utasítással javítottuk. A mentés a helyi ideiglenes könyvtárban `eloviz-cache-qa-20261216/lesson8-production-before-line-breaks.json`. A frissítés visszatérő adatai azonos PDF-et, időbélyeget és nyers szöveget igazoltak. Éles HTTP-próba nem futott.
- 151 helyi teszt, a produkciós build, a TypeScript-ellenőrzés és a lint sikeres. A lintben két korábbi figyelmeztetés maradt.

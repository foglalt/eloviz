# 04-29 · Ellenőrzés

A két kiadást produkciós Next.js futtatással és helyi PostgreSQL-próbaadatokkal (PGlite) ellenőriztük. A lekérdezésszám a PostgreSQL-hez küldött SQL-utasításokat mutatja. A válaszidő egy helyi mintából származik.

| Útvonal | Korábbi cache-státusz | Új cache-státusz | SQL előtte és utána (első, második kérés) | Második válasz kezdete előtte és utána |
| --- | --- | --- | --- | --- |
| `/biblia` | Dinamikus, dinamikus | HIT, HIT | (0, 0) → (0, 0) | 56 ms → 10 ms |
| `/sorozatok` | Dinamikus, dinamikus | HIT, HIT | (2, 0) → (0, 0) | 37 ms → 7 ms |
| Sorozatrészlet | Dinamikus, dinamikus | MISS, HIT | (0, 0) → (0, 0) | 37 ms → 8 ms |
| Tanulmányrészlet | Dinamikus, dinamikus | MISS, HIT | (3, 0) → (1, 0) | 41 ms → 8 ms |

A régi első indexkérés hidegen kapta meg a sorozatadatokat. Az új változat az indexhez a buildben felhasználja a sitemap által is használt katalógust. A sorozatadatok hideg beolvasása önmagában kettő helyett egy SQL-utasítás. A részletoldalak közzétett slugjait a build nem generálja végig. Az első részletkérés írja az oldalcache-t, a hideg próba emiatt lassabb is lehetett. A Vercel havi CPU- és ISR-fogyasztására ebből a helyi mérésből nem adható becslés.

- A Next.js buildben a Biblia és a sorozatlista statikus, a két részletútvonal az első kéréskor előállítható. Az admin-előnézet és a PDF-kiszolgálás továbbra is dinamikus.
- JavaScript nélkül a Biblia mind a 66 könyvet megjelenítette. Hibás versszámnál megjelent a visszajelzés, a Jn 3:16 a megfelelő vershorgonyra mutatott. Mindkét ág nulla SQL-lel futott.
- A sorozatoldal megnyitása és az első lecke linkje fölé húzott egér nem indított tanulmány-előtöltést. Kattintásra a tanulmány megnyílt.
- A valódi admin űrlapokkal egy tanulmányt átneveztünk és visszavontunk, egy már 404-es válasszal gyorsítótárazott vázlatot publikáltunk, egy sorozatot átneveztünk, visszavontunk és újrapublikáltunk. Minden módosítás után az első független kérés a friss állapotot adta a részleten és az érintett navigációban. Visszavont tanulmányhoz a közvetlen PDF is 404-et adott. Az üres, publikált sorozat közvetlen URL-je elérhető maradt és a listából kimaradt.
- A névtelen admin-előnézet a belépéshez irányított át, a belépett előnézet `private` választ adott. Az éles adatbázishoz és telepítéshez a próba nem kapcsolódott.
- 146 teszt, TypeScript-ellenőrzés és produkciós build sikeres. A lintben nincs hiba, két korábbi, használatlan változóra vonatkozó figyelmeztetés maradt a `bible-repository.ts` fájlban.

A tulajdonos a további ellenőrzéseket helyi futtatásra korlátozta. A repóban nincs időzített teszt. A Bibliaolvasó HTTP-próbája már az adatbázis-kapcsolat előkészítése előtt elutasítja a távoli URL-eket, és az átirányításokat sem követi. Az URL-ellenőrzést helyben, hálózati kérés nélkül próbáltuk ki.

## Éles kiadás · 2026-12-17

- A `97cbaa4` commit helyi ellenőrzése sikeres. Mind a 146 teszt lefutott, a TypeScript és a lint hibamentes. A lintben a két korábbi figyelmeztetés maradt.
- A Vercel produkciós buildje `READY`, az `eloviz.hu` és a `www.eloviz.hu` egyaránt erre a commitra mutat. A buildnaplóban a Biblia nyitóoldala és a sorozatlista statikus, a tanulmány- és sorozatrészletek az első kéréskor állnak elő. [Vercel kiadás](https://vercel.com/majkis-projects-b57cb72e/eloviz/A1WmF4rX1BHTjdMkCX92zXrLLJnj)
- A domain hozzárendelését a Vercel kezelői adataiból ellenőriztük. A kiadáskor az éles oldalra nem ment HTTP-próba, és éles fogyasztásmérés sem indult.

# 04-23 · Neon futtatási költség

A 2026. novemberi projektfogyasztás 1 431 256 CU-másodperc (397,57 CU-óra), a korábbi számlaellenőrzés szerint körülbelül 42,14 USD nettó futtatási díj. Az éles végpont rögzített 1 CU-ról 0,25–0,5 CU-ra váltott. Az automatikus alvás 300 másodperc. A Neon az ennél rövidebb, 60 másodperces próbát elutasította. Az új végpontok projektbeállításai ugyanezek.

A Károli 1908 teljes szövege a forrásként már jóváhagyott ellenőrzőösszeggel kerül a csomagba. Új szövegkiadáskor a pinelt források és az ellenőrzőösszeg áttekintése után futtatható a `node --experimental-strip-types scripts/import-bible.ts --write-reader-data --validate-only`, majd a generált fájllal együtt kell kiadni az alkalmazást. Postgresben az import és a szerkesztési adatok megmaradnak.

A nyilvános katalógus, a Biblia jelenleg publikált tanulmánykapcsolatai és a publikált PDF-ek metaadatai tartós cache-ből jönnek. A keresés ugyanazokat a publikált adatokat olvassa. A szerkesztői műveletek az érintett cache-t azonnal lejáratják. Adatbázisból végzett rendkívüli tartalmi javítás után az érintett rekord normál adminmentésével is frissíthető a nyilvános nézet. Privát PDF és adminművelet mindig jogosultság-ellenőrzött.

Az adatbázisos oldalmegtekintés-mérés alapértelmezés szerint szünetel. A korábbi adatok elérhetők az adminban. A hírlevél heti menete változatlan. Az `AGENTS.md` előírja a későbbi változtatások adatbázis- és futási költségének mérését és a cache frissítésének ellenőrzését.

A javítás `f8c3ff8` commitja 2026. december 6-án élesbe került. Az első számlázási időszak utáni tényleges megtakarítás a forgalomtól és az automatikus alvástól függ. Összehasonlítási alapnak a novemberi 397,57 CU-órát és a december 1–5-i napi 8,76–14,73 CU-órás értékeket rögzítettük.

# 04-22 · Ellenőrzés

- Az eredeti 7. lecke kivonata egy lábjegyzetet talált a Péld 23:7 jelölésénél. A jegyzet végszakasza és az aláhúzássorok kimaradtak a cikkből. Az Ézsaiásra utaló ötlet és a közbenső megjegyzések megmaradtak.
- A teszt lefedi az egy-, két-, három- és ötcsillagos párosítást, az egymást követő PDF-oldalak lábjegyzeteit, a párosítatlan szakasz megőrzését és a kérdés beágyazott formázását.
- A célzott, írás nélküli próba a publikált dokumentum méretét, SHA-256 lenyomatát és a teljes nyers kivonat egyezését ellenőrizte. Az eredmény v8 és 47 cikkblokk.
- A teljes 144 teszt sikeres. A lint és a produkciós build eredménye a [fázisjelentésben](04-VERIFICATION.md).
- Éles Vercel-kiadás `dpl_FUsGaCgdGwzfgb1PRwkGpnHUqoFV`, `READY`, egyező `3e23fb3` SHA és `www.eloviz.hu` alias. A helyi idővonal éles címe 404-et adott.
- A célzott, cikkadatot érintő írás után a visszaolvasott v8 cikk, a PDF SHA-256, a publikációs és frissítési adatok, valamint a hivatkozásjelöltek és végleges hivatkozások egyeztek az elvárttal. A privát mentés a projekt figyelmen kívül hagyott `tmp/backups` mappájában.
- Az éles HTML pontosan egy lábjegyzetgombot jelenít meg. A külön „Megjegyzések” cím és az aláhúzások hiányoznak az olvasói szövegből. Az eredeti PDF éles letöltése 200-as, 160851 bájt és SHA-256 szerint byteazonos a forrással.
- A lábjegyzet asztali nézetben Enterrel nyílt és csukódott a Péld 23:7 linkje mellett. A 390×844-es mobilnézetben a gomb kattintással nyitotta és zárta a megfelelő szöveget, vízszintes túlcsordulás nélkül. A saját tesztlap bezárva, a viewport visszaállítva. Az éles kiadáson nem volt error/fatal szervernapló a vizsgált tíz percben.

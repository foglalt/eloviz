---
phase: 04
plan: 28
checked: 2026-12-14
status: passed
---

# 04-28 · Ellenőrzés

- 146 Node-teszt, lint és produkciós Next build sikeres.
- A 0,25 CU-ra korlátozott, lejárattal ellátott elkülönített Neon-ágon 10
  tranzakciós próba sikeres, köztük függőben lévő feltöltés, közzététel,
  elavult kiválasztás, duplikált dokumentum és visszagörgetés.
- Playwright Chromium próbában a vázlatot valódi PDF-ből mentettük. A
  Webes előnézet új lapon nyílt, a közzétett HTML szövege egyezett az
  előnézettel. Két további feltöltés alatt az első HTML és PDF maradt
  elérhető, jóváhagyás után a második vált nyilvánossá. A harmadik verzió
  elavult jóváhagyása elutasításra került. A függőben lévő verzió törölhető.
  A vázlathoz másik PDF választható a publikálási állapot módosítása nélkül.
- Az anonim előnézet 307-tel az adminbelépésre irányít. A vázlat és a még
  ki nem választott PDF 404. Másik tanulmány azonosítójával a verzió 404.
  A produkciós build bejelentkezett előnézete 200, noindex és
  Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate.
- Asztali Chromium és 390 px-es mobil Chromium alatt az igehely a Biblia
  olvasójában nyílt meg. Az iPhone 15 WebKit-próbán egy valódi lábjegyzet
  és egy rejtett válasz kinyitható volt. A próbafeltöltések az izolált
  adatbázisban tárolódtak. A mentés nem érintette az éles Blob tárhelyet.

## Éles kiadás

A `6a8f0b3` commit `dpl_HnLa4CQGTNMgfcMRPBcFGZNgzQcy` READY kiadása
az `eloviz.hu` és a `www.eloviz.hu` domainen elérhető. A minta nyilvános
tanulmány törzsének normalizált SHA-256 értéke egyezett az élesítés előtti
értékkel. Az anonim előnézet HTTP 307, Location /admin és private/no-store.
A belépett, módosítást végző ellenőrzés elkülönített Neon-ágon futott.
A külön Playwright QA-munkamenet bezárása ellenőrizve. A Neon-ág lejáratra
van beállítva.

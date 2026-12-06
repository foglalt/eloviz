---
phase: 04
plan: 24
checked: 2026-12-06
status: passed
---

# 04-24 · Ellenőrzés

- 145 Node-teszt sikeres. A lint sikeres, a Biblia-repository két korábbi
  unused-vars figyelmeztetésével. A Next.js build és TypeScript-ellenőrzés sikeres.
- A 390 × 844-es fejezetoldalon a szöveg 16-ról 19,2 px-re nőtt, a szövegoszlop
  294-ről 325 px-re szélesedett, az első vers 613 helyett 252 px-nél indul.
  1280 × 800-as nézetben a fejezet szövege 22,08 px.
- Chromium, 320 / 390 / 1280 px: testamenti ugrás, könyv és fejezet megnyitása,
  teljes fejezetszám és pontos vers keresése, vershorgony és kiemelés, kapcsolódó
  tanulmányok helyben történő megjelenítése. A vezérlők 320 px-nél egy sorban
  elférnek, a mobil eszközsor görgetéskor elérhető.
- Valós, publikált tanulmányon helyi builddel: a fejezet utolsó versére mutató
  hivatkozás közvetlenül az idézett verset nyitja. Az olvasó szövege 19,2 px,
  az önálló olvasási terület mobilon 670, asztali gépen 512 px magas volt.
  Tetszőleges vers és teljes fejezet betöltése, telefonos háttérzár, bezárás,
  görgetés- és fókusz-visszaállítás, asztali oldalsáv visszaállítása sikeres.
- A helyi ellenőrzés nem küldött analitikát. A Biblia szövegének olvasásakor a
  csomagolt állományból kiszolgáló útvonal és az előző fázis cache-e maradt aktív.

- WebKit, iPhone 15 (393 px): vershorgony, koppintással nyíló idézet,
  háttérgörgetés zárolása, pozíció és fókusz visszaállítása sikeres.

## Éles kiadás

A `www.eloviz.hu` és az `eloviz.hu` a `dpl_FEPbfgjKqriLXAw7fFYbXePnkMQc`
READY telepítésre mutat, commit `a40b609df0c0e373f63fff4ecc782261b3d8b0e6`.
A teljes Chromium-ellenőrzés az éles oldalon is sikeres 320, 390 és 1280 px-en.
A János 3 két közvetlen kérése HTTP 200 volt, Vercel MISS majd HIT. Az
igehely-API HTTP 200 választ adott és az olvasó a helyes János 3:16 szöveget mutatta.

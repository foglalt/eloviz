---
phase: 04
plan: 27
checked: 2026-12-07
status: passed
---

# 04-27 · Ellenőrzés

- 146 Node-teszt, köztük egyszavas és többszavas könyvnév, egyetlen vers,
  fejezet, fejezeten belüli és fejezetek közötti tartomány. Lint és
  produkciós build sikeres.
- A helyi builden Chromium 320, 390 és 1280 px-en ellenőrizve. A címsor
  érintéssel/kattintással és Enterrel nyitja a választót, a fordítás
  nem jelenik meg a fejlécben. A natív mező függőleges paddingje 12 px.
  Váltás versre, teljes fejezetre és tanulmányi tartományra, bezárás és
  tanulmánygörgetés ellenőrizve.
- A natív lenyitás továbbra is csak használatkor tölti le a meglévő
  statikus verse-indexet. Az API és az adattárolás változatlan.

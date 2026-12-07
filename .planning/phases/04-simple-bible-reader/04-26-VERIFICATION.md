---
phase: 04
plan: 26
checked: 2026-12-07
status: passed
---

# 04-26 · Ellenőrzés

- 145 teszt, lint és produkciós build. Az index szerepel a Next statikus
  prerender-manifestjében. A válasz 66 könyvet tartalmaz, 91 537 bájt nyersen,
  ugyanaz a JSON gzip-méréssel 4 525 bájt.
- Chromium, 320, 390 és 1280 px. Ó-/Újszövetség váltása, visszalépés
  fejezetválasztásra, mind a 36 vers János 3-ban, pontosan a 16. vers kiemelve.
  A 119. zsoltár 176. verse is választható. A teljes fejezet megnyitása,
  a tanulmányi hivatkozás választása, billentyűzetes kiválasztás, bezárás,
  görgetés és fókusz visszaállítása sikeres.
- A tanulmányhivatkozás megnyitása nem tölti le az indexet. Az első lenyitás
  egy statikus kérést indít, a további lépések és ismételt lenyitások a
  böngészőben használják az indexet.

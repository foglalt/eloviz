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

## Éles kiadás

A `d956e36` commit `dpl_FdH5sALTD7gqKqcU6zLhFDCLzXPx` READY kiadása
az `eloviz.hu` és a `www.eloviz.hu` domainen elérhető. A teljes Chromium-próba
élesben is sikeres 320, 390 és 1280 px-en. A helyi iPhone 15 WebKit-próbán
érintéssel kiválasztható volt a János 3:16, a teljes fejezet megjelent.
Az éles index HTTP 200, Vercel PRERENDER majd HIT, gzip átvitel 5 723 bájt
és az ismételt kérésnél 200 ms TTFB. A saját QA böngésző bezárása ellenőrizve.

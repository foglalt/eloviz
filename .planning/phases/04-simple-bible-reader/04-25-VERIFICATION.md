---
phase: 04
plan: 25
checked: 2026-12-07
status: passed
---

# 04-25 · Ellenőrzés

- 145 teszt, lint és éles build sikeres.
- Chromium, 390 és 1280 px-en. Az 1Móz 1:31 megnyitása megjeleníti mind a
  31 verset és a 31. vershez görget. Az olvasó elejére vissza lehet térni,
  a szöveg mindkét nézetben 19,2 px.
- A Jn 3:34–4:3 keresés mindkét teljes fejezetet mutatja, pontosan hat verset
  emel ki és a szakasz elejére ugrik. Fejezetváltáskor a következő fejezet
  az elején, kiemelés nélkül nyílik meg.
- Mobilon a megnyitott olvasó mögötti oldal görgetése zárolt. Bezáráskor
  mobilon és asztalon megmarad a tanulmány pozíciója és visszatér a fókusz.

## Éles kiadás

A `7f67eb1` commit `dpl_6gKvyJLN7RHYjZfUwyo9VtRv9Fwu` READY kiadása
az `eloviz.hu` és a `www.eloviz.hu` domainen elérhető. Mindkét Chromium
nézet próbája az éles oldalon is sikeres. A helyi iPhone 15 WebKit-próba
igazolta a fejezetvégi vers láthatóságát és a tanulmány görgetésének
visszaállítását.

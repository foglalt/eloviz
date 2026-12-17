# 04-29 · Oldalgyorsítótár és statikus Biblia-nyitóoldal

- A nyilvános tanulmány- és sorozatrészletek az első megnyitáskor készülnek el. A sorozatlista és a Biblia nyitóoldala a build során készül. A tanulmányok és sorozatok a meglévő, publikált tartalomra korlátozott adatcache-t használják. A nyilvános oldalakat az adminműveletek meglévő `updateTag` és `revalidatePath` hívásai frissítik.
- A sorozat és a hozzá tartozó részek egy SQL-lekérdezésből érkeznek. A tömeges linkelőnézeteken a részletek automatikus előtöltése kikapcsolt. Egy ismeretlen tanulmányslug ellenőrzéséhez elegendő a közös tanulmányjegyzék.
- Az igehelykeresés hibája ugyanazon a statikus oldalon, hivatkozási töredékkel jelenik meg. A hibajelzés és az érvényes igehelyre navigálás JavaScript nélkül is használható.
- A `97cbaa4` kiadás 2026. december 17-től éles. Az ellenőrzés helyi, elkülönített PostgreSQL-próbaadatokat használt. A részletes mérések, a szerkesztési próbák és a kiadás adatai az [ellenőrzésben](04-29-VERIFICATION.md) olvashatók.

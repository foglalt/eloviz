# 04-23 · Ellenőrzés

| Ellenőrzés | Eredmény |
| --- | --- |
| Korábbi éles kiinduló mérés | János 3 és Róma 8 egy-egy lekérése Vercel MISS volt, 252 és 96 ms alatt. A fejezetfolyam három SQL-olvasási típust használt a korábbi kódban. A Jn 3:16 API első kérése 766 ms, a tanulmány 226 ms. A régi éles adatbázisban nincs `pg_stat_statements`. |
| Szöveg és program | SHA-256 egyezik az ellenőrzött forrással, 66 könyv / 1189 fejezet / 31171 vers. 145 teszt, lint és build sikeres. |
| Új kiadás helyben, elkülönített Neon ággal | Az első fejezet egy, a következő két másik fejezet azonos cache-ből nulla SQL-kérést adott. Az ismételt fejezetoldalak cache HIT-ek, 6–9 ms helyi HTTP-idővel. A fejezetválasztó, érvényes/hibás igehely API, keresés, PDF-metaadat és sitemap ismételt kérései nullák. Az érvényes és hibás igehely API mindkét körben nulla. |
| Jogosultság és frissítés | A valódi admin űrlap az elkülönített ágon vázlatra állította a 7. leckét. Első kérésre HTML és PDF 404, a Biblia kapcsolatai, a kereső és a sitemap nem listázták. Újrapublikálva a módosított cím első kérésre a Bibliában is látszott. Anonim adminátirányítás, letiltott analitika és illetéktelen hírlevél-cron nulla SQL. |
| Elkülönítés | A próbaadat másolata fix 0,25 CU-val, 300 mp automatikus alvással és egyórás lejárattal. Éles adatbázis-tartalom nem módosult. |
| Éles kiadás és HTTP | `dpl_9g27NpY8LNWDjtC4apgpNf9nnP7N` READY, egyező `f8c3ff8` SHA, `www.eloviz.hu` alias. Három ismételt Biblia-fejezet és az igehely API Vercel HIT, 30–44 ms HTTP-idő a második körben. A szöveges és igehelyes keresés találatot adott, a sitemap a Biblia-fejezetet tartalmazta. |
| Éles hozzáférés | Az ismert PDF 200-as, a SHA-256 egyezik az eredetivel. Nem létező PDF 404, névtelen admin 307, jogosulatlan hírlevél-cron 401, szünetelő analitika 204 látogatói süti nélkül. Idővonal 404. |
| Neon alvás | Az éles 0,25–0,5 CU méretezés és a 300 mp időkorlát visszaolvasva. Az éles végpont `idle` állapotba került az automatikus felfüggesztés után. |

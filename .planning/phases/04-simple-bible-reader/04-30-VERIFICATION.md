# 04-30 · Ellenőrzés

- 150 helyi teszt sikeres, köztük a DNS-szolgáltatást helyettesítő MX-, Null MX-, NXDOMAIN-, IPv4-, IPv6- és átmeneti hibaesetek. A helyi build és a TypeScript-ellenőrzés sikeres. A lintben nincs hiba, két korábbi figyelmeztetés maradt a `bible-repository.ts` fájlban.
- A helyi feliratkozási próba valódi szerverműveletet hívott helyettesített Cloudflare-, DNS- és feliratkozási válaszokkal. Sikertelen Turnstile után nincs DNS-hívás. A biztosan hibás domain után nincs Neon- vagy Resend-hívás.
- A mobil feliratkozási oldalon és az asztali első látogatás ablakában a hiba az e-mail-mező alatt jelent meg. A cím és a hozzájárulás megmaradt, az űrlap hozzáférhetőségi jelzése a helyes mezőre mutatott, szerkesztéskor a korábbi hiba eltűnt. A teszt böngészője csak helyi oldalt töltött, a Turnstile válaszát helyettesítettük.
- A Vercel produkciós `600ced1` kiadás `READY`, és mindkét domain ehhez a kiadáshoz tartozik. Az ellenőrzés a Vercel kiadási adataiból történt, éles HTTP-kérés és próbaüzenet nélkül. [Vercel kiadás](https://vercel.com/majkis-projects-b57cb72e/eloviz/4G4uWwtjbBxivfZ4mTYHfEANd2Pu)

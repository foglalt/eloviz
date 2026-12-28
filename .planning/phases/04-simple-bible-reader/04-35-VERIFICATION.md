# 04-35 · Ellenőrzés

- 153 helyi teszt sikeres, köztük a több sorba tördelt főcím, a külön fejezetcím és az egy sorszám alá tartozó két kérdés próbája. A Next.js 16.5.3 produkciós buildje, a TypeScript és a lint sikeres. A lintben két korábbi figyelmeztetés maradt.
- A 8–10. lecke közzétett PDF-jeinek ellenőrző összege egyezik a feldolgozott forrással. A régi és az új cikk látható szövege a főcím és a térközök kivételével egyezik. A listaelemek száma, sorszáma, a rejtett válaszok és a nyersen kiolvasott oldalak egyeznek.
- Helyi böngészős előnézetben mindhárom leckén egyetlen főcím látszott és megmaradtak a fejezetcímek. A 10. lecke két összetartozó kérdéspárja 375 és 1240 képponton is egy-egy HTML-listaelemben maradt. Az igehivatkozások kattinthatóként jelentek meg és a válaszok kezdetben rejtve maradtak.
- Helyi PostgreSQL-próba mutatta, hogy egyetlen elavult célverzió esetén egyik cikk sem frissül. Az éles 8–10. lecke javítása sikerült, a visszaadott adatok egyező PDF- és nyersszöveg-ellenőrző összeget igazoltak. A módosítás előtti cikkek mentése a helyi ideiglenes könyvtárban `eloviz-lesson-layout-maintenance-before.json`. Éles HTTP-próba nem futott.

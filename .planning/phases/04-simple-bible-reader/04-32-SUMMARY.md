# 04-32 · Kézi sortörések a PDF-es tanulmányokban

- A Google Dokumentumok PDF-exportjában felismerhető kézi sortörés újsorként kerül a tárolt cikkbe (`pdf-layout-v9`), és HTML `br` elemként jelenik meg ugyanabban a listaelemben vagy bekezdésben. A természetes tördelés összefűzve marad.
- A meglévő cikkek továbbra is olvashatók. A 8. lecke, „A valódi és a hamisítvány” webes cikke az eredeti PDF ellenőrző összege, a kiolvasott szöveg és a korábbi tárolt cikk egyezése után frissült. Az eredeti PDF, a tanulmány metaadatai és az igehivatkozások táblái változatlanok.
- A részletes tanulmányadat cache-kulcsa a feldolgozó verzióját követi. Az első olvasás az új változatot tölti be, a későbbi kérések a meglévő gyorsítótárazást használják.

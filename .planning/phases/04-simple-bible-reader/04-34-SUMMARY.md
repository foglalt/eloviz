# 04-34 · Next.js-frissítés a Nunito buildhibája miatt

- A `fe10a26` produkciós Vercel-build a Turbopack Google Fonts URL-feldolgozásánál leállt. A `www.eloviz.hu` ekkor a korábbi `0926c52` kiadást szolgálta ki. [Hibás Vercel-build](https://vercel.com/majkis-projects-b57cb72e/eloviz/Hp19PbWVvX6yfvBVPJKo5A5f67hn)
- A Next.js 16.2.1-ről 16.5.3-ra frissült. Az új verzió tartalmazza a kiterjesztés nélküli, több paraméteres Google Fonts URL-ek javítását. A csomagzár és a generált `next-env.d.ts` típushivatkozás követte a verzióváltást. [Next.js javítás](https://github.com/vercel/next.js/pull/100277)

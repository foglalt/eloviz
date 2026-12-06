---
generated: 2026-12-06T17:49:37+01:00
status: passed
---

# Verification Report

## Summary

- Status: **passed**
- Timestamp: 2026-12-06T17:49:37+01:00

## Checks

| Command | Exit | Result |
|---|---:|---|
| `npm run lint` | 0 | PASS |
| `npm run build` | 0 | PASS |

## Detailed Output

### npm run lint

Exit code: 0

```text
> eloviz@0.1.0 lint
> eslint src scripts next.config.ts --no-warn-ignored


C:\Users\jkorm\.codex\worktrees\study-footnotes\eloviz\src\lib\bible-repository.ts
  25:11  warning  'book' is assigned a value but never used     @typescript-eslint/no-unused-vars
  25:17  warning  'chapter' is assigned a value but never used  @typescript-eslint/no-unused-vars

✖ 2 problems (0 errors, 2 warnings)
```

### npm run build

Exit code: 0

```text
> eloviz@0.1.0 build
> next build

⚠ Warning: Next.js inferred your workspace root, but it may not be correct.
 We detected multiple lockfiles and selected the directory of C:\Users\jkorm\package-lock.json as the root directory.
 To silence this warning, set `turbopack.root` in your Next.js config, or consider removing one of the lockfiles if it's not needed.
   See https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack#root-directory for more information.
 Detected additional lockfiles:
   * C:\Users\jkorm\.codex\worktrees\study-footnotes\eloviz\package-lock.json

▲ Next.js 16.2.1 (Turbopack)
- Experiments (use with caution):
  · serverActions

  Creating an optimized production build ...
✓ Compiled successfully in 4.9s
  Running TypeScript ...
  Finished TypeScript in 6.1s ...
  Collecting page data using 11 workers ...
  Generating static pages using 11 workers (0/83) ...
  Generating static pages using 11 workers (20/83)
  Generating static pages using 11 workers (41/83)
  Generating static pages using 11 workers (62/83)
✓ Generating static pages using 11 workers (83/83) in 1185ms
  Finalizing page optimization ...

Route (app)                               Revalidate  Expire
┌ ○ /                                             1d      1y
├ ○ /_not-found
├ ƒ /admin
├ ƒ /admin/feliratkozok
├ ƒ /admin/feliratkozok/export
├ ƒ /admin/sorozatok
├ ƒ /admin/tanulmanyok
├ ƒ /admin/temak
├ ƒ /admin/videok
├ ƒ /api/analytics
├ ƒ /api/bible/passage
├ ƒ /api/cron/newsletter
├ ƒ /api/documents/[id]
├ ƒ /api/newsletter/webhook
├ ƒ /api/youtube-metadata
├ ƒ /biblia
├ ● /biblia/karoli-1908/[book]
│ ├ /biblia/karoli-1908/1mozes
│ ├ /biblia/karoli-1908/2mozes
│ ├ /biblia/karoli-1908/3mozes
│ └ [+63 more paths]
├ ● /biblia/karoli-1908/[book]/[chapter]
├ ƒ /biblia/megnyitas
├ ƒ /feliratkozas
├ ƒ /feliratkozas/megerosites
├ ƒ /kereses
├ ○ /robots.txt
├ ○ /sitemap.xml                                  1d      1y
├ ƒ /sorozatok
├ ƒ /sorozatok/[slug]
├ ○ /tanulmanyok                                  1d      1y
├ ƒ /tanulmanyok/[slug]
├ ○ /temak                                        1d      1y
├ ƒ /temak/[slug]
├ ○ /videok                                       1d      1y
└ ƒ /videok/[slug]


○  (Static)   prerendered as static content
●  (SSG)      prerendered as static HTML (uses generateStaticParams)
ƒ  (Dynamic)  server-rendered on demand
```

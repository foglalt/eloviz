import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";

export const PUBLIC_CONTENT_TAG = "public-content";
export const BIBLE_STUDY_LINKS_TAG = "bible-study-links";

// Keep names explicit and arguments bounded by the published catalog. These
// loaders must never read cookies, draft records or account-specific data.
export function cachePublicContent<Args extends unknown[], Result>(
  key: string, load: (...args: Args) => Promise<Result>,
  tag = PUBLIC_CONTENT_TAG,
) {
  return cache(unstable_cache(load, ["eloviz-public-v1", key], {
    tags: [tag],
    revalidate: 86_400,
  }));
}

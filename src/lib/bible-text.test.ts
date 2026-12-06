import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import source from "../../data/bible/karoli-1908-source.json" with { type: "json" };
import { getBibleTextChapter, getBibleTextRange, listBibleBooks, listBibleChapters, readableBiblePoints } from "./bible-text.ts";

test("the bundled Bible matches the reviewed checksum and serves canonical navigation without Postgres", async () => {
  const zip = await readFile(new URL("../../data/bible/karoli-1908-reader.json.gz", import.meta.url));
  const corpus = gunzipSync(zip);
  assert.equal(createHash("sha256").update(corpus).digest("hex"), source.textSha256);
  assert.equal(JSON.parse(corpus.toString("utf8")).length, source.verseCount);
  assert.equal((await listBibleBooks()).length, source.bookCount);
  assert.equal((await listBibleChapters()).length, source.chapterCount);
  assert.equal(await getBibleTextChapter("janos", "999"), null);
  assert.equal(await getBibleTextChapter("janos", "03"), null);
  assert.match((await getBibleTextChapter("janos", "3"))?.verses.find(({ number }) => number === 16)?.text ?? "", /úgy szerette Isten/u);
  assert.deepEqual((await getBibleTextRange("John", 2, 4)).map(({ number }) => number), [2, 3, 4]);
  assert.deepEqual([...await readableBiblePoints(["John.21.1", "John.21.999", "NoBook.1.1"])], ["John.21.1"]);
});

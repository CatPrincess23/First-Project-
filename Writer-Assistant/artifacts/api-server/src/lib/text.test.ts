import assert from "node:assert/strict";
import { test } from "node:test";
import { countWords } from "./text.ts";

test("counts words in HTML and decodes entities", () => {
  assert.equal(countWords("<p>Hello&nbsp;world</p><p>again &amp; again</p>"), 5);
  assert.equal(countWords(""), 0);
  assert.equal(countWords("<p></p>"), 0);
});

test("stays fast on unmatched '<' runs", () => {
  const start = Date.now();
  countWords("<".repeat(200_000));
  assert.ok(Date.now() - start < 500, `took ${Date.now() - start}ms`);
});

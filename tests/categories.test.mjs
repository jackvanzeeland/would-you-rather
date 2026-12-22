import test from "node:test";
import assert from "node:assert/strict";
import { parseCategories } from "../src/lib/categories.ts";

test("saved categories come back", () => {
  assert.deepEqual([...parseCategories('["Dating","Family"]')], ["Family", "Dating"]);
});

test("nothing saved, nothing known or a broken value means every category", () => {
  for (const saved of [null, "[]", '["Gone"]', "{oops", '"Dating"'])
    assert.equal(parseCategories(saved).size, 8, String(saved));
});

import test from "node:test";
import assert from "node:assert/strict";
import { CATEGORY_ORDER, CATEGORY_THEMES } from "../src/lib/theme.ts";
import { shareText } from "../src/lib/share.ts";

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("category names are readable on their button and badge", () => {
  for (const name of CATEGORY_ORDER) {
    const { accent, accentSoft, onAccent, ink } = CATEGORY_THEMES[name];
    assert.ok(contrast(onAccent, accent) >= 4.5, `${name} button`);
    assert.ok(contrast(ink, accentSoft) >= 4.5, `${name} badge`);
  }
});

test("a shared dilemma carries the link to the site", () => {
  const text = shareText({ option1: "fly", option2: "swim", category: "Dreams" }, "https://example.com");
  assert.equal(text, "Would you rather fly, or swim? 🤔\nhttps://example.com");
});

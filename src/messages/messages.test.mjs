import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const load = (locale) =>
  JSON.parse(readFileSync(new URL(`./${locale}.json`, import.meta.url), "utf8"));

// Lists every message with its placeholders, for example "how.example {total}".
const shape = (node, path = "") =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === "string"
      ? `${path}${key} ${(value.match(/\{\w+(?=[,}])/g) ?? []).sort().join()}`
      : shape(value, `${path}${key}.`),
  );

for (const locale of ["en", "ru"]) {
  test(`${locale} has the same messages as ka`, () => {
    assert.deepEqual(shape(load(locale)).sort(), shape(load("ka")).sort());
  });
}

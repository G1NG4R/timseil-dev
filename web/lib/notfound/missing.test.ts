import assert from "node:assert/strict";
import test from "node:test";

import { type Registry, missingTarget } from "./missing.ts";

const REGISTRY: Registry = {
  posts: () => ["001-first"],
  studies: () => ["timseil-dev"],
};

test("an entry that does not exist is sent to an address no route matches", () => {
  assert.equal(missingTarget("/en/blog/nope", REGISTRY), "/en/blog/nope/missing");
  assert.equal(missingTarget("/de/blog/nope", REGISTRY), "/de/blog/nope/missing");
  assert.equal(missingTarget("/fr/work/nope", REGISTRY), "/fr/work/nope/missing");
});

test("an entry that exists is left to the router", () => {
  assert.equal(missingTarget("/en/blog/001-first", REGISTRY), null);
  assert.equal(missingTarget("/de/work/timseil-dev", REGISTRY), null);
});

test("a slug from the other section does not count", () => {
  assert.equal(missingTarget("/en/blog/timseil-dev", REGISTRY), "/en/blog/timseil-dev/missing");
  assert.equal(missingTarget("/en/work/001-first", REGISTRY), "/en/work/001-first/missing");
});

test("only the two sections with entries are judged, and only one level deep", () => {
  for (const path of ["/en", "/en/blog", "/de/work", "/en/about/x", "/en/blog/a/b", "/og.png"]) {
    assert.equal(missingTarget(path, REGISTRY), null, path);
  }
});

// The broken case. An unreadable directory and an empty one are different facts,
// and only one of them may turn a published entry into a 404.
test("an unreadable log condemns nothing, an empty one condemns everything", () => {
  const unreadable: Registry = { ...REGISTRY, posts: () => null };
  const empty: Registry = { ...REGISTRY, posts: () => [] };

  assert.equal(missingTarget("/en/blog/001-first", unreadable), null);
  assert.equal(missingTarget("/en/blog/001-first", empty), "/en/blog/001-first/missing");
});

test("the registry is not read for an address that cannot need it", () => {
  const untouchable: Registry = {
    posts: () => assert.fail("read the log"),
    studies: () => assert.fail("read the studies"),
  };
  for (const path of ["/en", "/en/blog", "/de/about", "/healthz"]) {
    assert.equal(missingTarget(path, untouchable), null, path);
  }
});

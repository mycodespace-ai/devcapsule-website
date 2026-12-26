import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { firstVisit } from "../scripts/first-visit.mjs";

test("old content and changed release retain the README landing page", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "first-visit-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const read = () => firstVisit(dir, "1.0", [], [], new Set(), createHash("sha256"));
  assert.equal(read(), null);
  mkdirSync(join(dir, "website-content"));
  const file = join(dir, "website-content/first-visit.json");
  writeFileSync(file, JSON.stringify({ release: "0.9" }));
  assert.equal(read(), null);
  writeFileSync(file, JSON.stringify({ release: "1.0" }));
  assert.throws(read, /recorded full-stack presentation/);
});

test("matching content checks the guide and media before publishing", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "first-visit-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, "website-content"));
  const model = {
    release: "1.0",
    profiles: [["web", "", "", "", "", "intro"]],
    chapters: [{ id: "editor", guide: "web", docs: "intro" }],
    tourReasons: {},
  };
  const pages = [];
  const read = () => {
    writeFileSync(join(dir, "website-content/first-visit.json"), JSON.stringify(model));
    return firstVisit(
      dir,
      "1.0",
      [{ url: "/presentations/todo-fastapi-postgres-react/" }],
      pages,
      new Set(),
      createHash("sha256"),
    );
  };
  assert.throws(read, /Missing first-visit guide/);
  pages.push({ url: "/docs/current/intro/" });
  assert.throws(read, /Missing quickstart or explanation/);
  model.tourReasons.editor = {};
  assert.throws(read, /Missing starter media/);
});

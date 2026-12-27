import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyAvatarFolder, type AvatarBucket } from "./avatars.ts";

function fakeBucket(files: string[], opts: { failList?: boolean; failRemove?: boolean } = {}) {
  const removed: string[] = [];
  const bucket: AvatarBucket = {
    async list(path) { return opts.failList ? { data: null, error: new Error("x") } : { data: files.filter((f) => !removed.includes(`${path}/${f}`)).map((name) => ({ name })), error: null }; },
    async remove(paths) { if (opts.failRemove) return { error: new Error("x") }; removed.push(...paths); return { error: null }; },
  };
  return { bucket, removed };
}

test("emptyAvatarFolder removes every file in the member's own folder only", async () => {
  const { bucket, removed } = fakeBucket(["a.webp", "b.jpg"]);
  assert.equal(await emptyAvatarFolder(bucket, "u1"), true);
  assert.deepEqual(removed.sort(), ["u1/a.webp", "u1/b.jpg"]);
});

test("emptyAvatarFolder: an empty folder is fine; a failed list or remove reports false", async () => {
  assert.equal(await emptyAvatarFolder(fakeBucket([]).bucket, "u1"), true);
  assert.equal(await emptyAvatarFolder(fakeBucket(["a.webp"], { failList: true }).bucket, "u1"), false);
  assert.equal(await emptyAvatarFolder(fakeBucket(["a.webp"], { failRemove: true }).bucket, "u1"), false);
});

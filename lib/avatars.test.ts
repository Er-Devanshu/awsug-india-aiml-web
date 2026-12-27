import { test } from "node:test";
import assert from "node:assert/strict";
import { deleteAccountThenPhotos, emptyAvatarFolder, type AvatarBucket } from "./avatars.ts";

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

test("self-delete: photos are removed only after the account was deleted", async () => {
  const order: string[] = [];
  const { bucket, removed } = fakeBucket(["a.webp"]);
  const failed = await deleteAccountThenPhotos(async () => { order.push("delete"); return { error: { message: "last_super_admin" } }; }, bucket, "u1");
  assert.deepEqual(failed, { error: { message: "last_super_admin" }, photosCleared: false });
  assert.deepEqual(removed, [], "a refused delete keeps every photo");

  const ok = await deleteAccountThenPhotos(async () => { order.push("delete"); assert.deepEqual(removed, []); return { error: null }; }, bucket, "u1");
  assert.deepEqual(ok, { error: null, photosCleared: true });
  assert.deepEqual(removed, ["u1/a.webp"]);
  assert.deepEqual(order, ["delete", "delete"]);
});

test("self-delete: a failed photo clean-up after a deleted account is reported, not thrown", async () => {
  const { bucket } = fakeBucket(["a.webp"], { failRemove: true });
  assert.deepEqual(await deleteAccountThenPhotos(async () => ({ error: null }), bucket, "u1"), { error: null, photosCleared: false });
});

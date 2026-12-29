import { test } from "node:test";
import assert from "node:assert/strict";
import { asTopic, byTopic, findPost, formatDate, headings, nextPost, readingMinutes, REAL, SAMPLE, slugify, sortPosts, topicCounts, TOPICS, type Block, type Post } from "./blogs.ts";

const post = (slug: string, publishedAt: string, topic: Post["topic"] = "Agents"): Post =>
  ({ slug, title: slug, summary: "", topic, author: "sample_writer_1", publishedAt, body: [] });

test("reading time rounds up, counts code and lists, and is never zero", () => {
  assert.equal(readingMinutes([]), 1);
  const w = (n: number) => Array(n).fill("word").join(" ");
  assert.equal(readingMinutes([{ type: "paragraph", text: w(200) }]), 1);
  assert.equal(readingMinutes([{ type: "paragraph", text: w(150) }, { type: "code", language: "python", text: w(51) }]), 2);
  assert.equal(readingMinutes([{ type: "list", items: [w(300), w(150)] }]), 3);
});

test("headings get unique ids and keep their place in the body", () => {
  const body: Block[] = [
    { type: "heading", level: 2, text: "Set up `boto3`" },
    { type: "paragraph", text: "x" },
    { type: "heading", level: 3, text: "Set up boto3" },
    { type: "heading", level: 2, text: "!!!" },
  ];
  assert.deepEqual(headings(body), [
    { id: "set-up-boto3", text: "Set up `boto3`", level: 2, index: 0 },
    { id: "set-up-boto3-2", text: "Set up boto3", level: 3, index: 2 },
    { id: "section", text: "!!!", level: 2, index: 3 },
  ]);
  assert.equal(slugify("RAG with Amazon Bedrock"), "rag-with-amazon-bedrock");
});

test("topic filter: known topics only, and counts skip empty topics", () => {
  assert.equal(asTopic("Agents"), "Agents");
  assert.equal(asTopic(["MLOps", "Agents"]), "MLOps");
  assert.equal(asTopic("agents"), null);
  assert.equal(asTopic(undefined), null);
  const posts = [post("a", "2026-01-01", "MLOps"), post("b", "2026-01-02")];
  assert.deepEqual(byTopic(posts, "MLOps").map((p) => p.slug), ["a"]);
  assert.equal(byTopic(posts, null).length, 2);
  assert.deepEqual(topicCounts(posts), [{ topic: "Agents", count: 1 }, { topic: "MLOps", count: 1 }]);
});

test("next post is the next older one, wrapping to the newest", () => {
  const posts = [post("old", "2026-01-01"), post("new", "2026-03-01"), post("mid", "2026-02-01")];
  assert.deepEqual(sortPosts(posts).map((p) => p.slug), ["new", "mid", "old"]);
  assert.equal(nextPost(posts, "new")?.slug, "mid");
  assert.equal(nextPost(posts, "old")?.slug, "new");
  assert.equal(nextPost(posts, "missing"), null);
  assert.equal(nextPost([post("only", "2026-01-01")], "only"), null);
  assert.equal(findPost(posts, "mid")?.slug, "mid");
  assert.equal(findPost(posts, "x"), null);
});

test("dates read the British way", () => {
  assert.equal(formatDate("2026-12-04"), "4 December 2026");
});

test("content: nothing real yet, and the samples are well formed", () => {
  assert.equal(REAL.length, 0);
  assert.ok(SAMPLE.length >= 5 && SAMPLE.length <= 7);
  assert.equal(new Set(SAMPLE.map((p) => p.slug)).size, SAMPLE.length);
  for (const p of SAMPLE) {
    assert.match(p.slug, /^[a-z0-9-]+$/);
    assert.match(p.author, /^sample_writer_\d+$/);
    assert.match(p.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(TOPICS.includes(p.topic));
    assert.ok(headings(p.body).length >= 2, `${p.slug} needs headings for "On this page"`);
    assert.ok(p.body.some((b) => b.type === "code"), `${p.slug} needs a code sample`);
    assert.ok(!/[!]/.test(p.title + p.summary));
  }
});

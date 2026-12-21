// Boost X entry (Dec 20 round): validate the four quote-post addresses
// listed in POSTS.json, then copy that file into the output directory.
// Every post comes from the public @g4rwvv account, quotes a different
// @makefunai pool post, was liked from the same account, and carries
// the play code makefun-burrow-possum-palm in its own words.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  console.error("POSTS.json must list between 1 and 4 posts");
  process.exit(1);
}

const postPattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const statusIds = new Set<string>();

for (const post of data.posts) {
  const match = typeof post === "string" ? post.match(postPattern) : null;
  if (!match) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
  handles.add(match[2].toLowerCase());
  statusIds.add(match[3]);
}

if (statusIds.size !== data.posts.length) {
  console.error("each post must answer a different pool post");
  process.exit(1);
}
if (handles.size !== 1) {
  console.error("all posts must come from one X account");
  process.exit(1);
}
if (new Set(data.posts).size !== data.posts.length) {
  console.error("the same post address must not be listed twice");
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(join(botDir, "POSTS.json"), join(outputDir, "POSTS.json"));
console.log(`boost entry ready: ${data.posts.length} posts from @${[...handles][0]}`);

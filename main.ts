import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");
const outputDir = join(here, "output");

type PostsFile = { posts: unknown };

function fail(message: string): never {
  throw new Error(message);
}

const data = JSON.parse(readFileSync(postsPath, "utf8")) as PostsFile;
if (!Array.isArray(data.posts)) fail("POSTS.json must contain a posts array");
if (data.posts.length < 1 || data.posts.length > 4) {
  fail("POSTS.json must contain between 1 and 4 posts");
}

const seen = new Set<string>();
let account: string | null = null;

for (const post of data.posts) {
  if (typeof post !== "string") fail("Each post must be a string URL");
  if (seen.has(post)) fail(`Duplicate post: ${post}`);
  seen.add(post);

  let url: URL;
  try {
    url = new URL(post);
  } catch {
    fail(`Invalid post URL: ${post}`);
  }
  if (url.protocol !== "https:" || !["x.com", "twitter.com", "www.x.com", "www.twitter.com"].includes(url.hostname)) {
    fail(`Post must be an https://x.com URL: ${post}`);
  }
  const match = url.pathname.match(/^\/([A-Za-z0-9_]+)\/status\/(\d+)\/?$/);
  if (!match) fail(`Post URL must look like https://x.com/<account>/status/<id>: ${post}`);

  const handle = match[1].toLowerCase();
  if (account === null) account = handle;
  else if (account !== handle) fail("All posts must belong to the same account");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(postsPath, join(outputDir, "POSTS.json"));
console.log(`Validated ${data.posts.length} post(s) from @${account} and copied POSTS.json to output/`);

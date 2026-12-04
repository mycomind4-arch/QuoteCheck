import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache needed: the app is client-rendered with a single dynamic API route.
const config = defineCloudflareConfig();

// `npm run build` runs the full OpenNext build (so Cloudflare's Git-connected builds produce
// .open-next/ before `opennextjs-cloudflare deploy`). OpenNext must therefore call plain
// `next build` internally, otherwise `build` would recurse into itself.
export default { ...config, buildCommand: "npm run build:next" };

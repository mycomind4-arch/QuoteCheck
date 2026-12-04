import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache needed: the app is client-rendered with a single dynamic API route.
export default defineCloudflareConfig();

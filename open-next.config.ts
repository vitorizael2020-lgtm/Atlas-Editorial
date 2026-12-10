// OpenNext Cloudflare config.
// Default in-memory incremental cache (no R2 bucket configured yet).
// Content is published by redeploying from git, so durable ISR caching
// via R2 is a later decision, not required for the initial migration.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig();

import type { Config } from "@netlify/functions";

export default async function handler() {
  const siteUrl = process.env.URL || process.env.NEXT_PUBLIC_SITE_URL;
  const cronSecret = process.env.CRON_SECRET;

  if (!siteUrl || !cronSecret) {
    console.warn("Scheduled ingest skipped: missing URL or CRON_SECRET");
    return new Response("Missing config", { status: 200 });
  }

  const headers = { "x-cron-secret": cronSecret };

  await fetch(`${siteUrl}/api/cron/ingest`, { method: "POST", headers });
  await fetch(`${siteUrl}/api/cron/cluster`, { method: "POST", headers });

  return new Response("Ingest and cluster triggered", { status: 200 });
}

export const config: Config = {
  schedule: "0 */3 * * *",
};

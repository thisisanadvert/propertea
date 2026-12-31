import type { Config } from "@netlify/functions";

export default async function handler() {
  const siteUrl = process.env.URL || process.env.NEXT_PUBLIC_SITE_URL;
  const cronSecret = process.env.CRON_SECRET;

  if (!siteUrl || !cronSecret) {
    return new Response("Missing config", { status: 200 });
  }

  await fetch(`${siteUrl}/api/cron/expire-jobs`, {
    method: "POST",
    headers: { "x-cron-secret": cronSecret },
  });

  return new Response("Job expiry check triggered", { status: 200 });
}

export const config: Config = {
  schedule: "0 3 * * *",
};

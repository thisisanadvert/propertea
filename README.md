# PROPERTEA (`propertea.today`)

Independent, invitation-only global B2B media publication and free community jobs board for the worldwide residential building, block, estate, strata, HOA, condo, and community management industry.

## Stack (Zero New Subscriptions)

- **Framework:** Next.js 15 (App Router, TypeScript, Tailwind CSS)
- **Typography:** Fraunces (800) + Atkinson Hyperlegible Next
- **Hosting & Cron:** Netlify + Netlify Scheduled Functions (`netlify/functions/`)
- **Database & Auth:** Supabase (PostgreSQL + Row Level Security + passwordless Magic Links)
- **Transactional Email:** Resend
- **Analytics:** PostHog (with GDPR cookie consent banner)

## Go-Live Setup Checklist

1. **Supabase (Separate Project inside your existing organisation):**
   - Create a new project named `propertea`.
   - Run `supabase/migrations/0001_initial_schema.sql` in the SQL Editor.
   - Run `supabase/seed.sql` to load the 18 global RSS feeds, 6 starter multi-source briefs, and 6 starter global jobs.
   - In **Authentication > URL Configuration**, set Site URL to `https://propertea.today` and add `https://propertea.today/auth/callback` to Redirect URLs.
   - Promote your own account to admin:
     ```sql
     insert into public.members (full_name, email, linkedin_url, country, continent, company, role_title, status, access_role)
     values ('Your Name', 'you@propertea.today', 'https://www.linkedin.com/in/your-profile', 'United Kingdom', 'UK & Europe', 'PROPERTEA', 'Founder', 'approved', 'admin')
     on conflict (email) do update set access_role = 'admin', status = 'approved';
     ```

2. **Resend (Separate Verified Domain inside your existing account):**
   - Add `propertea.today` in Resend Domains and add the DKIM/SPF DNS records in Squarespace DNS.

3. **PostHog (Separate Project inside your existing organisation):**
   - Create a `PROPERTEA` project and copy its Project API Key (`NEXT_PUBLIC_POSTHOG_KEY`).

4. **Netlify (Separate Site inside your existing team):**
   - Import `thisisanadvert/propertea` from GitHub.
   - Copy all variables from `.env.example` into Netlify Site Environment Variables.
   - Attach custom domain `propertea.today` and point Squarespace DNS (`A` record to Netlify Load Balancer `75.2.60.5` and `CNAME` `www` to your Netlify subdomain).

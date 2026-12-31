-- PROPERTEA Starter Seed Data
-- 18 global RSS feeds across 6 continental desks + starter multi-source stories + starter global jobs

insert into public.rss_feeds (source_name, feed_url, site_url, continent, country) values
  ('Property Industry Eye', 'https://propertyindustryeye.com/feed/', 'https://propertyindustryeye.com', 'UK & Europe', 'United Kingdom'),
  ('News on the Block', 'https://www.newsontheblock.com/rss', 'https://www.newsontheblock.com', 'UK & Europe', 'United Kingdom'),
  ('UK Gov Housing & Leasehold', 'https://www.gov.uk/government/organisations/ministry-of-housing-communities-and-local-government.atom', 'https://www.gov.uk', 'UK & Europe', 'United Kingdom'),
  ('PropertyEU', 'https://propertyeu.info/rss', 'https://propertyeu.info', 'UK & Europe', 'European Union'),
  ('Community Associations Institute', 'https://advocacy.caionline.org/feed/', 'https://www.caionline.org', 'North America', 'United States'),
  ('Multi-Housing News', 'https://www.multihousingnews.com/feed/', 'https://www.multihousingnews.com', 'North America', 'United States'),
  ('Condo Business Canada', 'https://www.reminetwork.com/section/condo-business/feed/', 'https://www.reminetwork.com', 'North America', 'Canada'),
  ('HOALeader News', 'https://www.hoaleader.com/rss.xml', 'https://www.hoaleader.com', 'North America', 'United States'),
  ('LookUpStrata Australia', 'https://www.lookupstrata.com.au/feed/', 'https://www.lookupstrata.com.au', 'Asia-Pacific', 'Australia'),
  ('Strata Community Association', 'https://www.strata.community/feed/', 'https://www.strata.community', 'Asia-Pacific', 'Australia'),
  ('EdgeProp Singapore', 'https://www.edgeprop.sg/rss.xml', 'https://www.edgeprop.sg', 'Asia-Pacific', 'Singapore'),
  ('Property Council NZ', 'https://www.propertynz.co.nz/feed/', 'https://www.propertynz.co.nz', 'Asia-Pacific', 'New Zealand'),
  ('Arabian Business Real Estate', 'https://www.arabianbusiness.com/industries/real-estate/feed', 'https://www.arabianbusiness.com', 'Middle East & Africa', 'United Arab Emirates'),
  ('Property24 South Africa', 'https://www.property24.com/articles/rss', 'https://www.property24.com', 'Middle East & Africa', 'South Africa'),
  ('Gulf News Property', 'https://gulfnews.com/rss/business/property', 'https://gulfnews.com', 'Middle East & Africa', 'United Arab Emirates'),
  ('Inmobiliare Mexico & LatAm', 'https://inmobiliare.com/feed/', 'https://inmobiliare.com', 'Latin America', 'Mexico'),
  ('PlaceTech Global', 'https://placetech.net/feed/', 'https://placetech.net', 'Global PropTech & Policy', 'Global'),
  ('CRETI PropTech Brief', 'https://www.creti.org/feed', 'https://www.creti.org', 'Global PropTech & Policy', 'Global')
on conflict (feed_url) do nothing;

-- Starter Multi-Source Story Clusters
with c1 as (
  insert into public.story_clusters (
    slug, headline, executive_summary, key_takeaways, coverage_angles,
    continent, country_tags, topic_tags, regional_terms, source_count, is_lead_story, published_at
  ) values (
    'structural-reserve-mandates-global-assessments',
    'Structural reserve mandates drive record special assessments across North America and Europe',
    'Mandatory building reserve studies and structural inspection timelines are forcing homeowner associations, condominium boards, and managing agents to accelerate capital funding schedules. Industry bodies report double-digit increases in annual reserve contributions alongside heightened scrutiny from insurers and lenders.',
    array[
      'Post-inspection reserve funding deadlines are compressing multi-year capital plans into 12 to 24 month cycles.',
      'Managing agents face rising board turnover as resident directors navigate unpopular special levies.',
      'Lenders and building insurers increasingly require audited 10-year capital plans before renewing cover.'
    ],
    'North American trade press emphasizes legislative deadline pressure on volunteer HOA boards, while UK and European commentators focus on leaseholder affordability and building safety compliance costs.',
    'North America',
    array['United States', 'Canada', 'United Kingdom'],
    array['Regulation & Law', 'Finance & Service Charges', 'Building Safety'],
    array['HOA', 'Condo', 'Block'],
    3,
    true,
    now() - interval '3 hours'
  ) on conflict (slug) do nothing returning id
),
c2 as (
  insert into public.story_clusters (
    slug, headline, executive_summary, key_takeaways, coverage_angles,
    continent, country_tags, topic_tags, regional_terms, source_count, is_lead_story, published_at
  ) values (
    'uk-leasehold-service-charge-transparency-rules',
    'UK managing agents prepare for standardised service charge reporting and commission disclosure',
    'New statutory guidance across England and Wales is tightening disclosure standards on buildings insurance commissions, administration fees, and annual service charge statements. Managing agents are upgrading accounting workflows ahead of mandatory tribunal-ready documentation rules.',
    array[
      'Standardised annual demand formats aim to make reserve, insurance, and management fees comparable across estates.',
      'Brokers and managing agents must provide itemized remuneration schedules on request.',
      'Resident Management Companies and RTM directors are requesting automated digital document portals.'
    ],
    'Government releases highlight leaseholder cost protection, whereas agent associations stress the administrative software investment required by smaller regional firms.',
    'UK & Europe',
    array['United Kingdom'],
    array['Regulation & Law', 'Finance & Service Charges', 'Governance'],
    array['Block', 'Estate', 'Leasehold'],
    3,
    false,
    now() - interval '6 hours'
  ) on conflict (slug) do nothing returning id
),
c3 as (
  insert into public.story_clusters (
    slug, headline, executive_summary, key_takeaways, coverage_angles,
    continent, country_tags, topic_tags, regional_terms, source_count, is_lead_story, published_at
  ) values (
    'australia-strata-insurance-disclosure-reforms',
    'Australian strata committees confront tighter commission transparency and defect bond reviews',
    'State regulators in New South Wales and Victoria are advancing reforms targeting strata manager disclosure rules, embedded utility networks, and building defect remediation bonds. Peak bodies report growing demand for independent strata advisory services across high-density urban corridors.',
    array[
      'Strata managers must disclose all insurance commissions and affiliate relationships prior to AGM votes.',
      'Owners corporations are allocating higher budgets to facade and waterproofing remediation.',
      'Digital AGM voting adoption has surpassed 70% across metropolitan portfolios.'
    ],
    'Consumer strata publications call for full commission bans, while industry groups advocate transparent fee-for-service transitions to preserve broker market access.',
    'Asia-Pacific',
    array['Australia', 'New Zealand'],
    array['Insurance', 'Governance', 'Regulation & Law'],
    array['Strata', 'Body Corporate'],
    2,
    false,
    now() - interval '9 hours'
  ) on conflict (slug) do nothing returning id
),
c4 as (
  insert into public.story_clusters (
    slug, headline, executive_summary, key_takeaways, coverage_angles,
    continent, country_tags, topic_tags, regional_terms, source_count, is_lead_story, published_at
  ) values (
    'dubai-mollak-service-charge-audits-2026',
    'Middle East master-community operators expand digital service charge auditing and energy retrofits',
    'Jointly owned property regulators in Dubai and Abu Dhabi are expanding real-time budget auditing for master communities while incentivizing district cooling and smart metering retrofits. Community management firms report stronger collection rates where owners have live budget visibility.',
    array[
      'Escrow-linked service charge approvals are shortening annual budget sign-off cycles.',
      'Smart sub-metering is cutting common-area utility disputes by over 30% in large towers.',
      'International community management certifications are becoming standard for senior portfolio roles.'
    ],
    'Regional business dailies focus on investor yield resilience, while facilities management outlets highlight technical retrofitting and vendor SLA enforcement.',
    'Middle East & Africa',
    array['United Arab Emirates', 'Saudi Arabia'],
    array['Finance & Service Charges', 'PropTech', 'Governance'],
    array['Community Association', 'Estate'],
    2,
    false,
    now() - interval '12 hours'
  ) on conflict (slug) do nothing returning id
),
c5 as (
  insert into public.story_clusters (
    slug, headline, executive_summary, key_takeaways, coverage_angles,
    continent, country_tags, topic_tags, regional_terms, source_count, is_lead_story, published_at
  ) values (
    'latam-condominio-digital-governance-growth',
    'Latin American condominio administrators accelerate digital voting and delinquency automation',
    'Rapid high-rise residential expansion in Mexico City, Sao Paulo, and Bogota is driving institutional consolidation among propiedad horizontal management firms. Operators are replacing spreadsheet billing with automated payment reconciliation and statutory assembly tools.',
    array[
      'Cross-border residential investors are demanding institutional monthly reporting from local administrators.',
      'Automated payment reminders and instant local bank rails are reducing arrears in mid-size towers.',
      'Statutory virtual assembly frameworks remain permanently adopted across major metro areas.'
    ],
    null,
    'Latin America',
    array['Mexico', 'Brazil', 'Colombia'],
    array['PropTech', 'Finance & Service Charges', 'Governance'],
    array['Condo', 'Propiedad Horizontal'],
    1,
    false,
    now() - interval '16 hours'
  ) on conflict (slug) do nothing returning id
),
c6 as (
  insert into public.story_clusters (
    slug, headline, executive_summary, key_takeaways, coverage_angles,
    continent, country_tags, topic_tags, regional_terms, source_count, is_lead_story, published_at
  ) values (
    'ai-triage-and-open-banking-in-residential-ops',
    'Open banking reconciliation and AI maintenance triage reshape residential management margins',
    'Managing agents and community association operators globally are pairing direct bank-to-ledger reconciliation with automated maintenance intake to handle growing regulatory workloads without expanding headcount. Early adopters report faster contractor dispatch and cleaner audit trails.',
    array[
      'Automated bank feed matching eliminates manual service charge and HOA dues allocation bottlenecks.',
      'Resident-facing triage assistants reduce routine email volume while capturing structured compliance logs.',
      'Buyers are prioritizing open APIs over closed legacy accounting suites.'
    ],
    'PropTech analysts spotlight venture funding into vertical AI workflows, whereas operational leaders caution that data migration and trust accounting compliance remain the primary adoption hurdles.',
    'Global PropTech & Policy',
    array['Global', 'United Kingdom', 'United States', 'Australia'],
    array['PropTech', 'Market Moves', 'Finance & Service Charges'],
    array['Block', 'Strata', 'HOA', 'Multifamily'],
    2,
    false,
    now() - interval '20 hours'
  ) on conflict (slug) do nothing returning id
)
select 1;

-- Starter Global Community Jobs
insert into public.jobs (
  title, company_name, city, country, continent, role_category, work_mode, salary_range,
  overview, responsibilities, requirements, apply_url_or_email, status, approved_at, expires_at
) values
  (
    'Senior Block & Estate Manager (MIRPM)',
    'Harbourstone Residential Management',
    'London',
    'United Kingdom',
    'UK & Europe',
    'Block / Estate Manager',
    'Hybrid',
    '£55,000 - £65,000',
    'Lead a flagship portfolio of 14 prime residential estates and Resident Management Companies across Central and South West London.',
    'Manage Section 20 major works consultations, annual service charge budgets, Building Safety Act compliance, and AGM chairing.',
    'MIRPM or AssocRICS qualified with 4+ years of UK residential leasehold block management experience.',
    'mailto:careers@harbourstone-example.co.uk',
    'live',
    now(),
    now() + interval '30 days'
  ),
  (
    'Director of Community Association Operations',
    'Meridian HOA Partners',
    'Miami, FL',
    'United States',
    'North America',
    'Operations & Leadership',
    'Hybrid',
    '$125,000 - $145,000',
    'Oversee 18 licensed community association managers across coastal high-rise condominium and HOA portfolios in South Florida.',
    'Guide boards through SIRS structural reserve compliance, vendor contract renewals, insurance placements, and operational KPIs.',
    'Active Florida CAM license, PCAM or AMS designation preferred, 7+ years leading multi-site condo/HOA teams.',
    'https://propertea.today/jobs',
    'live',
    now(),
    now() + interval '30 days'
  ),
  (
    'Senior Strata Manager',
    'Pacific Owners Corporation Group',
    'Sydney',
    'Australia',
    'Asia-Pacific',
    'Strata / Body Corporate Manager',
    'Hybrid',
    'A$120,000 - A$140,000 + Super',
    'Manage a boutique portfolio of mixed-use and high-rise strata schemes across Sydney CBD and North Shore.',
    'Prepare annual budgets, convene AGMs and committee meetings, oversee capital works plans, and advise on NSW strata legislation.',
    'NSW Class 1 or 2 Strata Managing Agent Licence and strong knowledge of the Strata Schemes Management Act.',
    'https://propertea.today/jobs',
    'live',
    now(),
    now() + interval '30 days'
  ),
  (
    'Head of Master Community Management',
    'Crescent Urban Living',
    'Dubai',
    'United Arab Emirates',
    'Middle East & Africa',
    'Operations & Leadership',
    'On-site',
    'AED 35,000 - 42,000 / month',
    'Direct community operations, RERA Mollak budget approvals, and facilities vendor governance for a 3,200-unit master residential community.',
    'Lead service charge budgeting, owner committee relations, MEP vendor SLAs, and sustainability retrofit initiatives.',
    'CMCA/AMS/PCAM or RICS qualification with proven UAE jointly owned property management track record.',
    'https://propertea.today/jobs',
    'live',
    now(),
    now() + interval '30 days'
  ),
  (
    'Head of Trust Accounting & Client Finance',
    'Nordic Residential Group',
    'Dublin',
    'Ireland',
    'UK & Europe',
    'Legal / Compliance / Surveying',
    'Remote',
    '€75,000 - €90,000',
    'Own client service charge accounting, sinking fund reporting, and statutory audit readiness across 95 multi-unit developments.',
    'Supervise client accountants, manage year-end service charge reconciliations, and modernize open-banking payment workflows.',
    'ACCA/ACA/CIMA qualified with property client accounting experience.',
    'https://propertea.today/jobs',
    'live',
    now(),
    now() + interval '30 days'
  ),
  (
    'Residential PropTech Implementation Lead',
    'CivicStack Building Systems',
    'Toronto',
    'Canada',
    'North America',
    'PropTech & Supplier',
    'Remote',
    'CAD $105,000 - $125,000',
    'Lead onboarding and ledger migrations for mid-market condominium and residential estate management firms across North America.',
    'Translate accounting, governance, and maintenance workflows into clean software rollouts for management teams.',
    '3+ years implementing property management or strata/HOA platforms.',
    'https://propertea.today/jobs',
    'live',
    now(),
    now() + interval '30 days'
  );

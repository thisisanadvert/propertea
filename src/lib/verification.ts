import crypto from "crypto";
import dns from "dns/promises";

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.uk",
  "hotmail.com",
  "hotmail.co.uk",
  "outlook.com",
  "live.com",
  "icloud.com",
  "me.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
]);

const SECTOR_KEYWORDS = [
  "property",
  "estate",
  "block",
  "strata",
  "hoa",
  "condo",
  "condominium",
  "residential",
  "leasehold",
  "commonhold",
  "rtm",
  "rmc",
  "body corporate",
  "owners corporation",
  "community association",
  "community management",
  "building management",
  "facilities",
  "managing agent",
  "factoring",
  "syndic",
  "propiedad horizontal",
  "multifamily",
  "housing",
  "surveyor",
  "rics",
  "irpm",
  "arma",
  "tpi",
  "cai",
  "pcam",
  "cmca",
  "proptech",
  "real estate",
  "landlord",
  "lettings",
  "asset management",
  "development",
];

export interface VerificationInput {
  fullName: string;
  email: string;
  linkedinUrl: string;
  country: string;
  company: string;
  roleTitle: string;
}

export interface VerificationResult {
  score: number;
  decision: "auto_approved" | "pending_review";
  rationale: string;
}

export function isValidLinkedinUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase();
    return (
      (host === "linkedin.com" || host.endsWith(".linkedin.com")) &&
      parsed.pathname.toLowerCase().startsWith("/in/")
    );
  } catch {
    return false;
  }
}

async function hasValidMx(domain: string): Promise<boolean> {
  try {
    const records = await dns.resolveMx(domain);
    return Array.isArray(records) && records.length > 0;
  } catch {
    return false;
  }
}

async function llmEvaluateApplicant(
  input: VerificationInput,
  isCorporateEmail: boolean
): Promise<{ score: number; rationale: string } | null> {
  const provider = (process.env.LLM_PROVIDER || "openai").toLowerCase();
  const prompt = `You verify membership applicants for PROPERTEA, an invite-only global B2B media publication and jobs community for residential building, block, estate, strata, HOA, condo, facilities, property law/surveying, and proptech professionals.

Applicant:
- Name: ${input.fullName}
- Email Domain: ${input.email.split("@")[1] || ""} (${isCorporateEmail ? "corporate domain" : "free webmail"})
- LinkedIn: ${input.linkedinUrl}
- Country: ${input.country}
- Company: ${input.company}
- Role/Title: ${input.roleTitle}

Return strict JSON only: {"score": number 0-100, "rationale": "one short plain-English sentence"}.
Score 70+ only if the company, role, or email domain clearly indicates involvement in residential property/building/estate/strata/HOA/community management, residential development, property law/surveying, or proptech.`;

  try {
    if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-3-5-haiku-latest",
          max_tokens: 200,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as { content?: { text?: string }[] };
      const text = json.content?.[0]?.text || "";
      const match = text.match(/\{[\s\S]*\}/);
      if (!match) return null;
      const parsed = JSON.parse(match[0]) as { score?: number; rationale?: string };
      if (typeof parsed.score === "number" && parsed.rationale) {
        return {
          score: Math.max(0, Math.min(100, Math.round(parsed.score))),
          rationale: parsed.rationale,
        };
      }
    } else if (process.env.OPENAI_API_KEY) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [{ role: "user", content: prompt }],
          max_tokens: 200,
        }),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = json.choices?.[0]?.message?.content || "";
      const parsed = JSON.parse(text) as { score?: number; rationale?: string };
      if (typeof parsed.score === "number" && parsed.rationale) {
        return {
          score: Math.max(0, Math.min(100, Math.round(parsed.score))),
          rationale: parsed.rationale,
        };
      }
    }
  } catch {
    return null;
  }

  return null;
}

export async function verifyApplicant(
  input: VerificationInput
): Promise<VerificationResult> {
  const domain = (input.email.split("@")[1] || "").toLowerCase().trim();
  const isCorporate = Boolean(domain && !FREE_EMAIL_DOMAINS.has(domain));
  const mxOk = domain ? await hasValidMx(domain) : false;

  const llm = await llmEvaluateApplicant(input, isCorporate);
  if (llm) {
    const adjusted = mxOk ? llm.score : Math.min(llm.score, 55);
    return {
      score: adjusted,
      decision: adjusted >= 70 ? "auto_approved" : "pending_review",
      rationale: mxOk
        ? llm.rationale
        : `${llm.rationale} (Domain MX record could not be confirmed.)`,
    };
  }

  // Deterministic fallback when no LLM API key is configured
  const haystack =
    `${input.company} ${input.roleTitle} ${domain} ${input.linkedinUrl}`.toLowerCase();
  const matches = SECTOR_KEYWORDS.filter((kw) => haystack.includes(kw));

  let score = 20;
  if (isCorporate) score += 25;
  if (mxOk) score += 10;
  if (matches.length >= 1) score += 25;
  if (matches.length >= 2) score += 15;
  score = Math.min(100, score);

  const rationale =
    matches.length > 0
      ? `Matched residential property indicators (${matches.slice(0, 3).join(", ")}) with ${isCorporate ? "a corporate email domain" : "a personal email domain"}.`
      : `No direct residential property keywords detected in role, company, or domain; routed to editorial review.`;

  return {
    score,
    decision: score >= 70 ? "auto_approved" : "pending_review",
    rationale,
  };
}

export function createActionToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(24).toString("hex");
  const secret = process.env.ACTION_SIGNING_SECRET || "propertea-default-secret";
  const hash = crypto
    .createHmac("sha256", secret)
    .update(raw)
    .digest("hex");
  return { raw, hash };
}

export function hashActionToken(raw: string): string {
  const secret = process.env.ACTION_SIGNING_SECRET || "propertea-default-secret";
  return crypto.createHmac("sha256", secret).update(raw).digest("hex");
}

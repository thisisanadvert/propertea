import { Resend } from "resend";
import { BRAND } from "@/lib/brand";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || `${BRAND.name} Editorial <${BRAND.contactEmail}>`;

function wrapEditorialHtml(title: string, bodyHtml: string): string {
  return `
  <div style="background:#FFF1E5;padding:32px 16px;font-family:Georgia,serif;color:#1A1A1A;">
    <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #D6C5B3;border-top:4px solid #990F3D;padding:32px;">
      <div style="border-bottom:2px solid #1A1A1A;padding-bottom:14px;margin-bottom:24px;">
        <div style="font-size:26px;font-weight:800;letter-spacing:-0.02em;color:#1A1A1A;">${BRAND.name}<span style="color:#990F3D;">.TODAY</span></div>
        <div style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#595959;margin-top:4px;">${title}</div>
      </div>
      <div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1A1A1A;">
        ${bodyHtml}
      </div>
      <div style="border-top:1px solid #D6C5B3;margin-top:28px;padding-top:14px;font-family:Arial,sans-serif;font-size:12px;color:#595959;">
        ${BRAND.name} (${BRAND.domain}) &middot; ${BRAND.tagline}
      </div>
    </div>
  </div>`;
}

export async function sendWelcomeEmail(params: {
  to: string;
  fullName: string;
  magicLink?: string;
}) {
  const resend = getResend();
  if (!resend) return;

  const signInUrl = params.magicLink || `${BRAND.siteUrl}/sign-in`;
  await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `Welcome to ${BRAND.name} (${BRAND.domain})`,
    html: wrapEditorialHtml(
      "Membership Approved",
      `
      <p>Hello ${params.fullName},</p>
      <p>Your invitation to <strong>${BRAND.name}</strong> has been approved. You now have full access to our six-continent residential property newsroom and free community jobs board.</p>
      <p style="margin:24px 0;">
        <a href="${signInUrl}" style="display:inline-block;background:#990F3D;color:#FFFFFF;text-decoration:none;padding:12px 22px;font-weight:700;">Enter the Global Edition</a>
      </p>
      <p><strong>Private LinkedIn Community:</strong><br/>
      As an approved member, you are also invited to join our verified professionals group on LinkedIn:<br/>
      <a href="${BRAND.linkedinCommunityUrl}" style="color:#0D7680;">${BRAND.linkedinCommunityUrl}</a></p>
      <p>You can sign in any time at <a href="${BRAND.siteUrl}/sign-in" style="color:#0D7680;">${BRAND.siteUrl}/sign-in</a> using your email address.</p>
      `
    ),
  });
}

export async function sendPendingReceiptEmail(params: {
  to: string;
  fullName: string;
}) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `Your ${BRAND.name} invitation request is under review`,
    html: wrapEditorialHtml(
      "Invitation Under Editorial Review",
      `
      <p>Hello ${params.fullName},</p>
      <p>Thank you for requesting access to <strong>${BRAND.name}</strong>. Our editorial team verifies every applicant's involvement in the residential building, estate, strata, HOA, or community management sector.</p>
      <p>We will notify you by email as soon as your membership is approved, together with your direct sign-in link and private LinkedIn community invitation.</p>
      `
    ),
  });
}

export async function sendAdminApplicationAlert(params: {
  applicationId: string;
  fullName: string;
  email: string;
  linkedinUrl: string;
  country: string;
  continent: string;
  company: string;
  roleTitle: string;
  score: number;
  rationale: string;
  status: string;
  rawToken: string;
}) {
  const resend = getResend();
  if (!resend) return;

  const approveUrl = `${BRAND.siteUrl}/api/admin/applications/action?id=${params.applicationId}&action=approve&token=${params.rawToken}`;
  const rejectUrl = `${BRAND.siteUrl}/api/admin/applications/action?id=${params.applicationId}&action=reject&token=${params.rawToken}`;
  const adminUrl = `${BRAND.siteUrl}/admin`;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: BRAND.adminEmail,
    subject: `[${BRAND.name}] ${params.status === "auto_approved" ? "Auto-Approved" : "Review Needed"}: ${params.fullName} (${params.country})`,
    html: wrapEditorialHtml(
      "New Membership Application",
      `
      <p><strong>Status:</strong> ${params.status.toUpperCase()} (Score: ${params.score}/100)</p>
      <p><strong>Rationale:</strong> ${params.rationale}</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
        <tr><td style="padding:6px 0;color:#595959;">Name</td><td><strong>${params.fullName}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#595959;">Email</td><td>${params.email}</td></tr>
        <tr><td style="padding:6px 0;color:#595959;">Company</td><td>${params.company}</td></tr>
        <tr><td style="padding:6px 0;color:#595959;">Role</td><td>${params.roleTitle}</td></tr>
        <tr><td style="padding:6px 0;color:#595959;">Location</td><td>${params.country} (${params.continent})</td></tr>
        <tr><td style="padding:6px 0;color:#595959;">LinkedIn</td><td><a href="${params.linkedinUrl}" style="color:#0D7680;">${params.linkedinUrl}</a></td></tr>
      </table>
      <p style="margin:24px 0;">
        ${
          params.status !== "auto_approved"
            ? `<a href="${approveUrl}" style="display:inline-block;background:#0D7680;color:#FFFFFF;text-decoration:none;padding:10px 18px;font-weight:700;margin-right:8px;">One-Click Approve</a>
               <a href="${rejectUrl}" style="display:inline-block;background:#990F3D;color:#FFFFFF;text-decoration:none;padding:10px 18px;font-weight:700;margin-right:8px;">Reject</a>`
            : ""
        }
        <a href="${adminUrl}" style="display:inline-block;border:1px solid #1A1A1A;color:#1A1A1A;text-decoration:none;padding:10px 18px;font-weight:700;">Open Admin Queue</a>
      </p>
      `
    ),
  });
}

export async function sendAdminJobAlert(params: {
  title: string;
  companyName: string;
  city: string;
  country: string;
  continent: string;
  submitterEmail: string;
}) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: BRAND.adminEmail,
    subject: `[${BRAND.name}] New Job Pending Approval: ${params.title}`,
    html: wrapEditorialHtml(
      "Job Moderation Queue",
      `
      <p>A verified member submitted a new role for the free careers board:</p>
      <p><strong>${params.title}</strong> at <strong>${params.companyName}</strong><br/>
      ${params.city}, ${params.country} (${params.continent})<br/>
      Submitted by: ${params.submitterEmail}</p>
      <p><a href="${BRAND.siteUrl}/admin" style="display:inline-block;background:#990F3D;color:#FFFFFF;text-decoration:none;padding:10px 18px;font-weight:700;">Review in Admin Console</a></p>
      `
    ),
  });
}

export async function sendJobApprovedEmail(params: {
  to: string;
  title: string;
  companyName: string;
}) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `Your job listing is now live on ${BRAND.name}`,
    html: wrapEditorialHtml(
      "Careers Board Confirmation",
      `
      <p>Your listing for <strong>${params.title}</strong> at <strong>${params.companyName}</strong> has been approved and is now live on the ${BRAND.name} global jobs board for 30 days.</p>
      <p><a href="${BRAND.siteUrl}/jobs" style="display:inline-block;background:#990F3D;color:#FFFFFF;text-decoration:none;padding:10px 18px;font-weight:700;">View Careers Board</a></p>
      `
    ),
  });
}

export async function sendAdminInquiryAlert(params: {
  subject: string;
  heading: string;
  detailsHtml: string;
}) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: BRAND.adminEmail,
    subject: `[${BRAND.name}] ${params.subject}`,
    html: wrapEditorialHtml(params.heading, params.detailsHtml),
  });
}

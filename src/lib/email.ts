import { Resend } from "resend";
import { BRAND } from "@/lib/brand";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || `PROPERTEA <noreply@propertea.today>`;

function wrapEditorialHtml(params: {
  kicker: string;
  headline: string;
  preheader: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footnote?: string;
}): string {
  const logoUrl = `${BRAND.siteUrl}/icon.png`;
  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 24px 0;">
        <tr>
          <td bgcolor="#990F3D" style="background-color:#990F3D;border:1px solid #7A0B30;">
            <a href="${params.ctaUrl}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#FFFFFF;text-decoration:none;">
              ${params.ctaLabel} &rarr;
            </a>
          </td>
        </tr>
      </table>`
      : "";

  const footnoteBlock = params.footnote
    ? `<p style="margin:20px 0 0 0;padding-top:16px;border-top:1px solid #E6D8C9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:12px;line-height:1.55;color:#595959;">${params.footnote}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${params.headline}</title>
</head>
<body style="margin:0;padding:0;background-color:#FFF1E5;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${params.preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFF1E5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #D6C5B3;">
          <!-- Top Claret Accent Rule -->
          <tr>
            <td style="height:4px;background-color:#990F3D;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <!-- Masthead -->
          <tr>
            <td style="padding:24px 32px 20px 32px;border-bottom:2px solid #1A1A1A;background-color:#FFFDFB;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="44" valign="middle">
                    <img src="${logoUrl}" width="36" height="36" alt="${BRAND.name}" style="display:block;border:0;width:36px;height:36px;" />
                  </td>
                  <td valign="middle" style="padding-left:12px;">
                    <div style="font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:800;letter-spacing:-0.02em;color:#1A1A1A;line-height:1;">
                      ${BRAND.name}<span style="color:#990F3D;">.TODAY</span>
                    </div>
                    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#595959;margin-top:4px;">
                      ${params.kicker}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:32px 32px 28px 32px;">
              <h1 style="margin:0 0 18px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:700;line-height:1.25;color:#1A1A1A;">
                ${params.headline}
              </h1>
              <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.65;color:#1A1A1A;">
                ${params.bodyHtml}
              </div>
              ${ctaBlock}
              ${footnoteBlock}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;background-color:#F2DFCE;border-top:1px solid #D6C5B3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:11px;line-height:1.6;color:#595959;">
              <strong style="color:#1A1A1A;">${BRAND.name}</strong> (${BRAND.domain})<br />
              ${BRAND.tagline}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendMagicLinkEmail(params: {
  to: string;
  fullName?: string;
  signInUrl: string;
}) {
  const resend = getResend();
  if (!resend) return { sent: false };

  const greeting = params.fullName ? `Hello ${params.fullName},` : "Hello,";

  await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `Your sign-in link for ${BRAND.name}`,
    text: `${greeting}\n\nUse this secure one-time link to sign in to ${BRAND.name} (${BRAND.domain}):\n${params.signInUrl}\n\nThis link expires shortly and can only be used once. If you did not request this sign-in link, you can safely ignore this email.`,
    html: wrapEditorialHtml({
      kicker: "Verified Member Access",
      headline: "Sign in to PROPERTEA",
      preheader: "Your one-time sign-in link for the PROPERTEA global newsroom.",
      bodyHtml: `
        <p style="margin:0 0 14px 0;">${greeting}</p>
        <p style="margin:0 0 14px 0;">Click the button below to enter the <strong>${BRAND.name}</strong> global newsroom and free community jobs board. No password is required.</p>
      `,
      ctaLabel: "Sign In to Global Edition",
      ctaUrl: params.signInUrl,
      footnote: `This one-time link expires automatically for your security. If the button does not work, copy and paste this URL into your browser:<br /><span style="word-break:break-all;color:#0D7680;">${params.signInUrl}</span><br /><br />If you did not request this email, you can safely ignore it.`,
    }),
  });

  return { sent: true };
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
    text: `Hello ${params.fullName},\n\nYour invitation to ${BRAND.name} has been approved. Enter the Global Edition: ${signInUrl}\n\nPrivate LinkedIn Community: ${BRAND.linkedinCommunityUrl}`,
    html: wrapEditorialHtml({
      kicker: "Membership Approved",
      headline: "Welcome to PROPERTEA",
      preheader: "Your invitation has been approved. Enter the global edition and private LinkedIn group.",
      bodyHtml: `
        <p style="margin:0 0 14px 0;">Hello ${params.fullName},</p>
        <p style="margin:0 0 14px 0;">Your membership application for <strong>${BRAND.name}</strong> has been approved. You now have full access to our six-continent residential building intelligence briefing and free global jobs board.</p>
        <div style="margin:20px 0;padding:16px 18px;background-color:#FFF1E5;border-left:3px solid #0D7680;">
          <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#0D7680;margin-bottom:6px;">Private LinkedIn Community</div>
          <p style="margin:0;font-size:14px;color:#1A1A1A;">As an approved member, you are invited to join our private global LinkedIn group for peer discussion:<br />
          <a href="${BRAND.linkedinCommunityUrl}" style="color:#0D7680;font-weight:700;">${BRAND.linkedinCommunityUrl}</a></p>
        </div>
      `,
      ctaLabel: "Enter the Global Edition",
      ctaUrl: signInUrl,
      footnote: `You can request a fresh sign-in link any time at ${BRAND.siteUrl}/sign-in.`,
    }),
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
    text: `Hello ${params.fullName},\n\nThank you for requesting access to ${BRAND.name}. Our editorial team verifies every applicant's involvement in the residential property management sector. We will email you as soon as your membership is approved.`,
    html: wrapEditorialHtml({
      kicker: "Invitation Under Review",
      headline: "We have received your request",
      preheader: "Our editorial team is reviewing your PROPERTEA membership request.",
      bodyHtml: `
        <p style="margin:0 0 14px 0;">Hello ${params.fullName},</p>
        <p style="margin:0 0 14px 0;">Thank you for requesting an invitation to <strong>${BRAND.name}</strong>. Our editorial team verifies every applicant's involvement in residential building, block, estate, strata, HOA, or community management.</p>
        <p style="margin:0;">As soon as your membership is approved, we will send your direct sign-in link and your invitation to our private LinkedIn community.</p>
      `,
    }),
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
    html: wrapEditorialHtml({
      kicker: "Membership Verification Queue",
      headline: `${params.fullName} (${params.country})`,
      preheader: `Status: ${params.status} | Score: ${params.score}/100 | ${params.company}`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;"><strong>Status:</strong> ${params.status.toUpperCase()} &middot; <strong>Score:</strong> ${params.score}/100</p>
        <p style="margin:0 0 16px 0;color:#595959;font-size:14px;">${params.rationale}</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #D6C5B3;border-bottom:1px solid #D6C5B3;margin:16px 0;font-size:14px;">
          <tr><td style="padding:8px 0;color:#595959;width:110px;">Email</td><td style="padding:8px 0;color:#1A1A1A;">${params.email}</td></tr>
          <tr><td style="padding:8px 0;color:#595959;border-top:1px solid #EFE5DA;">Company</td><td style="padding:8px 0;color:#1A1A1A;border-top:1px solid #EFE5DA;">${params.company}</td></tr>
          <tr><td style="padding:8px 0;color:#595959;border-top:1px solid #EFE5DA;">Role</td><td style="padding:8px 0;color:#1A1A1A;border-top:1px solid #EFE5DA;">${params.roleTitle}</td></tr>
          <tr><td style="padding:8px 0;color:#595959;border-top:1px solid #EFE5DA;">Region</td><td style="padding:8px 0;color:#1A1A1A;border-top:1px solid #EFE5DA;">${params.country} (${params.continent})</td></tr>
          <tr><td style="padding:8px 0;color:#595959;border-top:1px solid #EFE5DA;">LinkedIn</td><td style="padding:8px 0;border-top:1px solid #EFE5DA;"><a href="${params.linkedinUrl}" style="color:#0D7680;">${params.linkedinUrl}</a></td></tr>
        </table>
        <p style="margin:22px 0 0 0;">
          ${
            params.status !== "auto_approved"
              ? `<a href="${approveUrl}" style="display:inline-block;background:#0D7680;color:#FFFFFF;text-decoration:none;padding:11px 18px;font-size:13px;font-weight:700;margin-right:8px;">One-Click Approve</a>
                 <a href="${rejectUrl}" style="display:inline-block;background:#990F3D;color:#FFFFFF;text-decoration:none;padding:11px 18px;font-size:13px;font-weight:700;margin-right:8px;">Reject</a>`
              : ""
          }
          <a href="${adminUrl}" style="display:inline-block;border:1px solid #1A1A1A;color:#1A1A1A;text-decoration:none;padding:10px 18px;font-size:13px;font-weight:700;">Open Admin Queue</a>
        </p>
      `,
    }),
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
    html: wrapEditorialHtml({
      kicker: "Careers Moderation Queue",
      headline: `New role: ${params.title}`,
      preheader: `${params.companyName} in ${params.city}, ${params.country}`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">A verified member submitted a new role for the free global jobs board:</p>
        <p style="margin:0;"><strong>${params.title}</strong> at <strong>${params.companyName}</strong><br />
        ${params.city}, ${params.country} (${params.continent})<br />
        Submitted by: ${params.submitterEmail}</p>
      `,
      ctaLabel: "Review in Admin Console",
      ctaUrl: `${BRAND.siteUrl}/admin`,
    }),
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
    html: wrapEditorialHtml({
      kicker: "Careers Board Confirmation",
      headline: "Your role is now live",
      preheader: `${params.title} at ${params.companyName} is published on PROPERTEA.`,
      bodyHtml: `
        <p style="margin:0;">Your listing for <strong>${params.title}</strong> at <strong>${params.companyName}</strong> has been approved and is now live on the ${BRAND.name} global jobs board for 30 days.</p>
      `,
      ctaLabel: "View Careers Board",
      ctaUrl: `${BRAND.siteUrl}/jobs`,
    }),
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
    html: wrapEditorialHtml({
      kicker: "Newsroom Inbox",
      headline: params.heading,
      preheader: params.subject,
      bodyHtml: params.detailsHtml,
    }),
  });
}

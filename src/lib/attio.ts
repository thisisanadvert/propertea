const ATTIO_BASE = "https://api.attio.com/v2";

function getAttioConfig() {
  const apiKey = process.env.ATTIO_API_KEY;
  const listSlug = process.env.ATTIO_MEMBERS_LIST_SLUG || "propertea_today_members";
  if (!apiKey) return null;
  return { apiKey, listSlug };
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return { firstName: parts[0] || fullName, lastName: "" };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

export async function syncApplicantToAttio(params: {
  fullName: string;
  email: string;
  linkedinUrl: string;
  company: string;
  roleTitle: string;
  country: string;
  continent: string;
  score: number;
  rationale: string;
  approveUrl: string;
  rejectUrl: string;
}): Promise<{ synced: boolean; recordId?: string }> {
  const cfg = getAttioConfig();
  if (!cfg) return { synced: false };

  try {
    const { firstName, lastName } = splitName(params.fullName);

    // 1. Assert (upsert) Person record matched by email_addresses
    const personRes = await fetch(
      `${ATTIO_BASE}/objects/people/records?matching_attribute=email_addresses`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${cfg.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data: {
            values: {
              email_addresses: [{ email_address: params.email }],
              name: [
                {
                  first_name: firstName,
                  last_name: lastName,
                  full_name: params.fullName,
                },
              ],
              linkedin: [{ value: params.linkedinUrl }],
              job_title: [{ value: params.roleTitle }],
            },
          },
        }),
      }
    );

    if (!personRes.ok) {
      return { synced: false };
    }

    const personJson = (await personRes.json()) as {
      data?: { id?: { record_id?: string } };
    };
    const recordId = personJson?.data?.id?.record_id;
    if (!recordId) return { synced: false };

    // 2. Assert (upsert) List Entry in ProperTea.Today Members
    await fetch(`${ATTIO_BASE}/lists/${cfg.listSlug}/entries`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        data: {
          parent_record_id: recordId,
          parent_object: "people",
          entry_values: {
            membership_status: "Pending Review",
            company_submitted: params.company,
            role_title: params.roleTitle,
            country: params.country,
            continent: params.continent,
            linkedin_profile: params.linkedinUrl,
            verification_score: params.score,
            verification_notes: params.rationale,
            approve_link: params.approveUrl,
            reject_link: params.rejectUrl,
          },
        },
      }),
    });

    return { synced: true, recordId };
  } catch {
    return { synced: false };
  }
}

export async function updateAttioMemberStatus(
  email: string,
  status: "Approved" | "Rejected" | "Revoked"
): Promise<void> {
  const cfg = getAttioConfig();
  if (!cfg) return;

  try {
    // Look up person by email_addresses
    const personRes = await fetch(
      `${ATTIO_BASE}/objects/people/records?matching_attribute=email_addresses`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${cfg.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data: {
            values: {
              email_addresses: [{ email_address: email }],
            },
          },
        }),
      }
    );

    if (!personRes.ok) return;
    const personJson = (await personRes.json()) as {
      data?: { id?: { record_id?: string } };
    };
    const recordId = personJson?.data?.id?.record_id;
    if (!recordId) return;

    await fetch(`${ATTIO_BASE}/lists/${cfg.listSlug}/entries`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        data: {
          parent_record_id: recordId,
          parent_object: "people",
          entry_values: {
            membership_status: status,
          },
        },
      }),
    });
  } catch {
    // Non-blocking sync
  }
}

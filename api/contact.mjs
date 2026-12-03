const ALLOWED_FORM_TYPES = new Set(["contact", "resource"]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value, maxLength = 500) {
  return String(value || "").trim().slice(0, maxLength);
}

function escapeHtml(value) {
  return clean(value, 5000)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sendJson(status, body) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function emailShell({ preheader, eyebrow, title, intro, body, cta, footerNote }) {
  const ctaMarkup = cta
    ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:28px 0 8px"><tr><td style="border-radius:3px;background:#0071e3"><a href="${escapeHtml(cta.href)}" style="display:inline-block;padding:14px 22px;color:#ffffff;font-family:Arial,sans-serif;font-size:14px;font-weight:700;line-height:1;text-decoration:none">${escapeHtml(cta.label)}</a></td></tr></table>`
    : "";

  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
  <body style="margin:0;padding:0;background:#eef2f5;color:#17202a">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#eef2f5">
      <tr><td align="center" style="padding:34px 14px">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:640px;background:#ffffff;border-collapse:collapse;box-shadow:0 12px 34px rgba(11,31,63,.08)">
          <tr><td style="padding:0">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
              <td width="34%" style="height:5px;background:#c1272d;font-size:0;line-height:0">&nbsp;</td>
              <td width="33%" style="height:5px;background:#d3a83f;font-size:0;line-height:0">&nbsp;</td>
              <td width="33%" style="height:5px;background:#0071e3;font-size:0;line-height:0">&nbsp;</td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:26px 34px;background:#0b1f3f">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;line-height:1.2;color:#ffffff">The Magellan Group</div>
            <div style="margin-top:5px;font-family:Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:2.2px;text-transform:uppercase;color:#e2b84e">Commercial Real Estate</div>
          </td></tr>
          <tr><td style="padding:38px 34px 34px">
            <div style="font-family:Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#c1272d">${escapeHtml(eyebrow)}</div>
            <h1 style="margin:10px 0 14px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.18;color:#0b1f3f">${escapeHtml(title)}</h1>
            <p style="margin:0;font-family:Arial,sans-serif;font-size:15px;line-height:1.7;color:#4b5563">${escapeHtml(intro)}</p>
            ${ctaMarkup}
            ${body}
          </td></tr>
          <tr><td style="padding:24px 34px;border-top:1px solid #e2e8f0;background:#f8fafc">
            <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:12px;font-weight:700;line-height:1.5;color:#0b1f3f">J. Max Hamidi, CCIM | The Magellan Group</p>
            <p style="margin:0;font-family:Arial,sans-serif;font-size:12px;line-height:1.65;color:#64748b">1914 Exeter Rd., Suite 3, Germantown, Tennessee 38138<br>Cell: (901) 606-4941 &nbsp;|&nbsp; Local: (901) 290-1185 &nbsp;|&nbsp; max@ccim.net</p>
            ${footerNote ? `<p style="margin:12px 0 0;font-family:Arial,sans-serif;font-size:11px;line-height:1.55;color:#7b8794">${escapeHtml(footerNote)}</p>` : ""}
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

function detailsTable(rows, heading = "Inquiry summary") {
  const htmlRows = rows
    .map(([label, value]) => `<tr><td style="width:34%;padding:11px 12px;border-bottom:1px solid #e2e8f0;font-family:Arial,sans-serif;font-size:11px;font-weight:700;line-height:1.45;text-transform:uppercase;letter-spacing:.7px;color:#64748b;vertical-align:top">${escapeHtml(label)}</td><td style="padding:11px 12px;border-bottom:1px solid #e2e8f0;font-family:Arial,sans-serif;font-size:13px;line-height:1.55;color:#17202a;white-space:pre-wrap;vertical-align:top">${escapeHtml(value)}</td></tr>`)
    .join("");

  return `<div style="margin-top:28px"><div style="padding:11px 14px;background:#0b1f3f;font-family:Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#ffffff">${escapeHtml(heading)}</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border:1px solid #e2e8f0;border-top:0;border-collapse:collapse">${htmlRows}</table></div>`;
}

function safeSiteUrl(request) {
  const configured = clean(process.env.PUBLIC_SITE_URL, 500).replace(/\/$/, "");
  if (configured && /^https?:\/\//i.test(configured)) return configured;
  return new URL(request.url).origin;
}

function isResendSandboxSender(sender) {
  return /@(?:onboarding\.)?resend\.dev/i.test(sender);
}

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ ok: false, message: "Method not allowed." }), {
        status: 405,
        headers: {
          Allow: "POST",
          "Cache-Control": "no-store",
          "Content-Type": "application/json",
        },
      });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return sendJson(400, { ok: false, message: "The request body must be valid JSON." });
    }
    const formType = clean(body.formType, 30);
    const name = clean(body.name || body.firstName, 120);
    const email = clean(body.email, 200).toLowerCase();
    const privacyAcknowledged = ["on", "true", "yes"].includes(clean(body.privacyAcknowledged, 10).toLowerCase());

    // Quietly accept likely bot submissions so the endpoint is not useful to spammers.
    if (clean(body.website, 200)) {
      return sendJson(200, { ok: true });
    }

    if (!ALLOWED_FORM_TYPES.has(formType) || !name || !EMAIL_PATTERN.test(email) || !privacyAcknowledged) {
      return sendJson(400, {
        ok: false,
        message: "Please provide your name and a valid email address, then acknowledge the Privacy Policy.",
      });
    }

    const resendKey = process.env.RESEND_API_KEY;
    const recipient = process.env.CONTACT_TO_EMAIL;
    const sender = process.env.CONTACT_FROM_EMAIL || "Magellan Website <onboarding@resend.dev>";

    if (!resendKey || !recipient) {
      console.error("Contact form is missing RESEND_API_KEY or CONTACT_TO_EMAIL.");
      return sendJson(503, {
        ok: false,
        message: "Online inquiries are temporarily unavailable. Please email max@ccim.net or call (901) 606-4941.",
      });
    }

    const fieldLabels = formType === "resource"
      ? {
          propertyType: "Property type",
          timeline: "Potential timing",
        }
      : {
          phone: "Phone",
          role: "Role",
          subject: "Inquiry type",
          dealType: "Property type",
          location: "Location",
          value: "Estimated value",
          timeline: "Timeline",
          message: "Message",
        };

    const details = Object.entries(fieldLabels)
      .map(([key, label]) => [label, clean(body[key], key === "message" ? 3000 : 300)])
      .filter(([, value]) => value);
    const subjectDetail = formType === "resource"
      ? "Sale-Readiness Checklist Request"
      : clean(body.subject, 120) || "Commercial Real Estate Inquiry";
    const subject = `[Magellan Website] ${subjectDetail} - ${name}`;
    const rows = [
      ["Name", name],
      ["Email", email],
      ...details,
      ["Form", formType === "resource" ? "Sale-Readiness Checklist" : "Contact Inquiry"],
    ];
    const textBody = rows.map(([label, value]) => `${label}: ${value}`).join("\n\n");
    const siteUrl = safeSiteUrl(request);
    const resourceUrl = `${siteUrl}/output/pdf/commercial-property-sale-readiness-checklist.pdf`;
    const replyHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${subjectDetail}`)}`;
    const internalHtml = emailShell({
      preheader: `${name} submitted a ${subjectDetail.toLowerCase()} through the website.`,
      eyebrow: "New website inquiry",
      title: subjectDetail,
      intro: `${name} sent the following information through The Magellan Group website. Reply directly to continue the conversation.`,
      body: detailsTable(rows, "Submitted details"),
      cta: { href: replyHref, label: `Reply to ${name}` },
      footerNote: "This message was generated by the secure website inquiry form.",
    });
    const confirmationTitle = formType === "resource"
      ? "Your sale-readiness checklist is ready."
      : "Your inquiry has been received.";
    const confirmationIntro = formType === "resource"
      ? `Thank you, ${name}. Your complimentary Commercial Property Sale-Readiness Checklist is available below. It is designed to help organize a more productive, confidential first conversation.`
      : `Thank you, ${name}. The Magellan Group received your inquiry and will review the details you provided. If the matter is time-sensitive, you may contact Max directly using the information below.`;
    const confirmationBody = formType === "resource"
      ? `${detailsTable(rows.filter(([label]) => label !== "Form"), "Your request")}
         <p style="margin:20px 0 0;font-family:Arial,sans-serif;font-size:12px;line-height:1.65;color:#64748b">This educational resource is not an appraisal, valuation, or legal, tax, or financial advice.</p>`
      : detailsTable(rows.filter(([label]) => label !== "Form"), "What we received");
    const confirmationHtml = emailShell({
      preheader: confirmationTitle,
      eyebrow: formType === "resource" ? "Complimentary owner resource" : "Thank you for reaching out",
      title: confirmationTitle,
      intro: confirmationIntro,
      body: confirmationBody,
      cta: formType === "resource"
        ? { href: resourceUrl, label: "Download the Checklist" }
        : { href: "mailto:max@ccim.net", label: "Email Max Directly" },
      footerNote: "You received this message because this email address was used on The Magellan Group website.",
    });
    const confirmationSubject = formType === "resource"
      ? "Your Commercial Property Sale-Readiness Checklist | The Magellan Group"
      : "We received your inquiry | The Magellan Group";
    const internalMessage = {
      from: sender,
      to: [recipient],
      reply_to: email,
      subject,
      text: textBody,
      html: internalHtml,
    };
    const confirmationMessage = {
      from: sender,
      to: [email],
      reply_to: "max@ccim.net",
      subject: confirmationSubject,
      text: formType === "resource"
        ? `${confirmationIntro}\n\nDownload the checklist: ${resourceUrl}\n\n${textBody}`
        : `${confirmationIntro}\n\n${textBody}\n\nJ. Max Hamidi, CCIM\nCell: (901) 606-4941\nEmail: max@ccim.net`,
      html: confirmationHtml,
    };
    const canSendConfirmation = !isResendSandboxSender(sender)
      || email.toLowerCase() === recipient.toLowerCase();
    const messages = canSendConfirmation
      ? [internalMessage, confirmationMessage]
      : [internalMessage];

    try {
      const resendResponse = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(messages),
      });

      if (!resendResponse.ok) {
        const providerMessage = await resendResponse.text();
        console.error("Resend delivery failed:", resendResponse.status, providerMessage);
        return sendJson(502, {
          ok: false,
          message: "We could not deliver your inquiry. Please email max@ccim.net or call (901) 606-4941.",
        });
      }

      return sendJson(200, {
        ok: true,
        message: formType === "resource"
          ? canSendConfirmation
            ? "Your checklist is ready. Check your inbox for a branded copy of the download link."
            : "Your checklist is ready."
          : canSendConfirmation
            ? "Thank you. Your inquiry has been sent and a confirmation is on its way."
            : "Thank you. Your inquiry has been sent.",
      });
    } catch (error) {
      console.error("Contact form error:", error);
      return sendJson(500, {
        ok: false,
        message: "We could not deliver your inquiry. Please email max@ccim.net or call (901) 606-4941.",
      });
    }
  },
};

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
  const htmlRows = rows
    .map(([label, value]) => `<tr><th style="padding:8px 12px;text-align:left;vertical-align:top;border-bottom:1px solid #e5e7eb">${escapeHtml(label)}</th><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`)
    .join("");
  const textBody = rows.map(([label, value]) => `${label}: ${value}`).join("\n\n");

  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: email,
        subject,
        text: textBody,
        html: `<div style="font-family:Arial,sans-serif;color:#17202a;max-width:680px"><h1 style="font-size:22px">${escapeHtml(subjectDetail)}</h1><table style="width:100%;border-collapse:collapse">${htmlRows}</table><p style="color:#64748b;font-size:12px;margin-top:24px">Submitted through The Magellan Group website.</p></div>`,
      }),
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
        ? "Your checklist is ready."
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

// Vercel serverless endpoint for the portfolio contact form.
// RESEND_API_KEY and RESEND_FROM_EMAIL must be configured as server-only Vercel environment variables.

const OWNER_EMAIL = "njorogelem@gmail.com";
const MAX_MESSAGE_LENGTH = 5000;

function clean(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

async function sendEmail(apiKey, payload) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Email provider rejected the request.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "Lemuel Njoroge <onboarding@resend.dev>";
  if (!apiKey) {
    return res.status(503).json({ error: "The contact email service is not configured yet." });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  // Quietly accept honeypot submissions without sending email.
  if (body.companyWebsite) return res.status(200).json({ ok: true, acknowledgementSent: false });

  const name = clean(body.name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const message = clean(body.message, MAX_MESSAGE_LENGTH);
  const emailPattern = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

  if (!name || !emailPattern.test(email) || message.length < 10) {
    return res.status(400).json({ error: "Please provide a valid name, email address, and message of at least 10 characters." });
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\\n/g, "<br>");

  try {
    await sendEmail(apiKey, {
      from,
      to: [OWNER_EMAIL],
      reply_to: email,
      subject: `New portfolio message from ${name}`,
      html: `<h2>New portfolio contact message</h2><p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Message:</strong><br>${safeMessage}</p>`,
      text: `New portfolio contact message\\n\\nName: ${name}\\nEmail: ${email}\\n\\nMessage:\\n${message}`,
    });
  } catch (error) {
    console.error("Resend owner notification failed:", error.message);
    return res.status(502).json({ error: "Your message could not be delivered. Please try again or email me directly." });
  }

  // Resend's shared onboarding sender is test-only and cannot send to arbitrary
  // visitor addresses. Skip the acknowledgement until a verified domain is used.
  const isTestingSender = from.toLowerCase().includes("@resend.dev");
  if (isTestingSender) {
    return res.status(200).json({ ok: true, acknowledgementSent: false, testingMode: true });
  }

  let acknowledgementSent = true;
  try {
    await sendEmail(apiKey, {
      from,
      to: [email],
      subject: "Thanks for contacting Lemuel",
      html: `<p>Hi ${safeName},</p><p>Thanks for reaching out through my portfolio. I've received your message and will get back to you within <strong>24–48 business hours</strong>.</p><p>Best regards,<br>Lemuel Njoroge</p>`,
      text: `Hi ${name},\\n\\nThanks for reaching out through my portfolio. I've received your message and will get back to you within 24–48 business hours.\\n\\nBest regards,\\nLemuel Njoroge`,
    });
  } catch (error) {
    acknowledgementSent = false;
    console.error("Resend visitor acknowledgement failed:", error.message);
  }

  return res.status(200).json({ ok: true, acknowledgementSent });
}

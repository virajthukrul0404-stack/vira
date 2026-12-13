interface ContactRequestBody {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const TARGET_EMAIL = "virajthukrul0404@gmail.com";

export default async function handler(
  req: { method?: string; body?: ContactRequestBody | string },
  res: {
    status: (code: number) => { json: (body: unknown) => void };
  }
) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  let body: ContactRequestBody = {};
  try {
    body =
      typeof req.body === "string"
        ? (JSON.parse(req.body) as ContactRequestBody)
        : (req.body ?? {});
  } catch {
    return res.status(400).json({ ok: false, error: "Invalid JSON payload" });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const message = (body.message ?? "").trim();
  const subject = (body.subject ?? `Portfolio message from ${name || "Visitor"}`).trim();

  if (!name) {
    return res.status(400).json({ ok: false, error: "Please enter your name." });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: "Please enter a valid email address." });
  }
  if (!message || message.length < 2) {
    return res.status(400).json({ ok: false, error: "Please enter a message." });
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
          to: [TARGET_EMAIL],
          reply_to: email,
          subject,
          text: `From: ${name} <${email}>\n\n${message}`,
        }),
      });

      if (resendRes.ok) {
        return res.status(200).json({ ok: true, configured: true });
      }
    } catch {
      // Fall through to alternative providers
    }
  }

  const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (web3FormsKey) {
    try {
      const w3Res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: web3FormsKey,
          name,
          email,
          subject,
          message,
        }),
      });
      if (w3Res.ok) {
        return res.status(200).json({ ok: true, configured: true });
      }
    } catch {
      // Fall through
    }
  }

  return res.status(200).json({ ok: false, configured: false });
}

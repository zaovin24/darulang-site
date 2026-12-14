// Vercel serverless function: POST /api/signup
// Saves the sign-up to a Brevo contact list and, optionally, emails you the message.
// Set in Vercel > Settings > Environment Variables, then redeploy:
//   BREVO_API_KEY (required), BREVO_LIST_ID (required), NOTIFY_EMAIL (optional), SENDER_EMAIL (optional)
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  let b = req.body;
  try { if (typeof b === "string") b = JSON.parse(b || "{}"); } catch (e) { b = {}; }
  b = b || {};
  const name = String(b.name || "").trim().slice(0, 100);
  const email = String(b.email || "").trim().slice(0, 200);
  const message = String(b.message || "").trim().slice(0, 2000);
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: "Invalid email" });
  if (b.marketing_consent !== true) return res.status(400).json({ error: "Marketing consent is required" });

  const key = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!key || !listId) return res.status(500).json({ error: "Sign-up service is not configured" });

  const headers = { "api-key": key, "content-type": "application/json", accept: "application/json" };
  const r = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers,
    body: JSON.stringify({ email, attributes: name ? { FIRSTNAME: name } : undefined, listIds: [listId], updateEnabled: true })
  });
  if (!r.ok && r.status !== 204) return res.status(502).json({ error: "Could not save the sign-up" });

  if (message && process.env.NOTIFY_EMAIL && process.env.SENDER_EMAIL) {
    try {
      await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers,
        body: JSON.stringify({
          sender: { email: process.env.SENDER_EMAIL, name: "Darulang website" },
          to: [{ email: process.env.NOTIFY_EMAIL }],
          replyTo: { email, name: name || email },
          subject: "New Darulang website message from " + (name || email),
          textContent: message
        })
      });
    } catch (e) { /* the sign-up is already saved */ }
  }
  return res.status(200).json({ ok: true });
};

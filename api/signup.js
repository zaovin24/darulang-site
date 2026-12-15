// Vercel serverless function: POST /api/signup
// Saves the sign-up to a Brevo contact list (Task 1 plan: Brevo for emails) and, optionally, emails you the message.
// Set these in Vercel > Project > Settings > Environment Variables, then redeploy:
//   BREVO_API_KEY   (required)  your Brevo API key
//   BREVO_LIST_ID   (required)  the number of your Brevo contact list
//   NOTIFY_EMAIL    (optional)  where to send the website message
//   SENDER_EMAIL    (optional)  a sender address verified in Brevo (needed for NOTIFY_EMAIL)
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

  const key = String(process.env.BREVO_API_KEY || "").trim();
  const listId = Number(String(process.env.BREVO_LIST_ID || "").replace(/\D/g, ""));
  if (!key || !listId) return res.status(500).json({ error: "Sign-up service is not configured" });

  const headers = { "api-key": key, "content-type": "application/json", accept: "application/json" };
  const r = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers,
    body: JSON.stringify({ email, attributes: name ? { FIRSTNAME: name } : undefined, listIds: [listId], updateEnabled: true })
  });
  if (!r.ok && r.status !== 204) {
    let detail = {};
    try { detail = await r.json(); } catch (e) {}
    console.error("Brevo contacts error", r.status, detail.code, detail.message);
    return res.status(502).json({ error: "Could not save the sign-up", brevo_status: r.status, brevo_code: detail.code || null, brevo_message: detail.message || null });
  }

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
    } catch (e) { /* the sign-up is already saved; ignore email errors */ }
  }
  return res.status(200).json({ ok: true });
};

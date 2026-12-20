import nodemailer from "nodemailer";

// Contact form → inbox, sent through a Gmail account with an App Password.
//   CONTACT_EMAIL_USER  the Gmail address that sends (and receives, by default)
//   CONTACT_EMAIL_PASS  a 16-character Google App Password, not the account password
//   CONTACT_EMAIL_TO    optional; where messages go, comma-separated for several
// With the first two unset, nothing is sent: messages still reach the admin.

type ContactMail = { name: string; email: string; subject: string; message: string };

let transporter: nodemailer.Transporter | null = null;

function getTransporter(user: string, pass: string) {
  transporter ??= nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass: pass.replace(/\s+/g, "") },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  return transporter;
}

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Emails a contact message. Returns false when mail is not set up or sending failed. */
export async function sendContactMail({ name, email, subject, message }: ContactMail): Promise<boolean> {
  const user = process.env.CONTACT_EMAIL_USER?.trim();
  const pass = process.env.CONTACT_EMAIL_PASS?.trim();
  if (!user || !pass) return false;
  const to = process.env.CONTACT_EMAIL_TO?.trim() || user;

  // Header-safe name: no line breaks, quotes or angle brackets.
  const displayName = name.replace(/[\r\n"<>]/g, " ").trim().slice(0, 100);
  const topic = subject.replace(/[\r\n]+/g, " ").trim();
  const html = `
    <div style="font-family:Georgia,serif;max-width:560px;color:#2a2118">
      <p style="margin:0 0 4px;font-size:13px;color:#8a7a68">New message from the 1000brains contact form</p>
      <h2 style="margin:0 0 6px;font-size:20px">${escapeHtml(topic)}</h2>
      <p style="margin:0 0 16px;font-size:14px">${escapeHtml(displayName)} · <a href="mailto:${escapeHtml(email)}" style="color:#b5562b">${escapeHtml(email)}</a></p>
      <div style="white-space:pre-wrap;font-size:15px;line-height:1.6;border-left:3px solid #e8dccb;padding-left:14px">${escapeHtml(message)}</div>
      <p style="margin:24px 0 0;font-size:12px;color:#8a7a68">Reply to this email to answer ${escapeHtml(displayName)} directly.</p>
    </div>`;

  try {
    await getTransporter(user, pass).sendMail({
      from: { name: `${displayName} via 1000brains`, address: user },
      to,
      replyTo: { name: displayName, address: email },
      subject: topic,
      text: `Subject: ${topic}\nFrom: ${displayName} <${email}>\n\n${message}\n\n— Sent from the 1000brains contact form. Reply to this email to answer them.`,
      html,
    });
    return true;
  } catch (error) {
    console.error("Contact email failed:", error instanceof Error ? error.message : error);
    return false;
  }
}

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import Contact, { CONTACT_LIMITS } from "@/models/Contact";
import { sendContactMail } from "@/lib/mail";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// GET /api/contact — List contact messages, newest first (admin only)
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await connectDB();
    const messages = await Contact.find().sort({ createdAt: -1 });
    return NextResponse.json(messages);
  } catch {
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

// POST /api/contact — Handle contact form submission (public)
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: the form has a hidden "website" field people never see. Bots
  // that fill every input get a normal success response, but nothing is saved.
  if (field(body?.website)) {
    return NextResponse.json({ message: "Message sent successfully" }, { status: 201 });
  }

  const name = field(body?.name);
  const email = field(body?.email);
  const subject = field(body?.subject).replace(/\s+/g, " ");
  const message = field(body?.message);

  if (!name || !email || !subject || !message) {
    return NextResponse.json({ error: "Name, email, subject, and message are required" }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email) || email.length > CONTACT_LIMITS.email) {
    return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
  }
  if (name.length > CONTACT_LIMITS.name) {
    return NextResponse.json({ error: `Name must be at most ${CONTACT_LIMITS.name} characters` }, { status: 400 });
  }
  if (subject.length > CONTACT_LIMITS.subject) {
    return NextResponse.json({ error: `Subject must be at most ${CONTACT_LIMITS.subject} characters` }, { status: 400 });
  }
  if (message.length > CONTACT_LIMITS.message) {
    return NextResponse.json(
      { error: `Message must be at most ${CONTACT_LIMITS.message} characters` },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    await Contact.create({ name, email, subject, message });
  } catch {
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }

  // The message is saved; the email is a copy, so a mail failure still succeeds.
  await sendContactMail({ name, email, subject, message });
  return NextResponse.json({ message: "Message sent successfully" }, { status: 201 });
}

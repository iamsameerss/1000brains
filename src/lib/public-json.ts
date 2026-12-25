import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { codeEmailsIn } from "@/lib/coded-email";

/**
 * JSON for a feed anyone can open. Signed-in admins get the data as saved, so
 * the forms edit the real thing; everyone else gets email addresses coded.
 */
export async function publicJson(data: unknown) {
  const session = await auth();
  return NextResponse.json(session?.user ? data : codeEmailsIn(JSON.parse(JSON.stringify(data))));
}

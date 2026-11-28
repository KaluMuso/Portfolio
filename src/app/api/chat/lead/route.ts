import { NextResponse } from "next/server";
import { postN8nWebhook } from "@/lib/server/n8n-webhook";
import { rateLimit } from "@/lib/rate-limit";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimit(`chat-lead:${ip}`, { limit: 10, windowMs: 10 * 60_000 })) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const raw = (body ?? {}) as Record<string, unknown>;

  // Honeypot — hidden field real users never fill. Pretend success.
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const email = typeof raw.email === "string" ? raw.email.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    return NextResponse.json({ error: "Valid email required" }, { status: 400 });
  }
  const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 120) : null;
  const sessionId = typeof raw.sessionId === "string" ? raw.sessionId.trim().slice(0, 64) : null;

  postN8nWebhook({
    event: "lead_qualified",
    sessionId,
    name,
    email,
    source: "speedo-chat",
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_URL ?? null,
    ts: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { readInquiries, deleteInquiry } from "@/lib/inquiries";
import {
  clearLoginFailures,
  clientIp,
  loginBlockedFor,
  loginBlockedMessage,
  recordLoginFailure,
} from "@/lib/login-rate-limit";

export const dynamic = "force-dynamic";

const PASSWORD = process.env.ADMIN_PASSWORD || "1234";

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  const blocked = loginBlockedFor(ip);
  if (blocked) {
    return NextResponse.json({ ok: false, error: loginBlockedMessage(blocked) }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));

  if (String(body.password ?? "") !== PASSWORD) {
    recordLoginFailure(ip);
    return NextResponse.json(
      { ok: false, error: "비밀번호가 올바르지 않습니다." },
      { status: 401 },
    );
  }
  clearLoginFailures(ip);

  if (body.action === "delete") {
    const id = String(body.id ?? "");
    if (id) await deleteInquiry(id);
    const inquiries = await readInquiries();
    return NextResponse.json({ ok: true, inquiries });
  }

  const inquiries = await readInquiries();
  return NextResponse.json({ ok: true, inquiries });
}
